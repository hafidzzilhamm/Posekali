"use client";

import { useEffect, useRef } from "react";
import { OptionTile } from "@/components/ui/option-tile";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { defaultCrop, drawCropped } from "./crop";
import { decors, type DecorId } from "./decor";
import { layouts, slotRects, SPACING, type LayoutId } from "./layouts";
import { letterings, type LetteringId } from "./lettering";
import { applyLook, looks, type Look, type LookId } from "./looks";
import { paperCss, papers, resolvePaper } from "./papers";
import type { RenderPhoto } from "./render";
import { getSamplePhotos } from "./sample-photos";

type Picker<T> = { value: T; onChange: (value: T) => void; className?: string };

const grid = "grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-1.5";

export function PaperPicker({ value, onChange, className }: Picker<string>) {
  const t = useT();
  const custom = value.startsWith("#");
  return (
    <div role="group" aria-label={t("Paper")} className={cn(grid, className)}>
      {papers.map((paper) => (
        <OptionTile key={paper.id} name={t(paper.name)} selected={value === paper.id} onSelect={() => onChange(paper.id)}>
          <span className="h-11 w-full rounded-lg border" style={{ background: paperCss(paper) }} />
        </OptionTile>
      ))}
      <label
        className={cn(
          "grid cursor-pointer content-start gap-1.5 rounded-control p-1.5 text-center text-[0.8rem] leading-tight font-medium hover:bg-iris-soft has-focus-visible:outline-3 has-focus-visible:outline-iris",
          custom && "bg-iris-soft font-semibold text-iris ring-2 ring-iris",
        )}
      >
        <span
          className="relative h-11 w-full overflow-hidden rounded-lg border"
          style={{
            background: custom ? value : "conic-gradient(#ff8fa8, #ffd36b, #9be8a8, #7fc8ff, #b49bff, #ff8fa8)",
          }}
        >
          <input
            type="color"
            value={custom ? value : resolvePaper(value).colors[0]}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </span>
        {t("Any color")}
      </label>
    </div>
  );
}

export function DecorPicker({ value, onChange, className }: Picker<DecorId>) {
  const t = useT();
  return (
    <div role="group" aria-label={t("Decoration")} className={cn(grid, className)}>
      {decors.map((decor) => (
        <OptionTile key={decor.id} name={t(decor.name)} selected={value === decor.id} onSelect={() => onChange(decor.id)}>
          <DecorThumb id={decor.id} />
        </OptionTile>
      ))}
    </div>
  );
}

function DecorThumb({ id }: { id: DecorId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    // A cut-out of a strip: one photo on lavender paper, drawn with the real decoration.
    const photo = { x: 44, y: 40, w: 212, h: 110 };
    ctx.setTransform(0.72, 0, 0, 0.72, 0, 0);
    ctx.fillStyle = "#d9d4f6";
    ctx.fillRect(0, 0, 300, 210);
    ctx.fillStyle = "#b3abe6";
    ctx.fillRect(photo.x, photo.y, photo.w, photo.h);
    decors.find((d) => d.id === id)?.draw(ctx, { w: 300, h: 210, slots: [photo], ink: "#1b2145" });
  }, [id]);
  return <canvas ref={ref} width={216} height={151} aria-hidden className="h-auto w-full rounded-lg" />;
}

export function LookPicker({
  value,
  onChange,
  photo,
  className,
}: Picker<LookId> & { /** Shown in the thumbnails; the example photo by default. */ photo?: RenderPhoto }) {
  const t = useT();
  return (
    <div role="group" aria-label={t("Filter")} className={cn(grid, className)}>
      {looks.map((look) => (
        <OptionTile key={look.id} name={t(look.name)} selected={value === look.id} onSelect={() => onChange(look.id)}>
          <LookThumb look={look} photo={photo} />
        </OptionTile>
      ))}
    </div>
  );
}

function LookThumb({ look, photo }: { look: Look; photo?: RenderPhoto }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx) return;
    const { image, w, h } = photo ?? getSamplePhotos()[0];
    const size = { w: canvas.width, h: canvas.height };
    drawCropped(ctx, image, { w, h }, size, defaultCrop);
    const pixels = ctx.getImageData(0, 0, size.w, size.h);
    applyLook(pixels.data, look);
    ctx.putImageData(pixels, 0, 0);
  }, [look, photo]);
  return <canvas ref={ref} width={168} height={126} aria-hidden className="h-auto w-full rounded-lg" />;
}

export function LetteringPicker({ value, onChange, className }: Picker<LetteringId>) {
  const t = useT();
  return (
    <div role="group" aria-label={t("Lettering")} className={cn("grid grid-cols-2 gap-1.5", className)}>
      {letterings.map((l) => (
        <button
          key={l.id}
          type="button"
          aria-pressed={value === l.id}
          onClick={() => onChange(l.id)}
          className={cn(
            "h-12 truncate rounded-control border px-3 text-lg transition-colors max-[23rem]:px-1.5 max-[23rem]:text-base max-[18.5rem]:text-sm hover:bg-iris-soft",
            value === l.id && "border-transparent bg-iris-soft text-iris ring-2 ring-iris",
          )}
          style={{ fontFamily: `var(${l.cssVar})`, fontWeight: l.weight }}
        >
          {t(l.name)}
        </button>
      ))}
    </div>
  );
}

export function LayoutPicker({ value, onChange, className }: Picker<LayoutId>) {
  const t = useT();
  return (
    <div role="group" aria-label={t("Layout")} className={cn("grid grid-cols-3 gap-1.5", className)}>
      {layouts.map((layout) => (
        <OptionTile
          key={layout.id}
          name={t(layout.name)}
          detail={t(layout.size)}
          selected={value === layout.id}
          onSelect={() => onChange(layout.id)}
        >
          <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className="my-1 h-20 w-auto" aria-hidden>
            <rect width={layout.width} height={layout.height} rx={24} className="fill-white stroke-ink/25" strokeWidth={14} />
            {slotRects(layout, SPACING.default).map((r, i) => (
              <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} className="fill-[#a79fe6]" />
            ))}
          </svg>
        </OptionTile>
      ))}
    </div>
  );
}
