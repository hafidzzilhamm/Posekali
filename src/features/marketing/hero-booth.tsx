"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { studioHref } from "@/features/photobooth/design-query";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { designFor, getStyle, type StyleId } from "@/features/photobooth/styles";
import { useT } from "@/i18n/client";
import type { Message } from "@/i18n/translate";

const choices: { id: StyleId; name: Message; frame?: string }[] = [
  { id: "korean", name: "Korean" },
  { id: "retro", name: "Retro" },
  { id: "y2k", name: "Y2K" },
  { id: "fun", name: "Fun" },
  { id: "minimal", name: "Minimal", frame: "ink" },
];

/** A glass booth that prints a strip. Choosing a style prints a new one. */
export function HeroBooth() {
  const t = useT();
  const [choice, setChoice] = useState(choices[0]);
  const design = useMemo(
    () => ({ ...designFor(choice.id, choice.frame), layoutId: "strip" as const, caption: t("best day ever") }),
    [choice, t],
  );

  return (
    <div className="glass relative mx-auto grid w-full max-w-[33rem] grid-cols-[1fr_auto] gap-x-5 rounded-[2.25rem] p-5 sm:p-7">
      <div className="col-start-1 row-start-1 flex min-w-0 flex-col">
        <Lens />
        <fieldset className="mt-auto grid gap-1 pt-6">
          <legend className="float-left mb-1.5 text-sm font-semibold text-ink-soft">{t("Print a strip in")}</legend>
          {choices.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={c.id === choice.id}
              onClick={() => setChoice(c)}
              className={cn(
                "h-11 rounded-control px-3.5 text-left font-semibold transition-colors hover:bg-iris-soft max-[23rem]:px-2",
                c.id === choice.id && "bg-ink text-canvas hover:bg-ink",
              )}
            >
              {t(c.name)}
            </button>
          ))}
        </fieldset>
        <Button asChild variant="glass" className="mt-3 h-auto min-h-11 px-2 py-2 text-center leading-tight whitespace-normal">
          <Link href={studioHref({ styleId: choice.id, frameId: design.frameId })}>{t("Use this style")}</Link>
        </Button>
      </div>

      <div className="col-start-2 row-start-1 w-[min(10.5rem,42vw)] sm:w-[12.5rem]">
        {/* The slot, then a window that hides the part of the strip still inside the machine. */}
        <div className="relative z-10 h-4 rounded-full bg-[#171a38] shadow-[inset_0_3px_6px_rgb(0_0_0/0.6)] dark:bg-black" />
        <div className="-mx-4 -mt-2 -mb-12 overflow-hidden px-4 pb-12">
          <div style={{ aspectRatio: "1 / 3" }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={choice.id}
                initial={{ y: "-101%" }}
                animate={{ y: "0%", transition: { duration: 1.5, ease: [0.3, 0.05, 0.25, 1], delay: 0.15 } }}
                exit={{ y: "112%", transition: { duration: 0.35, ease: "easeIn" } }}
              >
                <StripCanvas design={design} label={t("Example strip: {style}", { style: t(getStyle(choice.id).name) })} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

function Lens() {
  return (
    <svg viewBox="0 0 160 160" className="w-full max-w-44 self-center drop-shadow-[0_16px_22px_rgb(var(--shade)/0.35)]" aria-hidden>
      <defs>
        <radialGradient id="lens-glass" cx="36%" cy="30%" r="80%">
          <stop offset="0" stopColor="#c9d8ff" />
          <stop offset=".3" stopColor="#7d7fe0" />
          <stop offset=".68" stopColor="#2b2c6b" />
          <stop offset="1" stopColor="#11132f" />
        </radialGradient>
        <linearGradient id="lens-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".5" stopColor="#d6dbf4" />
          <stop offset="1" stopColor="#a9b0dc" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="80" r="74" fill="url(#lens-ring)" />
      <circle cx="80" cy="80" r="57" fill="#171a38" />
      <circle cx="80" cy="80" r="47" fill="url(#lens-glass)" />
      <ellipse cx="62" cy="57" rx="16" ry="10" fill="#fff" opacity=".75" transform="rotate(-35 62 57)" />
      <circle cx="101" cy="102" r="5" fill="#fbcfe1" opacity=".75" />
    </svg>
  );
}
