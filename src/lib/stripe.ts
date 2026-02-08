import Stripe from "stripe";
import { prisma } from "@/lib/prisma";

function getStripeClient(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }
  return new Stripe(key, { apiVersion: "2026-01-28.clover" });
}

// Lazy Stripe instance — defers construction so builds pass without STRIPE_SECRET_KEY.
export const stripe = new Proxy({} as Stripe, {
  get(_target, prop: string | symbol) {
    const client = getStripeClient();
    const value = client[prop as keyof Stripe];
    if (typeof value === "function") {
      return value.bind(client);
    }
    return value;
  },
});

/**
 * Look up the user's Stripe customer ID. If none exists, create a Stripe
 * customer, persist the ID, and return it.
 */
export async function getOrCreateStripeCustomer(
  userId: string,
  email: string,
  name?: string | null
): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripeCustomerId: true },
  });

  if (user?.stripeCustomerId) {
    return user.stripeCustomerId;
  }

  const customer = await stripe.customers.create({
    email,
    name: name ?? undefined,
    metadata: { userId },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { stripeCustomerId: customer.id },
  });

  return customer.id;
}
