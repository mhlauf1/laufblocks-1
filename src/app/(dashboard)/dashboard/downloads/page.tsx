import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { DownloadButton } from "@/components/dashboard/download-button";

export const metadata: Metadata = {
  title: "Downloads",
};

export default async function DownloadsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in");

  const userId = session.user.id;
  const now = new Date();

  const [subscription, purchases, recentDownloads] = await Promise.all([
    prisma.subscription.findFirst({
      where: { userId, status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
    }),
    prisma.purchase.findMany({
      where: { userId },
      orderBy: { purchasedAt: "desc" },
    }),
    prisma.download.findMany({
      where: { userId },
      orderBy: { downloadedAt: "desc" },
      take: 20,
    }),
  ]);

  const hasAllAccess =
    subscription?.plan === "LIFETIME" ||
    (subscription?.plan === "MONTHLY" &&
      subscription.currentPeriodEnd &&
      subscription.currentPeriodEnd > now);

  return (
    <div>
      <h1
        className="font-heading font-bold tracking-tight"
        style={{
          fontSize: "var(--text-heading)",
          lineHeight: "var(--leading-heading)",
        }}
      >
        Downloads
      </h1>
      <p className="mt-2 text-muted">
        Access and download your purchased templates.
      </p>

      {/* Purchased / accessible templates */}
      <div className="mt-8">
        <h2 className="font-heading text-lg font-semibold">
          {hasAllAccess ? "All Templates (Subscription)" : "Purchased Templates"}
        </h2>

        {hasAllAccess ? (
          <p className="mt-2 text-sm text-muted">
            You have {subscription?.plan === "LIFETIME" ? "lifetime" : "monthly"} access to all templates. Browse and download any template from the{" "}
            <Link href="/templates" className="text-accent hover:underline">
              templates page
            </Link>
            .
          </p>
        ) : purchases.length === 0 ? (
          <div className="mt-4 rounded-[var(--radius-lg)] border border-border bg-surface p-8 text-center">
            <p className="text-sm text-muted">
              You haven&apos;t purchased any templates yet.
            </p>
            <Link
              href="/templates"
              className="mt-3 inline-flex h-9 items-center rounded-[var(--radius-md)] bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
            >
              Browse Templates
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {purchases.map((purchase) => (
              <div
                key={purchase.id}
                className="flex items-center justify-between rounded-[var(--radius-md)] border border-border bg-surface px-5 py-4"
              >
                <div>
                  <p className="font-sans text-sm font-medium text-foreground">
                    {purchase.templateSlug
                      .replace(/-/g, " ")
                      .replace(/\b\w/g, (c) => c.toUpperCase())}
                  </p>
                  <p className="text-xs text-muted">
                    Purchased {purchase.purchasedAt.toLocaleDateString()}
                    {purchase.updatesUntil && (
                      <> · Updates until {purchase.updatesUntil.toLocaleDateString()}</>
                    )}
                  </p>
                </div>
                <DownloadButton
                  slug={purchase.templateSlug}
                  isFree={false}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Download history */}
      <div className="mt-10">
        <h2 className="font-heading text-lg font-semibold">
          Recent Downloads
        </h2>
        {recentDownloads.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No downloads yet.</p>
        ) : (
          <div className="mt-4 overflow-hidden rounded-[var(--radius-lg)] border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-raised">
                  <th className="px-4 py-3 text-left font-sans text-xs font-medium uppercase tracking-wider text-muted">
                    Template
                  </th>
                  <th className="px-4 py-3 text-left font-sans text-xs font-medium uppercase tracking-wider text-muted">
                    Version
                  </th>
                  <th className="px-4 py-3 text-left font-sans text-xs font-medium uppercase tracking-wider text-muted">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface">
                {recentDownloads.map((dl) => (
                  <tr key={dl.id}>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {dl.templateSlug
                        .replace(/-/g, " ")
                        .replace(/\b\w/g, (c) => c.toUpperCase())}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted">
                      {dl.version}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {dl.downloadedAt.toLocaleDateString()}{" "}
                      {dl.downloadedAt.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
