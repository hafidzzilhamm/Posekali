import Link from "next/link";
import { Logo } from "@/components/logo";
import { getT } from "@/i18n/server";
import type { Message } from "@/i18n/translate";

const links: { href: string; name: Message }[] = [
  { href: "/studio", name: "Studio" },
  { href: "/templates", name: "Templates" },
  { href: "/login", name: "Log in" },
  { href: "/settings", name: "Settings" },
  { href: "/privacy", name: "Privacy" },
  { href: "/terms", name: "Terms" },
];

export async function SiteFooter() {
  const t = await getT();
  return (
    <footer className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-4 px-5 pt-16 pb-10">
      <div className="mr-auto flex">
        <Logo />
      </div>
      <nav aria-label={t("Footer")} className="-mx-2.5 flex flex-wrap">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="grid h-11 place-items-center rounded-lg px-2.5 text-ink-soft hover:text-ink">
            {t(l.name)}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
