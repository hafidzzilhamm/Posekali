"use client";

import { useEffect, useRef, useState } from "react";
import { CaretsToAxisDashedVertical, RotateCcw, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { clamp } from "@/lib/utils";
import { defaultCrop, drawCropped, MAX_ZOOM, panCrop, type Crop } from "@/features/photobooth/crop";
import { getLayout, slotRects } from "@/features/photobooth/layouts";
import { useT } from "@/i18n/client";
import { useStudio, type Photo } from "./store";

/** Edits one photo's crop. Mount it with a photo id to open it. */
export function CropDialog({ photoId, onClose }: { photoId: string | null; onClose: () => void }) {
  const t = useT();
  const index = useStudio((s) => s.photos.findIndex((p) => p.id === photoId));
  const photo = useStudio((s) => s.photos[index]);
  return (
    <Dialog open={Boolean(photo)} onOpenChange={(open) => !open && onClose()}>
      {photo && (
        <DialogContent title={t("Crop photo {n}", { n: index + 1 })} description={t("Drag the photo to move it inside its frame.")}>
          <CropEditor key={photo.id} photo={photo} index={index} onDone={onClose} />
        </DialogContent>
      )}
    </Dialog>
  );
}

function CropEditor({ photo, index, onDone }: { photo: Photo; index: number; onDone: () => void }) {
  const t = useT();
  const design = useStudio((s) => s.design);
  const saveCrop = useStudio((s) => s.setCrop);
  const [crop, setCrop] = useState<Crop>(photo.crop);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);

  const rects = slotRects(getLayout(design.layoutId), design.spacing);
  const rect = rects[Math.min(index, rects.length - 1)];
  const fit = 720 / Math.max(rect.w, rect.h);
  const slot = { w: Math.round(rect.w * fit), h: Math.round(rect.h * fit) };
  const image = { w: photo.w, h: photo.h };

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingQuality = "high";
    ctx.clearRect(0, 0, slot.w, slot.h);
    drawCropped(ctx, photo.image, { w: photo.w, h: photo.h }, { w: slot.w, h: slot.h }, crop);
  }, [crop, photo, slot.w, slot.h]);

  const pan = (dx: number, dy: number) => setCrop((c) => panCrop(c, image, slot, dx, dy));
  const rotate = (by: 90 | 270) =>
    setCrop((c) => ({ ...c, x: 0, y: 0, rotation: ((c.rotation + by) % 360) as Crop["rotation"] }));

  return (
    <div className="grid gap-4">
      <div className="grid place-items-center rounded-2xl bg-ink/8 p-3">
        <canvas
          ref={canvasRef}
          width={slot.w}
          height={slot.h}
          tabIndex={0}
          role="application"
          aria-label={t("Photo position. Use the arrow keys to move the photo.")}
          className="max-h-[44dvh] max-w-full cursor-grab touch-none rounded-md active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const ratio = slot.w / e.currentTarget.clientWidth;
            pan((e.clientX - drag.current.x) * ratio, (e.clientY - drag.current.y) * ratio);
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onWheel={(e) => setCrop((c) => ({ ...c, zoom: clamp(c.zoom - e.deltaY * 0.002, 1, MAX_ZOOM) }))}
          onKeyDown={(e) => {
            const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
            if (!step) return;
            e.preventDefault();
            pan(step[0], step[1]);
          }}
        />
      </div>

      <Slider
        label={t("Zoom")}
        value={crop.zoom}
        min={1}
        max={MAX_ZOOM}
        step={0.01}
        format={(v) => `${Math.round(v * 100)}%`}
        onChange={(zoom) => setCrop((c) => ({ ...c, zoom }))}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="glass" size="icon" aria-label={t("Rotate left")} onClick={() => rotate(270)}>
          <RotateCcw />
        </Button>
        <Button variant="glass" size="icon" aria-label={t("Rotate right")} onClick={() => rotate(90)}>
          <RotateCw />
        </Button>
        <Button
          variant="glass"
          size="icon"
          aria-label={t("Flip")}
          aria-pressed={crop.flip}
          onClick={() => setCrop((c) => ({ ...c, flip: !c.flip }))}
        >
          <CaretsToAxisDashedVertical />
        </Button>
        <Button variant="ghost" onClick={() => setCrop(defaultCrop)}>
          {t("Reset")}
        </Button>
        <Button
          className="ml-auto"
          onClick={() => {
            saveCrop(photo.id, crop);
            onDone();
          }}
        >
          {t("Save crop")}
        </Button>
      </div>
    </div>
  );
}
