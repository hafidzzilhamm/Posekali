"use client";

import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { designFor } from "@/features/photobooth/styles";
import { useT } from "@/i18n/client";
import type { Message } from "@/i18n/translate";

const empty = designFor("korean");

const steps: { title: Message; body: Message; examples: number }[] = [
  { title: "Pick a style", body: "There are six styles. A strip holds 2 to 8 photos.", examples: 0 },
  {
    title: "Take your photos",
    body: "Use the 3, 5, or 10 second timer, or upload photos you already have.",
    examples: 2,
  },
  {
    title: "Edit and download",
    body: "Add stickers, text, or a filter. You get a PNG or JPEG you can print.",
    examples: 4,
  },
];

/** One strip, at three moments while it is being made. */
export function Steps() {
  const t = useT();
  const finished = { ...empty, caption: t("best day ever") };
  return (
    <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
      {steps.map((step, i) => (
        <li key={step.title} className="flex items-center gap-5">
          <div className="w-28 shrink-0 lg:w-36">
            <StripCanvas design={step.examples === 4 ? finished : empty} examples={step.examples} />
          </div>
          <div>
            <h3 className="text-xl font-bold">
              {i + 1}. {t(step.title)}
            </h3>
            <p className="mt-1.5 leading-relaxed text-ink-soft">{t(step.body)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
