import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { getUser } from "@/features/auth/session";

const link =
  "grid h-11 place-items-center rounded-control px-2.5 text-[0.95rem] font-semibold transition-colors hover:bg-iris-soft sm:px-4";

async function AccountLink() {
  const user = await getUser();
  return user ? (
    <Link href="/dashboard" className={`${link} max-w-32`}>
      <span className="max-w-full truncate">{user.name}</span>
    </Link>
  ) : (
    <Link href="/login" className={link}>
      Log in
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3">
      <nav
        aria-label="Main"
        className="glass pointer-events-auto mx-auto flex max-w-6xl items-center rounded-[1.25rem] py-1 pr-1 pl-2 sm:pl-3"
      >
        <Link href="/" className="mr-auto flex h-11 items-center gap-2 rounded-control px-1">
          <Logo />
        </Link>
        <Link href="/studio" className={link}>
          Studio
        </Link>
        <Link href="/templates" className={link}>
          Templates
        </Link>
        <Suspense fallback={<span className="w-20" />}>
          <AccountLink />
        </Suspense>
        <ThemeToggle />
      </nav>
    </header>
  );
}
