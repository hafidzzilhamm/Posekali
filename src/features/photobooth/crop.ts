import { clamp } from "@/lib/utils";

/** How a photo sits inside its slot. x and y run from -1 to 1 across the spare image area. */
export type Crop = {
  zoom: number;
  x: number;
  y: number;
  rotation: 0 | 90 | 180 | 270;
  flip: boolean;
};

export const defaultCrop: Crop = { zoom: 1, x: 0, y: 0, rotation: 0, flip: false };
export const MAX_ZOOM = 4;

type Size = { w: number; h: number };

/** Size of the image, and how far its centre may move, so that it always covers the slot. */
export function coverFit(image: Size, slot: Size, crop: Crop) {
  const sideways = crop.rotation % 180 !== 0;
  const w = sideways ? image.h : image.w;
  const h = sideways ? image.w : image.h;
  const scale = Math.max(slot.w / w, slot.h / h) * clamp(crop.zoom, 1, MAX_ZOOM);
  return {
    scale,
    panX: Math.max(0, (w * scale - slot.w) / 2),
    panY: Math.max(0, (h * scale - slot.h) / 2),
  };
}

/** Converts a drag in slot pixels into a new crop. */
export function panCrop(crop: Crop, image: Size, slot: Size, dx: number, dy: number): Crop {
  const { panX, panY } = coverFit(image, slot, crop);
  return {
    ...crop,
    x: panX ? clamp(crop.x + dx / panX, -1, 1) : 0,
    y: panY ? clamp(crop.y + dy / panY, -1, 1) : 0,
  };
}

/** Draws the image cropped into the current context's (0, 0, slot.w, slot.h) box. */
export function drawCropped(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  imageSize: Size,
  slot: Size,
  crop: Crop,
) {
  const { scale, panX, panY } = coverFit(imageSize, slot, crop);
  ctx.save();
  ctx.translate(slot.w / 2 + crop.x * panX, slot.h / 2 + crop.y * panY);
  if (crop.flip) ctx.scale(-1, 1);
  ctx.rotate((crop.rotation * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.drawImage(image, -imageSize.w / 2, -imageSize.h / 2, imageSize.w, imageSize.h);
  ctx.restore();
}
