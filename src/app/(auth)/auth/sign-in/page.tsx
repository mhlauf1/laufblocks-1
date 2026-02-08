import type { Metadata } from "next";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function SignInPage() {
  return (
    <div className="rounded-[var(--radius-xl)] border border-border bg-surface p-8">
      <h1 className="font-heading text-2xl font-bold tracking-tight">
        Sign in to your account
      </h1>
      <p className="mt-2 text-sm text-muted">
        Access your templates and downloads.
      </p>
      <div className="mt-6">
        <SignInForm />
      </div>
    </div>
  );
}
