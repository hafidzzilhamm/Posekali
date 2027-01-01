import type { Message } from "@/i18n/translate";

/**
 * Layouts are described on a grid and measured in print pixels at 300 dpi:
 * a strip is 2×6 in (600×1800) and a card is 4×6 in (1200×1800).
 */
export type LayoutId = "duo" | "trio" | "strip" | "grid" | "six" | "collage";

/** [column, row, column span, row span] */
type Cell = readonly [number, number, number, number];

export type Layout = {
  id: LayoutId;
  name: Message;
  size: Message;
  width: number;
  height: number;
  cols: number;
  rows: number;
  cells: readonly Cell[];
};

export type Rect = { x: number; y: number; w: number; h: number };

const uniform = (cols: number, rows: number): Cell[] =>
  Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols), 1, 1] as const);

const strip: Pick<Layout, "size" | "width" | "height"> = { size: "2 × 6 in", width: 600, height: 1800 };
const card: Pick<Layout, "size" | "width" | "height"> = { size: "4 × 6 in", width: 1200, height: 1800 };

export const layouts: readonly Layout[] = [
  { id: "strip", name: "Classic strip", ...strip, cols: 1, rows: 4, cells: uniform(1, 4) },
  { id: "grid", name: "Four-cut", ...card, cols: 2, rows: 2, cells: uniform(2, 2) },
  { id: "trio", name: "Tall strip", ...strip, cols: 1, rows: 3, cells: uniform(1, 3) },
  { id: "duo", name: "Two up", ...card, cols: 1, rows: 2, cells: uniform(1, 2) },
  { id: "six", name: "Six-pack", ...card, cols: 2, rows: 3, cells: uniform(2, 3) },
  {
    id: "collage",
    name: "Collage",
    ...card,
    cols: 4,
    rows: 5,
    cells: [
      [0, 0, 2, 2],
      [2, 0, 1, 1],
      [3, 0, 1, 1],
      [2, 1, 2, 2],
      [0, 2, 2, 2],
      [2, 3, 2, 2],
      [0, 4, 1, 1],
      [1, 4, 1, 1],
    ],
  },
];

export function getLayout(id: LayoutId): Layout {
  return layouts.find((l) => l.id === id) ?? layouts[0];
}

/** Height reserved under the photos for the caption and date. */
export const FOOTER = 190;
export const SPACING = { min: 8, max: 48, default: 26 };

/** Photo rectangles in print pixels. `spacing` is both the gap and the outer margin. */
export function slotRects(layout: Layout, spacing: number): Rect[] {
  const margin = spacing + 10;
  const unitW = (layout.width - margin * 2 - spacing * (layout.cols - 1)) / layout.cols;
  const unitH = (layout.height - margin - FOOTER - spacing * (layout.rows - 1)) / layout.rows;
  return layout.cells.map(([c, r, cs, rs]) => ({
    x: margin + c * (unitW + spacing),
    y: margin + r * (unitH + spacing),
    w: unitW * cs + spacing * (cs - 1),
    h: unitH * rs + spacing * (rs - 1),
  }));
}
