import Link from "next/link";

type TemplateCTAProps = {
  template: {
    slug: string;
    price: number | null;
    status: string | null;
    stripePriceId: string | null;
  };
};

export function TemplateCta({ template }: TemplateCTAProps) {
  const isFree = template.status === "free";

  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-6">
      {isFree ? (
        <>
          <p className="text-sm text-muted">
            Sign in to download this free template.
          </p>
          <Link
            href="/auth/sign-in"
            className="mt-4 flex h-11 w-full items-center justify-center rounded-[var(--radius-lg)] bg-accent font-sans text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
          >
            Sign In to Download
          </Link>
        </>
      ) : (
        <>
          <p className="text-sm text-muted">
            Get instant access to the source code and AI prompts.
          </p>
          <Link
            href="/auth/sign-in"
            className="mt-4 flex h-11 w-full items-center justify-center rounded-[var(--radius-lg)] bg-accent font-sans text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
          >
            Buy for ${template.price}
          </Link>
          <Link
            href="/pricing"
            className="mt-2 flex h-11 w-full items-center justify-center rounded-[var(--radius-lg)] border border-border font-sans text-sm font-medium text-foreground transition-colors hover:bg-surface-raised"
          >
            View All Plans
          </Link>
        </>
      )}
    </div>
  );
}
