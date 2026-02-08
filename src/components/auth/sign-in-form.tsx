"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  signInWithCredentials,
  signInWithMagicLink,
  type AuthActionState,
} from "@/actions/auth";
import { OAuthButtons } from "./oauth-buttons";

const initialState: AuthActionState = {};

export function SignInForm() {
  const [mode, setMode] = useState<"credentials" | "magic-link">("credentials");
  const [credState, credAction, credPending] = useActionState(
    signInWithCredentials,
    initialState
  );
  const [magicState, magicAction, magicPending] = useActionState(
    signInWithMagicLink,
    initialState
  );

  return (
    <div className="flex flex-col gap-6">
      <OAuthButtons />

      <div className="flex items-center gap-3 text-xs text-muted">
        <div className="h-px flex-1 bg-border" />
        or
        <div className="h-px flex-1 bg-border" />
      </div>

      {mode === "credentials" ? (
        <form action={credAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="h-10 rounded-[var(--radius-md)] border border-border bg-surface px-3 text-sm outline-none transition-colors focus:border-accent"
              placeholder="you@example.com"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="h-10 rounded-[var(--radius-md)] border border-border bg-surface px-3 text-sm outline-none transition-colors focus:border-accent"
              placeholder="Enter your password"
            />
          </div>
          {credState.error && (
            <p className="text-sm text-destructive">{credState.error}</p>
          )}
          <button
            type="submit"
            disabled={credPending}
            className="h-11 rounded-[var(--radius-lg)] bg-accent text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90 disabled:opacity-50"
          >
            {credPending ? "Signing in..." : "Sign In"}
          </button>
        </form>
      ) : (
        <form action={magicAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="magic-email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="magic-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="h-10 rounded-[var(--radius-md)] border border-border bg-surface px-3 text-sm outline-none transition-colors focus:border-accent"
              placeholder="you@example.com"
            />
          </div>
          {magicState.error && (
            <p className="text-sm text-destructive">{magicState.error}</p>
          )}
          {magicState.success && (
            <p className="text-sm text-accent">
              Check your email for a sign-in link.
            </p>
          )}
          <button
            type="submit"
            disabled={magicPending}
            className="h-11 rounded-[var(--radius-lg)] bg-accent text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90 disabled:opacity-50"
          >
            {magicPending ? "Sending..." : "Send Magic Link"}
          </button>
        </form>
      )}

      <button
        type="button"
        onClick={() =>
          setMode(mode === "credentials" ? "magic-link" : "credentials")
        }
        className="text-sm text-muted transition-colors hover:text-foreground"
      >
        {mode === "credentials"
          ? "Sign in with magic link instead"
          : "Sign in with password instead"}
      </button>

      <p className="text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link
          href="/auth/sign-up"
          className="font-medium text-foreground transition-colors hover:text-accent"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
