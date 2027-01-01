import type { Message } from "@/i18n/translate";
import type { DecorId } from "./decor";
import { isFrameItem, type Item } from "./items";
import type { LayoutId } from "./layouts";
import { SPACING } from "./layouts";
import { loadFonts, type LetteringId } from "./lettering";
import { noAdjust, type Adjust, type LookId } from "./looks";
import type { PaperId } from "./papers";

export type StyleId = "minimal" | "fun" | "retro" | "y2k" | "korean" | "custom";
export type DateMode = "off" | "footer" | "stamp";

/** Everything that decides how a strip looks, apart from the photos. Plain JSON. */
export type Design = {
  styleId: StyleId;
  frameId: string;
  layoutId: LayoutId;
  /** A PaperId or a #rrggbb colour. */
  paper: string;
  decor: DecorId;
  lettering: LetteringId;
  look: LookId;
  radius: number;
  spacing: number;
  caption: string;
  date: DateMode;
  adjust: Adjust;
  /** A line around each photo. Width is in print pixels; 0 means none. */
  border: { width: number; color: string };
  items: Item[];
};

export type Frame = {
  id: string;
  name: Message;
  paper: PaperId;
  decor: DecorId;
  look: LookId;
  radius: number;
};

export type BoothStyle = {
  id: StyleId;
  name: Message;
  description: Message;
  lettering: LetteringId;
  date: DateMode;
  layout: LayoutId;
  frames: readonly Frame[];
};

export const styles: readonly BoothStyle[] = [
  {
    id: "korean",
    name: "Korean four-cut",
    description: "Soft pastel paper, tiny ribbons, and bright, even light.",
    lettering: "handwritten",
    date: "footer",
    layout: "grid",
    frames: [
      { id: "ribbon", name: "Ribbon", paper: "strawberry", decor: "bows", look: "glow", radius: 10 },
      { id: "milk", name: "Milk", paper: "milk", decor: "none", look: "glow", radius: 10 },
      { id: "sky", name: "Blue sky", paper: "sky", decor: "blossom", look: "glow", radius: 10 },
      { id: "matcha", name: "Matcha", paper: "matcha", decor: "none", look: "glow", radius: 10 },
    ],
  },
  {
    id: "retro",
    name: "Retro",
    description: "Warm film, visible grain, and an orange date stamp.",
    lettering: "groovy",
    date: "stamp",
    layout: "strip",
    frames: [
      { id: "sunset", name: "Sunset", paper: "sunfaded", decor: "sunburst", look: "film", radius: 6 },
      { id: "negative", name: "Film roll", paper: "celluloid", decor: "sprockets", look: "film", radius: 4 },
      { id: "diner", name: "Diner", paper: "diner", decor: "none", look: "film", radius: 18 },
      { id: "arcade", name: "1950s booth", paper: "white", decor: "none", look: "noir", radius: 0 },
    ],
  },
  {
    id: "y2k",
    name: "Y2K",
    description: "Chrome, holograms, and a cool flash straight out of 2001.",
    lettering: "future",
    date: "footer",
    layout: "grid",
    frames: [
      { id: "chrome", name: "Chrome", paper: "chrome", decor: "sparkle", look: "chrome", radius: 26 },
      { id: "hologram", name: "Hologram", paper: "holo", decor: "sparkle", look: "chrome", radius: 26 },
      { id: "bubblegum", name: "Bubblegum", paper: "bubblegum", decor: "orbit", look: "chrome", radius: 34 },
    ],
  },
  {
    id: "fun",
    name: "Fun",
    description: "Loud paper, die-cut stickers, and doodles in the margins.",
    lettering: "puffy",
    date: "off",
    layout: "strip",
    frames: [
      { id: "party", name: "Party", paper: "confetti", decor: "party", look: "pop", radius: 24 },
      { id: "picnic", name: "Picnic", paper: "gingham", decor: "party", look: "pop", radius: 24 },
      { id: "polka", name: "Polka", paper: "dots", decor: "doodles", look: "pop", radius: 24 },
    ],
  },
  {
    id: "minimal",
    name: "Modern minimalist",
    description: "Black or white paper and a thin line. The photos do the work.",
    lettering: "clean",
    date: "footer",
    layout: "strip",
    frames: [
      { id: "paper", name: "Paper", paper: "white", decor: "none", look: "none", radius: 0 },
      { id: "ink", name: "Ink", paper: "black", decor: "none", look: "mono", radius: 0 },
      { id: "hairline", name: "Hairline", paper: "white", decor: "hairline", look: "none", radius: 0 },
      { id: "viewfinder", name: "Viewfinder", paper: "fog", decor: "corners", look: "none", radius: 0 },
    ],
  },
  {
    id: "custom",
    name: "Custom mix",
    description: "Combine any paper, decoration, lettering, and filter.",
    lettering: "puffy",
    date: "footer",
    layout: "trio",
    frames: [
      { id: "mix-blossom", name: "Chrome blossom", paper: "chrome", decor: "blossom", look: "film", radius: 20 },
      { id: "mix-ribbon", name: "Black ribbon", paper: "black", decor: "bows", look: "mono", radius: 4 },
    ],
  },
];

export function getStyle(id: StyleId): BoothStyle {
  return styles.find((s) => s.id === id) ?? styles[0];
}

/** Starts a design from a style, optionally from one of its frames. */
export function designFor(styleId: StyleId, frameId?: string): Design {
  const style = getStyle(styleId);
  const frame = style.frames.find((f) => f.id === frameId) ?? style.frames[0];
  return {
    styleId: style.id,
    frameId: frame.id,
    layoutId: style.layout,
    paper: frame.paper,
    decor: frame.decor,
    look: frame.look,
    radius: frame.radius,
    lettering: style.lettering,
    date: style.date,
    spacing: SPACING.default,
    caption: "",
    adjust: noAdjust,
    border: { width: 0, color: "#ffffff" },
    items: [],
  };
}

/** Switches the frame but keeps everything the person added or set themselves. */
export function applyFrame(design: Design, styleId: StyleId, frameId?: string): Design {
  const { layoutId, spacing, caption, adjust, border, items } = design;
  const own = items.filter((item) => !isFrameItem(item));
  return { ...designFor(styleId, frameId), layoutId, spacing, caption, adjust, border, items: own };
}

/** Back to the frame as it was designed, in the same layout. A custom mix keeps its paper and decoration. */
export function resetDesign(design: Design): Design {
  const { layoutId, styleId, frameId, paper, decor, lettering } = design;
  const fresh = { ...designFor(styleId, frameId), layoutId };
  // A saved frame that has since been deleted counts as a mix too.
  const known = getStyle(styleId).frames.some((f) => f.id === frameId);
  return known ? fresh : { ...fresh, frameId, paper, decor, lettering, look: "none" };
}

export function loadDesignFonts(design: Design) {
  return loadFonts([
    { lettering: design.lettering, text: design.caption },
    ...design.items.flatMap((item) => (item.kind === "text" ? [{ lettering: item.lettering, text: item.text }] : [])),
  ]);
}
