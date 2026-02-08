import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[var(--content-max-width)] flex-col items-center gap-4 px-[var(--page-padding)] py-8 text-sm text-muted md:flex-row md:justify-between">
        <p>
          &copy; {new Date().getFullYear()}{" "}
          <Link
            href="https://lauf.co"
            className="font-medium text-foreground transition-colors hover:text-accent"
            target="_blank"
            rel="noopener noreferrer"
          >
            Lauf Studio
          </Link>
          . All rights reserved.
        </p>
        <nav className="flex gap-6">
          <Link
            href="/templates"
            className="transition-colors hover:text-foreground"
          >
            Templates
          </Link>
          <Link
            href="/pricing"
            className="transition-colors hover:text-foreground"
          >
            Pricing
          </Link>
        </nav>
      </div>
    </footer>
  );
}
