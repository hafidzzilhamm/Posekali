import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { HeroBooth } from "@/features/marketing/hero-booth";
import { PosePrompt } from "@/features/marketing/pose-prompt";
import { Steps } from "@/features/marketing/steps";
import { StyleLine } from "@/features/marketing/style-line";
import { TryIt } from "@/features/marketing/try-it";
import { getT } from "@/i18n/server";
import type { Message } from "@/i18n/translate";

const questions: { title: Message; body: Message }[] = [
  {
    title: "Where do my photos go?",
    body: "Nowhere. They stay in your browser. They are uploaded only if you log in and then save a strip or make a QR code.",
  },
  {
    title: "What size do I print?",
    body: "Strips are 2 × 6 inches and wider layouts are 4 × 6. Two strips also fit on one 4 × 6 sheet, which any photo shop can print.",
  },
  {
    title: "What if someone blinks?",
    body: "Retake that photo. The others stay as they are.",
  },
  {
    title: "What if I close the tab?",
    body: "Open Posekali again in the same browser. Your last strip is still there.",
  },
];

export default async function LandingPage() {
  const t = await getT();
  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-28 pb-20 lg:min-h-dvh lg:grid-cols-[1.02fr_1fr] lg:gap-10 lg:pt-24 lg:pb-12">
          <div>
            <h1 className="display text-[clamp(2.9rem,7.4vw,5.6rem)]">{t("Make your own photo strip")}</h1>
            <p className="mt-6 max-w-[34ch] text-xl leading-relaxed text-ink-soft">
              {t("Use your phone or laptop camera, or photos you already have. It's all free. You only need an account to download, save, or share your strip.")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/studio">{t("Start Your Photobooth")}</Link>
              </Button>
              <Button asChild size="lg" variant="glass">
                <Link href="/templates">{t("See templates")}</Link>
              </Button>
            </div>
          </div>
          <HeroBooth />
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="display text-4xl sm:text-5xl">{t("How it works")}</h2>
          <Steps />
        </section>

        <section className="py-16">
          <div className="mx-auto mb-10 max-w-6xl px-5">
            <h2 className="display text-4xl sm:text-5xl">{t("Choose from six styles")}</h2>
            <p className="mt-4 max-w-[48ch] text-lg text-ink-soft">
              {t("Tap one to start a strip with it.")}
            </p>
          </div>
          <StyleLine />
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="display text-4xl sm:text-5xl">{t("Try it here")}</h2>
          <p className="mt-4 mb-10 max-w-[48ch] text-lg text-ink-soft">
            {t("Change the paper, decoration, or filter. When you like it, add your own photos.")}
          </p>
          <TryIt />
        </section>

        <section className="mx-auto grid max-w-6xl gap-x-16 gap-y-10 px-5 py-16 lg:grid-cols-[1fr_1.7fr]">
          <h2 className="display text-4xl sm:text-5xl">{t("Before you start")}</h2>
          <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {questions.map((d) => (
              <div key={d.title}>
                <dt className="text-xl font-bold">{t(d.title)}</dt>
                <dd className="mt-2 leading-relaxed text-ink-soft">{t(d.body)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mx-auto max-w-6xl px-5 pt-16">
          <PosePrompt />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
