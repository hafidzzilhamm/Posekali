import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { SHARE_DAYS } from "@/features/share/limits";
import { getT, pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("This link has ended");

export default async function ExpiredPage() {
  const t = await getT();
  return (
    <>
      <SiteHeader />
      <main className="grid min-h-dvh place-content-center justify-items-center gap-5 px-5 text-center">
        <h1 className="display text-5xl">{t("This link has ended")}</h1>
        <p className="max-w-[40ch] text-ink-soft">
          {t("Shared strips can be opened for {days} days, and their owner can delete them sooner.", { days: SHARE_DAYS })}
        </p>
        <Button asChild>
          <Link href="/studio">{t("Start Your Photobooth")}</Link>
        </Button>
      </main>
    </>
  );
}
