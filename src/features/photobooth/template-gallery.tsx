"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { FavoriteButton } from "@/features/studio/favorites";
import { usePrefs } from "@/features/studio/prefs";
import { studioHref } from "./design-query";
import { StripCanvas } from "./strip-canvas";
import { designFor, styles, type StyleId } from "./styles";

const general = [
  { id: "all", name: "All" },
  { id: "favorites", name: "Favorites" },
] as const;

const templates = styles.flatMap((style) =>
  style.frames.map((frame) => ({ style, frame, design: designFor(style.id, frame.id) })),
);

export function TemplateGallery() {
  const t = useT();
  const [filter, setFilter] = useState<StyleId | "all" | "favorites">("all");
  const favorites = usePrefs((p) => p.favorites);
  const shown = templates.filter((t) => filter === "all" || (filter === "favorites" ? favorites.includes(t.frame.id) : t.style.id === filter));
  return (
    <>
      <div role="group" aria-label={t("Show style")} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
        {[...general, ...styles].map((s) => (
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
      {!shown.length && (
        <p className="mt-10 text-ink-soft">{t("No favorites yet. Tap the heart on a frame to keep it here.")}</p>
      )}
      <ul className="mt-10 flex flex-wrap items-end justify-center gap-x-6 gap-y-10 sm:justify-start sm:gap-x-10">
        {shown.map(({ style, frame, design }) => (
          <li key={frame.id} className="relative">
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
            <FavoriteButton frameId={frame.id} className="glass-solid absolute top-1.5 right-1.5 z-10" />
          </li>
        ))}
      </ul>
    </>
  );
}
