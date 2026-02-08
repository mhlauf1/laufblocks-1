import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Lauf Blocks — Premium Web Templates",
};

export default function HomePage() {
  return (
    <div className="mx-auto max-w-[var(--content-max-width)] px-[var(--page-padding)]">
      <section className="flex flex-col items-center gap-6 py-[var(--section-gap)] text-center">
        <h1
          className="font-heading font-bold tracking-tight"
          style={{
            fontSize: "var(--text-display)",
            lineHeight: "var(--leading-display)",
          }}
        >
          Premium Web Templates
          <br />
          <span className="text-accent">with AI Prompts</span>
        </h1>
        <p
          className="max-w-lg text-muted"
          style={{ fontSize: "var(--text-subheading)" }}
        >
          Hand-crafted components to full-stack sites. Every template ships with
          Claude Code and Cursor-ready customization prompts.
        </p>
        <div className="mt-4 flex gap-4">
          <Link
            href="/templates"
            className="inline-flex h-11 items-center rounded-[var(--radius-lg)] bg-accent px-6 font-sans text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
          >
            Browse Templates
          </Link>
          <Link
            href="/pricing"
            className="inline-flex h-11 items-center rounded-[var(--radius-lg)] border border-border px-6 font-sans text-sm font-medium text-foreground transition-colors hover:bg-surface-raised"
          >
            View Pricing
          </Link>
        </div>
      </section>
    </div>
  );
}
