"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { getLayout } from "./layouts";
import { renderStrip, type RenderPhoto } from "./render";
import { getSamplePhotos } from "./sample-photos";
import { loadDesignFonts, type Design } from "./styles";

type Props = {
  design: Design;
  /** Omit to show the example photos. */
  photos?: readonly RenderPhoto[];
  /** How many example photos to show. The other places stay empty. */
  examples?: number;
  takenAt?: number;
  /** Leave out when nearby text already names the strip. */
  label?: string;
  className?: string;
};

/** A live strip, sized by its container's width and drawn by the same code as the download. */
export function StripCanvas({ design, photos, examples, takenAt, label, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const layout = getLayout(design.layoutId);
  /** Strips far from the screen wait to be drawn, so that a long gallery opens quickly. */
  const near = useRef(false);
  const wake = useRef(() => {});

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        near.current = entries[entries.length - 1].isIntersecting;
        wake.current();
      },
      { rootMargin: "300px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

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
      const families = await loadDesignFonts(design);
      if (stale) return;
      const scale = Math.min(1.5, (width * Math.min(devicePixelRatio, 2)) / layout.width);
      renderStrip(
        canvas,
        { design, photos: photos ?? getSamplePhotos().slice(0, examples), families, takenAt: new Date(takenAt ?? Date.now()) },
        scale,
      );
    };
    const update = () => {
      if (!near.current || canvas.clientWidth === drawnWidth) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => void draw());
    };

    wake.current = update;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(canvas);
    return () => {
      stale = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [design, photos, examples, takenAt, layout.width]);

  return (
    <canvas
      ref={ref}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={cn("paper block w-full", className)}
      style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
    />
  );
}
