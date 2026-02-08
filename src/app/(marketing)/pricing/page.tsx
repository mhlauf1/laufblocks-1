import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Simple pricing for every need. Individual templates, monthly access, or lifetime all-access.",
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-[var(--content-max-width)] px-[var(--page-padding)] py-[var(--section-gap)]">
      <div className="text-center">
        <h1
          className="font-heading font-bold tracking-tight"
          style={{ fontSize: "var(--text-heading)", lineHeight: "var(--leading-heading)" }}
        >
          Pricing
        </h1>
        <p className="mt-3 text-muted" style={{ fontSize: "var(--text-subheading)" }}>
          Simple pricing for every need.
        </p>
      </div>
      <div className="mt-12 rounded-[var(--radius-lg)] border border-border bg-surface p-12 text-center text-muted">
        Pricing cards coming soon.
      </div>
    </div>
  );
}
