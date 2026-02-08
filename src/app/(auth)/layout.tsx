import Link from "next/link";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-[var(--page-padding)] py-12">
      <Link
        href="/"
        className="mb-8 font-heading text-2xl font-bold tracking-tight text-foreground"
      >
        Lauf Blocks
      </Link>
      <div className="w-full max-w-[var(--narrow-max-width)]">{children}</div>
    </div>
  );
}
