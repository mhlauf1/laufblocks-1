import { prisma } from "@/lib/prisma";

export type EntitlementResult = {
  granted: boolean;
  reason:
    | "lifetime_subscription"
    | "monthly_subscription"
    | "individual_purchase"
    | "free_template"
    | "no_entitlement";
};

export type EntitlementSummary = {
  hasLifetime: boolean;
  hasActiveMonthly: boolean;
  purchasedSlugs: string[];
};

/**
 * Entitlement check cascade:
 * 1. Lifetime subscription (ACTIVE) → GRANT
 * 2. Monthly subscription (ACTIVE, not expired) → GRANT
 * 3. Individual purchase for this slug → GRANT
 * 4. Free template flag → GRANT (caller determines if template is free)
 * 5. None → DENY
 */
export async function checkEntitlement(
  userId: string,
  templateSlug: string,
  isFreeTemplate = false
): Promise<EntitlementResult> {
  const now = new Date();

  // Run all three queries in parallel
  const [lifetimeSub, monthlySub, purchase] = await Promise.all([
    prisma.subscription.findFirst({
      where: {
        userId,
        plan: "LIFETIME",
        status: "ACTIVE",
      },
      select: { id: true },
    }),
    prisma.subscription.findFirst({
      where: {
        userId,
        plan: "MONTHLY",
        status: "ACTIVE",
        currentPeriodEnd: { gte: now },
      },
      select: { id: true },
    }),
    prisma.purchase.findUnique({
      where: { userId_templateSlug: { userId, templateSlug } },
      select: { id: true },
    }),
  ]);

  // 1. Lifetime subscription
  if (lifetimeSub) {
    return { granted: true, reason: "lifetime_subscription" };
  }

  // 2. Active monthly subscription
  if (monthlySub) {
    return { granted: true, reason: "monthly_subscription" };
  }

  // 3. Individual purchase
  if (purchase) {
    return { granted: true, reason: "individual_purchase" };
  }

  // 4. Free template
  if (isFreeTemplate) {
    return { granted: true, reason: "free_template" };
  }

  // 5. No entitlement
  return { granted: false, reason: "no_entitlement" };
}

/**
 * Summary of a user's entitlements for dashboard display.
 */
export async function getUserEntitlementSummary(
  userId: string
): Promise<EntitlementSummary> {
  const now = new Date();

  const [lifetimeSub, monthlySub, purchases] = await Promise.all([
    prisma.subscription.findFirst({
      where: { userId, plan: "LIFETIME", status: "ACTIVE" },
      select: { id: true },
    }),
    prisma.subscription.findFirst({
      where: {
        userId,
        plan: "MONTHLY",
        status: "ACTIVE",
        currentPeriodEnd: { gte: now },
      },
      select: { id: true },
    }),
    prisma.purchase.findMany({
      where: { userId },
      select: { templateSlug: true },
    }),
  ]);

  return {
    hasLifetime: !!lifetimeSub,
    hasActiveMonthly: !!monthlySub,
    purchasedSlugs: purchases.map((p) => p.templateSlug),
  };
}
