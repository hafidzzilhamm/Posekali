"use client";

import Link from "next/link";
import { studioHref } from "@/features/photobooth/design-query";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { designFor, styles, type StyleId } from "@/features/photobooth/styles";
import { useT } from "@/i18n/client";

const hang: Record<StyleId, { tilt: number; width: string }> = {
  korean: { tilt: -1.6, width: "w-44" },
  retro: { tilt: 2.2, width: "w-28" },
  y2k: { tilt: -1.1, width: "w-44" },
  fun: { tilt: 1.8, width: "w-28" },
  minimal: { tilt: -2.4, width: "w-28" },
  custom: { tilt: 1.4, width: "w-28" },
};

const designs = styles.map((style) => ({ style, design: designFor(style.id) }));

/** The six styles pegged to a line to dry, as prints are in a darkroom. */
export function StyleLine() {
  const t = useT();
  return (
    <div className="no-scrollbar snap-x snap-mandatory overflow-x-auto overflow-y-hidden pb-4">
      <ul className="relative mx-auto flex w-max items-start gap-9 px-6 pt-3 before:absolute before:inset-x-0 before:top-5 before:h-0.5 before:bg-ink/35 xl:gap-12">
        {designs.map(({ style, design }) => (
          <li key={style.id} className="w-44 snap-center">
            <Link
              href={studioHref({ styleId: style.id, layoutId: design.layoutId })}
              className="group grid justify-items-center rounded-2xl pb-2"
            >
              <span
                className={`relative block h-[21.5rem] origin-top transition-transform duration-500 ease-out group-hover:rotate-0 ${hang[style.id].width}`}
                style={{ rotate: `${hang[style.id].tilt}deg` }}
              >
                <Peg />
                <StripCanvas design={design} />
              </span>
              <span className="text-lg font-bold group-hover:underline group-hover:underline-offset-4">{t(style.name)}</span>
              <span className="mt-1 text-center text-sm leading-snug text-ink-soft">{t(style.description)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Peg() {
  return (
    <svg viewBox="0 0 14 40" className="absolute -top-3 left-1/2 z-10 h-10 -translate-x-1/2" aria-hidden>
      <rect x="1" y="0" width="5.4" height="40" rx="1.6" fill="#d9b48a" />
      <rect x="7.6" y="0" width="5.4" height="40" rx="1.6" fill="#c79c6d" />
      <rect x="0" y="15" width="14" height="4.5" rx="1.5" fill="#8f95b8" />
    </svg>
  );
}
