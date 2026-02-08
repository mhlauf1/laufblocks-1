import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Downloads",
};

export default function DownloadsPage() {
  return (
    <div>
      <h1
        className="font-heading font-bold tracking-tight"
        style={{ fontSize: "var(--text-heading)", lineHeight: "var(--leading-heading)" }}
      >
        Downloads
      </h1>
      <p className="mt-2 text-muted">
        Access and download your purchased templates.
      </p>
      <div className="mt-8 rounded-[var(--radius-lg)] border border-border bg-surface p-12 text-center text-muted">
        Download center coming soon.
      </div>
    </div>
  );
}
