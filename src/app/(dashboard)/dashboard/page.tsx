import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <div>
      <h1
        className="font-heading font-bold tracking-tight"
        style={{ fontSize: "var(--text-heading)", lineHeight: "var(--leading-heading)" }}
      >
        Dashboard
      </h1>
      <p className="mt-2 text-muted">
        Your templates, downloads, and subscription status.
      </p>
      <div className="mt-8 rounded-[var(--radius-lg)] border border-border bg-surface p-12 text-center text-muted">
        Dashboard content coming soon.
      </div>
    </div>
  );
}
