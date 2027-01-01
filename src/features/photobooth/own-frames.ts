import { clampItem, FRAME_ITEM, isFrameItem, MAX_ITEMS } from "./items";
import { getLayout } from "./layouts";
import { designFor, type Design } from "./styles";

export const MAX_OWN_FRAMES = 20;
export const FRAME_NAME_MAX = 30;

/** A look that someone saved. Photos, photo corrections, the caption, and the layout stay with the strip. */
export type OwnFrame = {
  id: string;
  name: string;
  /** Width of the paper it was made on, because object sizes are in print pixels. */
  width: number;
  look: Pick<Design, "paper" | "decor" | "lettering" | "look" | "radius" | "spacing" | "border" | "date" | "items">;
};

const OWN = "own-";
export const isOwnFrame = (frameId: string) => frameId.startsWith(OWN);

export function frameFrom(design: Design, name: string, id: string): OwnFrame {
  const { paper, decor, lettering, look, radius, spacing, border, date, items } = design;
  return {
    id: OWN + id,
    name,
    width: getLayout(design.layoutId).width,
    look: { paper, decor, lettering, look, radius, spacing, border, date, items },
  };
}

/** Puts a saved frame on a strip. Its objects replace the previous frame's, behind the person's own. */
export function applyOwnFrame(design: Design, frame: OwnFrame): Design {
  const scale = getLayout(design.layoutId).width / frame.width;
  const placed = frame.look.items.map((item, i) => clampItem({ ...item, id: FRAME_ITEM + i, size: item.size * scale }));
  const kept = design.items.filter((item) => !isFrameItem(item));
  const items = [...placed, ...kept].slice(0, MAX_ITEMS);
  return { ...design, ...frame.look, styleId: "custom", frameId: frame.id, items };
}

/** The frame as it was saved, in the same layout. */
export const resetToOwnFrame = (design: Design, frame: OwnFrame) =>
  applyOwnFrame({ ...designFor("custom"), layoutId: design.layoutId }, frame);
