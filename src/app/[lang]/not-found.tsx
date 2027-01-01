import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";

export default async function NotFound() {
  const t = await getT();
  return (
    <>
      <SiteHeader />
      <main className="grid min-h-dvh grid-cols-1 place-content-center justify-items-center gap-5 px-5 text-center">
        <h1 className="display text-4xl sm:text-5xl">{t("Page not found")}</h1>
        <p className="text-ink-soft">{t("The link is wrong, or the page has moved.")}</p>
        <Button asChild>
          <Link href="/studio">{t("Go to the studio")}</Link>
        </Button>
      </main>
    </>
  );
}
