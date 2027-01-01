"use client";

import { useMemo } from "react";
import { getLayout } from "@/features/photobooth/layouts";
import type { RenderPhoto } from "@/features/photobooth/render";
import { useStudio } from "./store";

/** The current strip: its design, the photos in slot order, and how many slots are empty. */
export function useStrip() {
  const design = useStudio((s) => s.design);
  const photos = useStudio((s) => s.photos);
  return useMemo(() => {
    const slots = getLayout(design.layoutId).cells.length;
    const used: RenderPhoto[] = photos.slice(0, slots);
    return { design, photos, used, slots, missing: slots - used.length, takenAt: photos[0]?.takenAt };
  }, [design, photos]);
}
