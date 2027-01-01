"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { studioHref } from "./design-query";
import { StripCanvas } from "./strip-canvas";
import { designFor, styles, type StyleId } from "./styles";

const templates = styles.flatMap((style) =>
  style.frames.map((frame) => ({ style, frame, design: designFor(style.id, frame.id) })),
);

export function TemplateGallery() {
  const t = useT();
  const [filter, setFilter] = useState<StyleId | "all">("all");
  const shown = templates.filter((t) => filter === "all" || t.style.id === filter);
  return (
    <>
      <div role="group" aria-label={t("Show style")} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
        {[{ id: "all", name: "All" } as const, ...styles].map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.id === filter}
            onClick={() => setFilter(s.id)}
            className={cn(
              "h-11 shrink-0 rounded-full px-5 font-semibold transition-colors",
              s.id === filter ? "border border-transparent bg-ink text-canvas" : "glass hover:bg-[var(--glass-solid)]",
            )}
          >
            {t(s.name)}
          </button>
        ))}
      </div>
      <ul className="mt-10 flex flex-wrap items-end justify-center gap-x-6 gap-y-10 sm:justify-start sm:gap-x-10">
        {shown.map(({ style, frame, design }) => (
          <li key={frame.id}>
            <Link
              href={studioHref({ styleId: style.id, frameId: frame.id, layoutId: design.layoutId })}
              className="group block rounded-xl"
            >
              <StripCanvas
                design={design}
                className={cn(
                  "transition-transform duration-300 group-hover:-translate-y-1.5",
                  design.layoutId === "grid" ? "w-56" : "w-32",
                )}
              />
              <span className="mt-3 block font-bold">{t(frame.name)}</span>
              <span className="block text-sm text-ink-soft">{t(style.name)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
