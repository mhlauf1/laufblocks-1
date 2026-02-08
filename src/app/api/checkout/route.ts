import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { auth } from "@/auth";
import { stripe, getOrCreateStripeCustomer } from "@/lib/stripe";
import { checkoutLimiter } from "@/lib/rate-limit";
import { createCheckoutSchema } from "@/lib/validations/checkout";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = createCheckoutSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  if (!checkoutLimiter.check(session.user.id)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429 }
    );
  }

  const { planType, templateSlug, stripePriceId } = parsed.data;

  const customerId = await getOrCreateStripeCustomer(
    session.user.id,
    session.user.email,
    session.user.name
  );

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    customer: customerId,
    success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/pricing`,
    metadata: {
      userId: session.user.id,
      planType,
      ...(templateSlug && { templateSlug }),
    },
    line_items: [],
    mode: "payment",
  };

  if (planType === "individual") {
    sessionParams.line_items = [{ price: stripePriceId, quantity: 1 }];
    sessionParams.mode = "payment";
  } else if (planType === "monthly") {
    sessionParams.line_items = [
      { price: process.env.STRIPE_MONTHLY_PRICE_ID, quantity: 1 },
    ];
    sessionParams.mode = "subscription";
  } else if (planType === "lifetime") {
    sessionParams.line_items = [
      { price: process.env.STRIPE_LIFETIME_PRICE_ID, quantity: 1 },
    ];
    sessionParams.mode = "payment";
  }

  const checkoutSession =
    await stripe.checkout.sessions.create(sessionParams);

  return NextResponse.json({ url: checkoutSession.url });
}
