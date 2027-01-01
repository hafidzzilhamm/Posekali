import Link from "next/link";
import { Logo } from "@/components/logo";

const links = [
  { href: "/studio", name: "Studio" },
  { href: "/templates", name: "Templates" },
  { href: "/login", name: "Log in" },
  { href: "/settings", name: "Settings" },
];

export function SiteFooter() {
  return (
    <footer className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-4 px-5 pt-16 pb-10">
      <div className="mr-auto flex items-center gap-2">
        <Logo />
      </div>
      <nav aria-label="Footer" className="-mx-2.5 flex flex-wrap">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="grid h-11 place-items-center rounded-lg px-2.5 text-ink-soft hover:text-ink">
            {l.name}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
