"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { getLayout } from "./layouts";
import { loadFamilies } from "./lettering";
import { renderStrip, type RenderPhoto } from "./render";
import { getSamplePhotos } from "./sample-photos";
import type { Design } from "./styles";

type Props = {
  design: Design;
  /** Omit to show the example photos. */
  photos?: readonly RenderPhoto[];
  takenAt?: number;
  /** Leave out when nearby text already names the strip. */
  label?: string;
  className?: string;
};

/** A live strip, sized by its container's width and drawn by the same code as the download. */
export function StripCanvas({ design, photos, takenAt, label, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const layout = getLayout(design.layoutId);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let frame = 0;
    let stale = false;
    let drawnWidth = 0;

    const draw = async () => {
      const width = canvas.clientWidth;
      if (!width) return;
      drawnWidth = width;
      const families = await loadFamilies(design.lettering, design.caption);
      if (stale) return;
      const scale = Math.min(1.5, (width * Math.min(devicePixelRatio, 2)) / layout.width);
      renderStrip(
        canvas,
        { design, photos: photos ?? getSamplePhotos(), families, takenAt: new Date(takenAt ?? Date.now()) },
        scale,
      );
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => void draw());
    };

    schedule();
    const observer = new ResizeObserver(() => {
      if (canvas.clientWidth !== drawnWidth) schedule();
    });
    observer.observe(canvas);
    return () => {
      stale = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [design, photos, takenAt, layout.width]);

  return (
    <canvas
      ref={ref}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={cn("paper block w-full", className)}
      style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
    />
  );
}
