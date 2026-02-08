import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verify Email",
};

export default function VerifyPage() {
  return (
    <div className="rounded-[var(--radius-xl)] border border-border bg-surface p-8 text-center">
      <h1 className="font-heading text-2xl font-bold tracking-tight">
        Check your email
      </h1>
      <p className="mt-3 text-sm text-muted">
        We sent you a sign-in link. Check your inbox and click the link to
        continue.
      </p>
    </div>
  );
}
