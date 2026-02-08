import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Authentication Error",
};

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  const errorMessages: Record<string, string> = {
    Configuration: "There is a problem with the server configuration.",
    AccessDenied: "Access denied. You do not have permission to sign in.",
    Verification: "The verification link has expired or has already been used.",
    Default: "An unexpected error occurred. Please try again.",
  };

  const message = errorMessages[error ?? ""] ?? errorMessages.Default;

  return (
    <div className="rounded-[var(--radius-xl)] border border-border bg-surface p-8 text-center">
      <h1 className="font-heading text-2xl font-bold tracking-tight text-destructive">
        Authentication Error
      </h1>
      <p className="mt-3 text-sm text-muted">{message}</p>
      <a
        href="/auth/sign-in"
        className="mt-6 inline-flex h-10 items-center rounded-[var(--radius-lg)] bg-accent px-5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
      >
        Back to Sign In
      </a>
    </div>
  );
}
