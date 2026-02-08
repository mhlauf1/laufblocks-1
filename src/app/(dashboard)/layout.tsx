import Link from "next/link";

const sidebarLinks = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/downloads", label: "Downloads" },
] as const;

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface p-6 md:block">
        <Link
          href="/"
          className="mb-8 block font-heading text-xl font-bold tracking-tight text-foreground"
        >
          Lauf Blocks
        </Link>
        <nav className="flex flex-col gap-1">
          {sidebarLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface-raised hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex-1">
        <header className="border-b border-border px-6 py-4 md:hidden">
          <Link
            href="/"
            className="font-heading text-xl font-bold tracking-tight text-foreground"
          >
            Lauf Blocks
          </Link>
        </header>
        <main className="p-6 md:p-10">{children}</main>
      </div>
    </div>
  );
}
