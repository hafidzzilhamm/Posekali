import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TemplateGallery } from "@/features/photobooth/template-gallery";

export const metadata: Metadata = {
  title: "Templates",
  description: "Every photobooth frame, from Korean four-cut to Y2K chrome. Choose one and add your photos.",
};

export default function TemplatesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-28">
        <h1 className="display text-4xl sm:text-6xl">Templates</h1>
        <p className="mt-4 mb-8 max-w-[52ch] text-lg text-ink-soft">
          Choose a frame to open it in the studio. You can change its layout, paper, and filter there.
        </p>
        <TemplateGallery />
      </main>
      <SiteFooter />
    </>
  );
}
