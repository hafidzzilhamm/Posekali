import { Problem } from "@/i18n/translate";
import { drawCropped, type Crop } from "./crop";
import { getDecor } from "./decor";
import { FOOTER, getLayout, slotRects, type Rect } from "./layouts";
import { getLettering, type Families } from "./lettering";
import { drawItem } from "./items";
import { applyLook, getLook, isUntouched, type Adjust, type Look } from "./looks";
import { inkFor, paintPaper, resolvePaper } from "./papers";
import { glow } from "./shapes";
import type { Design } from "./styles";

export type RenderPhoto = { image: CanvasImageSource; w: number; h: number; crop: Crop };

export type RenderInput = {
  design: Design;
  /** One entry per slot, in layout order. Missing photos render as an empty slot. */
  photos: readonly (RenderPhoto | undefined)[];
  families: Families;
  takenAt: Date;
};

type Ctx = CanvasRenderingContext2D;

function createCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  return canvas;
}

function context(canvas: HTMLCanvasElement, options?: CanvasRenderingContext2DSettings): Ctx {
  const ctx = canvas.getContext("2d", options);
  if (!ctx) throw new Problem("This browser could not create a drawing surface.");
  return ctx;
}

let grainTile: HTMLCanvasElement | undefined;

function getGrainTile() {
  if (grainTile) return grainTile;
  grainTile = createCanvas(256, 256);
  const ctx = context(grainTile);
  const pixels = ctx.createImageData(256, 256);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const v = Math.random() * 255;
    pixels.data.set([v, v, v, 255], i);
  }
  ctx.putImageData(pixels, 0, 0);
  return grainTile;
}

type SlotCache = { key: string; image: CanvasImageSource; canvas: HTMLCanvasElement };

/** Developed photos per target canvas, so dragging a sticker doesn't filter every photo again. */
const developed = new WeakMap<HTMLCanvasElement, SlotCache[]>();

function developPhoto(photo: RenderPhoto, size: { w: number; h: number }, look: Look, adjust: Adjust) {
  const canvas = createCanvas(size.w, size.h);
  const untouched = isUntouched(look, adjust);
  const slot = context(canvas, { willReadFrequently: !untouched });
  slot.imageSmoothingQuality = "high";
  drawCropped(slot, photo.image, { w: photo.w, h: photo.h }, { w: canvas.width, h: canvas.height }, photo.crop);
  if (!untouched) {
    const pixels = slot.getImageData(0, 0, canvas.width, canvas.height);
    applyLook(pixels.data, look, adjust);
    slot.putImageData(pixels, 0, 0);
  }
  return canvas;
}

function drawPhoto(
  ctx: Ctx,
  photo: RenderPhoto,
  rect: Rect,
  { look, adjust, scale, index }: { look: Look; adjust: Adjust; scale: number; index: number },
) {
  const size = { w: Math.round(rect.w * scale), h: Math.round(rect.h * scale) };
  const key = JSON.stringify([size, look.id, adjust, photo.crop]);
  const slots = developed.get(ctx.canvas) ?? [];
  let entry = slots[index];
  if (entry?.key !== key || entry.image !== photo.image) {
    entry = { key, image: photo.image, canvas: developPhoto(photo, size, look, adjust) };
    slots[index] = entry;
    developed.set(ctx.canvas, slots);
  }
  ctx.drawImage(entry.canvas, rect.x, rect.y, rect.w, rect.h);

  if (look.grain) {
    const pattern = ctx.createPattern(getGrainTile(), "repeat");
    if (pattern) {
      ctx.globalCompositeOperation = "overlay";
      ctx.globalAlpha = look.grain;
      ctx.fillStyle = pattern;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }
  }
}

const two = (n: number) => String(n).padStart(2, "0");

function drawStamp(ctx: Ctx, rect: Rect, date: Date, family: string) {
  const size = Math.min(66, rect.h * 0.16);
  ctx.save();
  ctx.font = `400 ${size}px ${family}`;
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ff8420";
  glow(ctx, "rgba(110, 20, 0, 0.75)", 6);
  const text = `'${two(date.getFullYear() % 100)} ${two(date.getMonth() + 1)} ${two(date.getDate())}`;
  ctx.fillText(text, rect.x + rect.w - 22, rect.y + rect.h - 20);
  ctx.restore();
}

function drawFooter(ctx: Ctx, input: RenderInput, w: number, h: number, ink: string) {
  const { design, families, takenAt } = input;
  const caption = design.caption.trim();
  const showDate = design.date === "footer";
  if (!caption && !showDate) return;

  const lettering = getLettering(design.lettering);
  const maxWidth = w - 90;
  const fit = (text: string, size: number) => {
    ctx.font = `${lettering.weight} ${size}px ${families[design.lettering]}`;
    const width = ctx.measureText(text).width;
    if (width > maxWidth) ctx.font = `${lettering.weight} ${(size * maxWidth) / width}px ${families[design.lettering]}`;
  };

  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const middle = h - FOOTER / 2 - 6;
  const dateSize = lettering.size * (caption ? 0.52 : 0.72);
  if (caption) {
    fit(caption, lettering.size);
    ctx.fillText(caption, w / 2, showDate ? middle - 22 : middle);
  }
  if (showDate) {
    const text = `${takenAt.getFullYear()}.${two(takenAt.getMonth() + 1)}.${two(takenAt.getDate())}`;
    fit(text, dateSize);
    ctx.fillText(text, w / 2, caption ? middle + 32 : middle);
  }
}

/**
 * Draws a finished strip. The preview, the templates page and the download all call this,
 * so what people see is what they save. `scale` 1 is 300 dpi.
 */
export function renderStrip(canvas: HTMLCanvasElement, input: RenderInput, scale: number) {
  const { design, photos } = input;
  const layout = getLayout(design.layoutId);
  const { width: w, height: h } = layout;
  const paper = resolvePaper(design.paper);
  const look = getLook(design.look);
  const slots = slotRects(layout, design.spacing);

  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = context(canvas);
  ctx.scale(scale, scale);

  paintPaper(ctx, w, h, paper);

  slots.forEach((rect, i) => {
    const photo = photos[i];
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, design.radius);
    ctx.clip();
    if (photo) {
      drawPhoto(ctx, photo, rect, { look, adjust: design.adjust, scale, index: i });
    } else {
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = paper.ink;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.globalAlpha = 1;
    }
    if (design.border.width) {
      // Half of the stroke falls outside the clip.
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, design.radius);
      ctx.lineWidth = design.border.width * 2;
      ctx.strokeStyle = design.border.color;
      ctx.stroke();
    }
    ctx.restore();
  });

  ctx.save();
  getDecor(design.decor).draw(ctx, { w, h, slots, ink: paper.ink });
  ctx.restore();

  if (design.date === "stamp") {
    drawStamp(ctx, slots[slots.length - 1], input.takenAt, input.families.stamp);
  }
  drawFooter(ctx, input, w, h, paper.ink);

  for (const item of design.items) {
    drawItem(ctx, item, { w, h }, input.families, item.kind === "text" ? inkFor(item.color) : "");
  }
}

export type ExportFormat = "png" | "jpeg";

/** `copies` 2 puts two strips side by side on one sheet, ready to print and cut. */
export function exportStrip(input: RenderInput, format: ExportFormat, scale: number, copies: 1 | 2 = 1): Promise<Blob> {
  let canvas = createCanvas(1, 1);
  renderStrip(canvas, input, scale);
  if (copies === 2) {
    const strip = canvas;
    canvas = createCanvas(strip.width * 2, strip.height);
    const ctx = context(canvas);
    ctx.drawImage(strip, 0, 0);
    ctx.drawImage(strip, strip.width, 0);
    strip.width = strip.height = 0;
  }
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        // Free the large backing store straight away; iOS caps total canvas memory.
        canvas.width = canvas.height = 0;
        if (blob) resolve(blob);
        else reject(new Problem("The image was too large for this browser. Try the standard size."));
      },
      `image/${format}`,
      0.94,
    );
  });
}
