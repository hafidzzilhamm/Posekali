import { describe, expect, it } from "vitest";
import { coverFit, defaultCrop, panCrop } from "@/features/photobooth/crop";
import { designFromQuery, studioHref } from "@/features/photobooth/design-query";
import { FOOTER, layouts, slotRects, SPACING } from "@/features/photobooth/layouts";
import { applyLook, looks } from "@/features/photobooth/looks";
import { inkFor, papers, resolvePaper } from "@/features/photobooth/papers";
import { applyFrame, designFor, styles } from "@/features/photobooth/styles";

describe("layouts", () => {
  it("offers 2, 3, 4, 4, 6 and 8 photo layouts", () => {
    expect(layouts.map((l) => l.cells.length).sort()).toEqual([2, 3, 4, 4, 6, 8]);
  });

  it.each(layouts.flatMap((l) => [SPACING.min, SPACING.default, SPACING.max].map((s) => [l.id, s, l] as const)))(
    "%s keeps photos apart and on the paper at spacing %i",
    (_, spacing, layout) => {
      const rects = slotRects(layout, spacing);
      for (const r of rects) {
        expect(r.w).toBeGreaterThan(0);
        expect(r.h).toBeGreaterThan(0);
        expect(r.x).toBeGreaterThanOrEqual(0);
        expect(r.x + r.w).toBeLessThanOrEqual(layout.width);
        expect(r.y + r.h).toBeLessThanOrEqual(layout.height - FOOTER + 0.01);
      }
      rects.forEach((a, i) =>
        rects.slice(i + 1).forEach((b) => {
          const apart =
            a.x + a.w <= b.x + 0.01 || b.x + b.w <= a.x + 0.01 || a.y + a.h <= b.y + 0.01 || b.y + b.h <= a.y + 0.01;
          expect(apart).toBe(true);
        }),
      );
    },
  );
});

describe("crop", () => {
  const image = { w: 1600, h: 900 };
  const slot = { w: 300, h: 400 };

  it("always covers the slot, at any rotation", () => {
    for (const rotation of [0, 90, 180, 270] as const) {
      const { scale } = coverFit(image, slot, { ...defaultCrop, rotation });
      const [w, h] = rotation % 180 ? [image.h, image.w] : [image.w, image.h];
      expect(w * scale).toBeGreaterThanOrEqual(slot.w - 0.001);
      expect(h * scale).toBeGreaterThanOrEqual(slot.h - 0.001);
    }
  });

  it("stops panning at the edge of the photo", () => {
    expect(panCrop(defaultCrop, image, slot, 99999, 50)).toMatchObject({ x: 1, y: 0 });
    expect(panCrop(defaultCrop, image, slot, -99999, 0).x).toBe(-1);
  });
});

describe("looks", () => {
  it("leaves alpha alone and makes mono grey", () => {
    const pixels = new Uint8ClampedArray([200, 40, 90, 255, 10, 220, 30, 128]);
    applyLook(pixels, looks.find((l) => l.id === "mono")!);
    expect(pixels[0]).toBe(pixels[1]);
    expect(pixels[1]).toBe(pixels[2]);
    expect([pixels[3], pixels[7]]).toEqual([255, 128]);
  });
});

describe("papers", () => {
  it("accepts custom colors, rejects junk, and picks readable ink", () => {
    expect(resolvePaper("#123456").colors).toEqual(["#123456"]);
    expect(resolvePaper("url(evil)").id).toBe(papers[0].id);
    expect(inkFor("#ffffff")).toBe("#16181d");
    expect(inkFor("#101010")).toBe("#ffffff");
  });
});

describe("designs", () => {
  it("has six styles whose frames all have unique ids", () => {
    expect(styles).toHaveLength(6);
    const ids = styles.flatMap((s) => s.frames.map((f) => f.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("keeps the layout and caption when the frame changes", () => {
    const mine = { ...designFor("fun"), layoutId: "collage" as const, caption: "hi" };
    expect(applyFrame(mine, "y2k")).toMatchObject({ layoutId: "collage", caption: "hi", styleId: "y2k", paper: "chrome" });
  });

  it("survives a round trip through a link", () => {
    const design = { ...designFor("custom"), frameId: "", paper: "#abcdef", decor: "bows" as const, caption: "a & b" };
    const query = new URLSearchParams(studioHref(design).split("?")[1]);
    expect(designFromQuery(query)).toEqual(design);
  });

  it("ignores unknown values in a link", () => {
    expect(designFromQuery(new URLSearchParams("style=nope"))).toBeNull();
    const design = designFromQuery(new URLSearchParams("style=retro&paper=javascript:1&layout=x&filter=__proto__"));
    expect(design).toEqual({ ...designFor("retro"), frameId: "" });
  });
});
