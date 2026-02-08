import type { Metadata } from "next";
import Link from "next/link";
import { stripe } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Purchase Complete",
};

type Props = {
  searchParams: Promise<{ session_id?: string }>;
};

type SessionDetails = {
  planType: string;
  templateSlug?: string;
  customerEmail?: string;
};

async function getSessionDetails(
  sessionId: string
): Promise<SessionDetails | null> {
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return {
      planType: (session.metadata?.planType as string) ?? "individual",
      templateSlug: session.metadata?.templateSlug ?? undefined,
      customerEmail: session.customer_details?.email ?? undefined,
    };
  } catch {
    return null;
  }
}

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const { session_id } = await searchParams;
  const details = session_id ? await getSessionDetails(session_id) : null;

  const isSubscription =
    details?.planType === "monthly" || details?.planType === "lifetime";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-[var(--page-padding)] text-center">
      <h1 className="font-heading text-3xl font-bold tracking-tight">
        Thank you for your purchase!
      </h1>

      {details ? (
        <div className="mt-4 space-y-2">
          {details.planType === "lifetime" && (
            <p className="text-muted">
              You now have <strong className="text-foreground">lifetime access</strong> to every
              template. No recurring charges, ever.
            </p>
          )}
          {details.planType === "monthly" && (
            <p className="text-muted">
              Your <strong className="text-foreground">monthly subscription</strong> is active.
              You have unlimited access to all templates.
            </p>
          )}
          {details.planType === "individual" && details.templateSlug && (
            <p className="text-muted">
              Your template is ready to download. You&apos;ll receive updates
              for one year.
            </p>
          )}
          {details.customerEmail && (
            <p className="mt-1 text-sm text-muted">
              A receipt has been sent to {details.customerEmail}.
            </p>
          )}
        </div>
      ) : (
        <p className="mt-3 max-w-md text-muted">
          Your templates are ready to download. Head to your dashboard to get
          started.
        </p>
      )}

      <div className="mt-8 flex gap-4">
        {isSubscription ? (
          <Link
            href="/templates"
            className="inline-flex h-11 items-center rounded-[var(--radius-lg)] bg-accent px-6 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
          >
            Browse Templates
          </Link>
        ) : (
          <Link
            href="/dashboard/downloads"
            className="inline-flex h-11 items-center rounded-[var(--radius-lg)] bg-accent px-6 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
          >
            Go to Downloads
          </Link>
        )}
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-[var(--radius-lg)] border border-border px-6 text-sm font-medium text-foreground transition-colors hover:bg-surface-raised"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
