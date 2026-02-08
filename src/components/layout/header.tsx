import Link from "next/link";
import { auth } from "@/auth";
import { Nav } from "./nav";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "@/components/auth/user-menu";

export async function Header() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[var(--content-max-width)] items-center justify-between px-[var(--page-padding)]">
        <Link
          href="/"
          className="font-heading text-xl font-bold tracking-tight text-foreground"
        >
          Lauf Blocks
        </Link>

        <Nav />

        <div className="flex items-center gap-4">
          {session?.user ? (
            <UserMenu
              userName={session.user.name ?? null}
              userImage={session.user.image ?? null}
            />
          ) : (
            <Link
              href="/auth/sign-in"
              className="hidden text-sm font-medium text-muted transition-colors hover:text-foreground md:block"
            >
              Sign In
            </Link>
          )}
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
