import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Sign Up",
};

export default function SignUpPage() {
  return (
    <div className="rounded-[var(--radius-xl)] border border-border bg-surface p-8">
      <h1 className="font-heading text-2xl font-bold tracking-tight">
        Create your account
      </h1>
      <p className="mt-2 text-sm text-muted">
        Get started with Lauf Blocks.
      </p>
      <div className="mt-6">
        <SignUpForm />
      </div>
    </div>
  );
}
