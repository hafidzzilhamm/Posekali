import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { getUser } from "@/features/auth/session";
import { getT } from "@/i18n/server";

const link =
  "grid h-11 place-items-center rounded-control px-[clamp(0.2rem,1.8vw,0.625rem)] text-[clamp(0.8rem,4.2vw,0.95rem)] font-semibold transition-colors hover:bg-iris-soft sm:px-4";

async function AccountLink() {
  const t = await getT();
  const user = await getUser();
  return user ? (
    <Link href="/dashboard" className={`${link} max-w-32 min-w-0`}>
      <span className="max-w-full truncate">{user.name}</span>
    </Link>
  ) : (
    <Link href="/login" className={`${link} shrink-0`}>
      {t("Log in")}
    </Link>
  );
}

export async function SiteHeader() {
  const t = await getT();
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3">
      <nav
        aria-label={t("Main")}
        className="glass pointer-events-auto mx-auto flex max-w-6xl items-center rounded-[1.25rem] py-1 pr-1 pl-2 sm:pl-3"
      >
        <Link href="/" className="flex min-w-9 flex-1 rounded-control px-1">
          <Logo />
        </Link>
        {/* On the narrowest folding phones, the page's own buttons lead to the studio. */}
        <Link href="/studio" className={`${link} shrink-0 max-[18.5rem]:hidden`}>
          {t("Studio")}
        </Link>
        <Link href="/templates" className={`${link} shrink-0`}>
          {t("Templates")}
        </Link>
        <Suspense fallback={<span className="w-20" />}>
          <AccountLink />
        </Suspense>
        <ThemeToggle />
      </nav>
    </header>
  );
}
