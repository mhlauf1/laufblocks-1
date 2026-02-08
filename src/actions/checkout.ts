"use server";

import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { stripe, getOrCreateStripeCustomer } from "@/lib/stripe";
import { checkoutLimiter } from "@/lib/rate-limit";

export type CheckoutActionState = {
  error?: string;
};

export async function createCheckoutSession(
  planType: "individual" | "monthly" | "lifetime",
  templateSlug?: string,
  stripePriceId?: string
): Promise<CheckoutActionState> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return { error: "You must be signed in." };
  }

  if (planType === "individual" && (!templateSlug || !stripePriceId)) {
    return { error: "Template and price are required for individual purchases." };
  }

  if (!checkoutLimiter.check(session.user.id)) {
    return { error: "Too many requests. Please try again shortly." };
  }

  const customerId = await getOrCreateStripeCustomer(
    session.user.id,
    session.user.email,
    session.user.name
  );

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  let priceId: string | undefined;
  let mode: "payment" | "subscription" = "payment";

  if (planType === "individual") {
    priceId = stripePriceId;
    mode = "payment";
  } else if (planType === "monthly") {
    priceId = process.env.STRIPE_MONTHLY_PRICE_ID;
    mode = "subscription";
  } else if (planType === "lifetime") {
    priceId = process.env.STRIPE_LIFETIME_PRICE_ID;
    mode = "payment";
  }

  if (!priceId) {
    return { error: "Price configuration is missing." };
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    mode,
    success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/pricing`,
    metadata: {
      userId: session.user.id,
      planType,
      ...(templateSlug && { templateSlug }),
    },
  });

  if (!checkoutSession.url) {
    return { error: "Failed to create checkout session." };
  }

  redirect(checkoutSession.url);
}
