import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-[var(--page-padding)] text-center">
      <p className="text-sm font-medium uppercase tracking-widest text-accent">
        404
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-muted">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center rounded-[var(--radius-lg)] bg-accent px-6 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
      >
        Back to Home
      </Link>
    </div>
  );
}
