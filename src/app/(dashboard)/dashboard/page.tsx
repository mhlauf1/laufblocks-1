import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in");

  const userId = session.user.id;
  const now = new Date();

  const [subscription, purchaseCount, downloadCount] = await Promise.all([
    prisma.subscription.findFirst({
      where: { userId, status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
    }),
    prisma.purchase.count({ where: { userId } }),
    prisma.download.count({
      where: {
        userId,
        downloadedAt: {
          gte: new Date(now.getFullYear(), now.getMonth(), 1),
        },
      },
    }),
  ]);

  const hasLifetime = subscription?.plan === "LIFETIME";
  const hasMonthly = subscription?.plan === "MONTHLY";

  return (
    <div>
      <h1
        className="font-heading font-bold tracking-tight"
        style={{
          fontSize: "var(--text-heading)",
          lineHeight: "var(--leading-heading)",
        }}
      >
        Dashboard
      </h1>
      <p className="mt-2 text-muted">
        Welcome back, {session.user.name || session.user.email}.
      </p>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Subscription"
          value={
            hasLifetime
              ? "Lifetime"
              : hasMonthly
                ? "Monthly"
                : "None"
          }
          detail={
            hasMonthly && subscription?.currentPeriodEnd
              ? `Renews ${subscription.currentPeriodEnd.toLocaleDateString()}`
              : hasLifetime
                ? "All-access forever"
                : undefined
          }
        />
        <StatCard
          label="Templates Owned"
          value={
            hasLifetime || hasMonthly
              ? "All Access"
              : String(purchaseCount)
          }
        />
        <StatCard
          label="Downloads This Month"
          value={String(downloadCount)}
        />
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/templates"
          className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 transition-colors hover:border-accent/30 hover:bg-surface-raised"
        >
          <h3 className="font-heading text-lg font-semibold">
            Browse Templates
          </h3>
          <p className="mt-1 text-sm text-muted">
            Explore our collection of premium templates with AI prompts.
          </p>
        </Link>
        <Link
          href="/dashboard/downloads"
          className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 transition-colors hover:border-accent/30 hover:bg-surface-raised"
        >
          <h3 className="font-heading text-lg font-semibold">
            My Downloads
          </h3>
          <p className="mt-1 text-sm text-muted">
            Access and re-download your purchased templates.
          </p>
        </Link>
      </div>

      {/* Upgrade prompt */}
      {!hasLifetime && !hasMonthly && (
        <div className="mt-8 rounded-[var(--radius-lg)] border border-accent/20 bg-accent/5 p-6">
          <h3 className="font-heading text-lg font-semibold text-foreground">
            Unlock All Templates
          </h3>
          <p className="mt-1 text-sm text-muted">
            Get unlimited access to every template and AI prompt with a
            subscription.
          </p>
          <Link
            href="/pricing"
            className="mt-4 inline-flex h-10 items-center rounded-[var(--radius-lg)] bg-accent px-5 font-sans text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
          >
            View Plans
          </Link>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-muted">
        {label}
      </p>
      <p className="mt-1 font-heading text-2xl font-bold text-foreground">
        {value}
      </p>
      {detail && (
        <p className="mt-1 text-xs text-muted">{detail}</p>
      )}
    </div>
  );
}
