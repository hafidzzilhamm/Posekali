import { clamp, uid } from "@/lib/utils";
import { getLettering, type Families, type LetteringId } from "./lettering";
import { drawSticker } from "./stickers";

type Placed = {
  id: string;
  /** Centre, as a share of the strip's width and height, so objects survive a layout change. */
  x: number;
  y: number;
  /** Print pixels: a sticker's width, or the text's font size. */
  size: number;
  /** Degrees, clockwise. */
  rotation: number;
};

export type StickerItem = Placed & { kind: "sticker"; sticker: string; flip: boolean };
export type TextItem = Placed & {
  kind: "text";
  text: string;
  lettering: LetteringId;
  color: string;
  /** A contrasting edge that keeps text readable on photos. */
  outline: boolean;
};
/** An object placed on the strip. The array order is the layer order, back to front. */
export type Item = StickerItem | TextItem;

export const ITEM_SIZE = { sticker: { min: 50, max: 900 }, text: { min: 24, max: 320 } } as const;
export const MAX_ITEMS = 40;
export const TEXT_MAX = 80;

/** Objects that came with a saved frame, as opposed to ones the person added to this strip. */
export const FRAME_ITEM = "frame-";
export const isFrameItem = (item: Item) => item.id.startsWith(FRAME_ITEM);

const LINE_HEIGHT = 1.08;

type NewItem = Omit<StickerItem, "id" | "x" | "y" | "rotation"> | Omit<TextItem, "id" | "x" | "y" | "rotation">;

/** Places a new object near the middle, stepping aside so that several don't stack exactly. */
export function placeItem(item: NewItem, count: number): Item {
  const step = (count % 5) - 2;
  return { ...item, id: uid(), rotation: 0, x: 0.5 + step * 0.06, y: 0.42 + step * 0.05 };
}

export function clampItem(item: Item): Item {
  const { min, max } = ITEM_SIZE[item.kind];
  return {
    ...item,
    x: clamp(item.x, 0, 1),
    y: clamp(item.y, 0, 1),
    size: clamp(item.size, min, max),
    rotation: ((((item.rotation + 180) % 360) + 360) % 360) - 180,
  };
}

/** Moves an object one layer up (1) or down (-1). */
export function shiftLayer(items: readonly Item[], id: string, by: 1 | -1): Item[] {
  const from = items.findIndex((i) => i.id === id);
  const to = from + by;
  const next = [...items];
  if (from < 0 || to < 0 || to >= items.length) return next;
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

let measuring: CanvasRenderingContext2D | null = null;

const font = (item: TextItem, families: Families) =>
  `${getLettering(item.lettering).weight} ${item.size}px ${families[item.lettering]}`;

/** Unrotated size in print pixels. */
export function measureItem(item: Item, families: Families): { w: number; h: number } {
  if (item.kind === "sticker") return { w: item.size, h: item.size };
  measuring ??= document.createElement("canvas").getContext("2d");
  const lines = item.text.split("\n");
  if (!measuring) return { w: item.size * 4, h: item.size * lines.length };
  measuring.font = font(item, families);
  const w = Math.max(item.size * 0.6, ...lines.map((l) => measuring!.measureText(l).width));
  return { w: w + item.size * 0.3, h: lines.length * item.size * LINE_HEIGHT + item.size * 0.2 };
}

export function drawItem(
  ctx: CanvasRenderingContext2D,
  item: Item,
  strip: { w: number; h: number },
  families: Families,
  edgeColor: string,
) {
  ctx.save();
  ctx.translate(item.x * strip.w, item.y * strip.h);
  ctx.rotate((item.rotation * Math.PI) / 180);
  if (item.kind === "sticker") {
    if (item.flip) ctx.scale(-1, 1);
    drawSticker(ctx, item.sticker, item.size);
  } else {
    ctx.font = font(item, families);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = item.size * 0.2;
    ctx.strokeStyle = edgeColor;
    ctx.fillStyle = item.color;
    const lines = item.text.split("\n");
    const top = (-(lines.length - 1) / 2) * item.size * LINE_HEIGHT;
    // All edges first, so that one line's edge never covers another line.
    if (item.outline) lines.forEach((l, i) => ctx.strokeText(l, 0, top + i * item.size * LINE_HEIGHT));
    lines.forEach((l, i) => ctx.fillText(l, 0, top + i * item.size * LINE_HEIGHT));
  }
  ctx.restore();
}
