import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { HeroBooth } from "@/features/marketing/hero-booth";
import { StyleLine } from "@/features/marketing/style-line";
import { TryIt } from "@/features/marketing/try-it";
import { getT } from "@/i18n/server";
import type { Message } from "@/i18n/translate";

const steps: { title: Message; body: Message }[] = [
  { title: "Pick a style", body: "Six styles and six layouts, from a classic strip to an eight-photo collage." },
  { title: "Take your photos", body: "Set a 3, 5, or 10 second timer and pose. Or upload photos you already have." },
  { title: "Finish and download", body: "Crop, filter, add a caption, and save a PNG or JPEG sized for printing." },
];

const details: { title: Message; body: Message }[] = [
  {
    title: "Your photos stay with you",
    body: "Everything happens in your browser. Guest photos are never uploaded, and you can delete them at any time.",
  },
  {
    title: "Made to be printed",
    body: "Strips are 2 × 6 inches and cards are 4 × 6, standard photo sizes, at up to 600 dpi.",
  },
  {
    title: "Retake without starting over",
    body: "Blinked? Retake just that one. Shoot a few extra and swap in your favorites.",
  },
  {
    title: "Pick up where you left off",
    body: "Your strip is saved on this device as you go, so closing the tab doesn't lose it.",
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
            <h1 className="display text-[clamp(2.9rem,7.4vw,5.6rem)]">{t("This tab is a photobooth")}</h1>
            <p className="mt-6 max-w-[34ch] text-xl leading-relaxed text-ink-soft">
              {t("Use your camera or photos you already have, pick a style, and download a strip that's ready to print.")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/studio">{t("Start Your Photobooth")}</Link>
              </Button>
              <Button asChild size="lg" variant="glass">
                <Link href="/templates">{t("See templates")}</Link>
              </Button>
            </div>
            <p className="mt-5 text-ink-soft">{t("Free to use. No account needed.")}</p>
          </div>
          <HeroBooth />
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="display text-4xl sm:text-5xl">{t("How it works")}</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-4 md:block">
                <span className="display block w-10 shrink-0 text-5xl text-iris md:text-7xl" aria-hidden>
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-xl font-bold md:mt-4">{t(step.title)}</h3>
                  <p className="mt-1.5 max-w-[36ch] leading-relaxed text-ink-soft">{t(step.body)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="py-16">
          <div className="mx-auto mb-10 max-w-6xl px-5">
            <h2 className="display text-4xl sm:text-5xl">{t("Six styles, hung out to dry")}</h2>
            <p className="mt-4 max-w-[48ch] text-lg text-ink-soft">
              {t("Each one has its own paper, decorations, lettering, and light. Choose one to open it in the studio.")}
            </p>
          </div>
          <StyleLine />
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="display text-4xl sm:text-5xl">{t("Try the controls")}</h2>
          <p className="mt-4 mb-10 max-w-[48ch] text-lg text-ink-soft">
            {t("These are the real ones. When you like what you see, take the design into the studio and add your photos.")}
          </p>
          <TryIt />
        </section>

        <section className="mx-auto grid max-w-6xl gap-x-16 gap-y-10 px-5 py-16 lg:grid-cols-[1fr_1.7fr]">
          <h2 className="display text-4xl sm:text-5xl">{t("The details we care about")}</h2>
          <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {details.map((d) => (
              <div key={d.title}>
                <dt className="text-xl font-bold">{t(d.title)}</dt>
                <dd className="mt-2 leading-relaxed text-ink-soft">{t(d.body)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mx-auto max-w-6xl px-5 pt-16">
          <div className="glass flex flex-col items-start gap-8 rounded-[2.25rem] px-6 py-12 sm:px-12 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="display max-w-[14ch] text-[clamp(2.4rem,5vw,4rem)]">{t("Grab a friend and say cheese")}</h2>
            <Button asChild size="lg">
              <Link href="/studio">{t("Start Your Photobooth")}</Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
