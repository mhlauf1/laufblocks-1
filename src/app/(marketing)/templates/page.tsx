import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Templates",
  description: "Browse our collection of premium web templates with AI customization prompts.",
};

export default function TemplatesPage() {
  return (
    <div className="mx-auto max-w-[var(--content-max-width)] px-[var(--page-padding)] py-[var(--section-gap)]">
      <h1
        className="font-heading font-bold tracking-tight"
        style={{ fontSize: "var(--text-heading)", lineHeight: "var(--leading-heading)" }}
      >
        Templates
      </h1>
      <p className="mt-3 text-muted" style={{ fontSize: "var(--text-subheading)" }}>
        Browse our collection of premium web templates.
      </p>
      <div className="mt-12 rounded-[var(--radius-lg)] border border-border bg-surface p-12 text-center text-muted">
        Template grid coming soon.
      </div>
    </div>
  );
}
