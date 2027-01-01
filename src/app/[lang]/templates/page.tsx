import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TemplateGallery } from "@/features/photobooth/template-gallery";
import { getT, pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Templates", "Every photobooth frame, from Korean four-cut to Y2K chrome. Choose one and add your photos.");

export default async function TemplatesPage() {
  const t = await getT();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-28">
        <h1 className="display text-4xl sm:text-6xl">{t("Templates")}</h1>
        <p className="mt-4 mb-8 max-w-[52ch] text-lg text-ink-soft">
          {t("Choose a frame to open it in the studio. You can change its layout, paper, and filter there.")}
        </p>
        <TemplateGallery />
      </main>
      <SiteFooter />
    </>
  );
}
