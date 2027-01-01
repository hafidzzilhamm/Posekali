"use client";

import { Heart } from "lucide-react";
import { OptionTile } from "@/components/ui/option-tile";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { applyFrame, styles } from "@/features/photobooth/styles";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";
import { usePrefs } from "./prefs";
import { useStudio } from "./store";
import { useStrip } from "./use-strip";

const frames = styles.flatMap((style) => style.frames.map((frame) => ({ style, frame })));

export function FavoriteButton({ frameId, className }: { frameId: string; className?: string }) {
  const t = useT();
  const favorite = usePrefs((p) => p.favorites.includes(frameId));
  const toggle = usePrefs((p) => p.toggleFavorite);
  const name = frames.find((f) => f.frame.id === frameId)?.frame.name;
  if (!name) return null;
  return (
    <button
      type="button"
      aria-pressed={favorite}
      aria-label={t("Favorite {name}", { name: t(name) })}
      onClick={() => toggle(frameId)}
      className={cn("grid size-11 place-items-center rounded-full transition-colors hover:bg-iris-soft", className)}
    >
      <Heart className={cn("size-5", favorite && "fill-[#ff4f8b] text-[#ff4f8b]")} />
    </button>
  );
}

/** Favorites, then recently used frames. Takes no space until there are some. */
export function FrameShelf() {
  const t = useT();
  const { design, used, takenAt } = useStrip();
  const chooseFrame = useStudio((s) => s.chooseFrame);
  const favorites = usePrefs((p) => p.favorites);
  const recent = usePrefs((p) => p.recent);
  const shown = [...new Set([...favorites, ...recent])]
    .flatMap((id) => frames.find((f) => f.frame.id === id) ?? [])
    .slice(0, 8);
  if (!shown.length) return null;
  return (
    <div>
      <h2 className="mb-3 text-lg font-bold">{t("Favorites and recent")}</h2>
      <div role="group" aria-label={t("Favorites and recent")} className="grid grid-cols-4 gap-1.5">
        {shown.map(({ style, frame }) => (
          <OptionTile
            key={frame.id}
            name={t(frame.name)}
            selected={design.frameId === frame.id}
            onSelect={() => chooseFrame(style.id, frame.id)}
          >
            <StripCanvas
              design={applyFrame(design, style.id, frame.id)}
              photos={used.length ? used : undefined}
              takenAt={takenAt}
              className="mx-auto max-w-24"
            />
          </OptionTile>
        ))}
      </div>
    </div>
  );
}
