import { describe, expect, it } from "vitest";
import { clampItem, placeItem, shiftLayer, type Item } from "@/features/photobooth/items";
import { applyLook, getLook } from "@/features/photobooth/looks";
import { applyFrame, designFor, resetDesign } from "@/features/photobooth/styles";
import { emptyHistory, record, redo, undo, type Snapshot } from "@/features/studio/history";

const sticker = (id: string, x = 0.5): Item => ({
  id, kind: "sticker", sticker: "heart", flip: false, x, y: 0.5, size: 100, rotation: 0,
});
const snap = (items: Item[] = [], patch = {}): Snapshot => ({
  design: { ...designFor("korean"), items, ...patch },
  photos: [],
});

describe("history", () => {
  it("undoes and redoes", () => {
    const a = snap();
    const b = { ...a, design: { ...a.design, look: "mono" as const } };
    const h = record(emptyHistory, a, b, 0);
    const back = undo(h, b)!;
    expect(back.snapshot).toBe(a);
    expect(redo(back.history, a)!.snapshot).toBe(b);
    expect(undo(back.history, a)).toBeNull();
  });

  it("turns one drag into one step, but not two drags", () => {
    const base = snap([sticker("a", 0.1)]);
    const at = (x: number): Snapshot => ({ ...base, design: { ...base.design, items: [sticker("a", x)] } });
    let h = record(emptyHistory, base, at(0.2), 0);
    h = record(h, at(0.2), at(0.3), 100);
    expect(h.past).toHaveLength(1);
    h = record(h, at(0.3), at(0.4), 5000);
    expect(h.past).toHaveLength(2);
  });

  it("keeps adding, removing and discrete choices apart", () => {
    const a = snap();
    const b = { ...a, design: { ...a.design, items: [sticker("a")] } };
    const c = { ...a, design: { ...a.design, items: [sticker("a"), sticker("b")] } };
    let h = record(emptyHistory, a, b, 0);
    h = record(h, b, c, 1);
    h = record(h, c, { ...c, design: { ...c.design, look: "mono" } }, 2);
    expect(h.past).toHaveLength(3);
  });

  it("drops redo steps after a new edit and stops at 50 steps", () => {
    let h = { ...emptyHistory, future: [snap()] };
    for (let i = 0; i < 70; i++) h = record(h, snap(), snap([sticker(`${i}`)]), i);
    expect(h.future).toHaveLength(0);
    expect(h.past).toHaveLength(50);
  });
});

describe("items", () => {
  it("keeps objects on the strip and within size limits", () => {
    const item = clampItem({ ...sticker("a"), x: -3, y: 9, size: 1e6, rotation: 270 });
    expect(item).toMatchObject({ x: 0, y: 1, size: 900, rotation: -90 });
  });

  it("moves layers and ignores moves past the ends", () => {
    const items = [sticker("a"), sticker("b")];
    expect(shiftLayer(items, "a", 1).map((i) => i.id)).toEqual(["b", "a"]);
    expect(shiftLayer(items, "b", 1).map((i) => i.id)).toEqual(["a", "b"]);
  });

  it("does not stack new objects exactly", () => {
    const fresh = { kind: "sticker", sticker: "heart", flip: false, size: 100 } as const;
    expect(placeItem(fresh, 0).x).not.toBe(placeItem(fresh, 1).x);
  });
});

describe("adjustments", () => {
  const pixel = (adjust: object) => {
    const data = new Uint8ClampedArray([120, 100, 80, 255]);
    applyLook(data, getLook("none"), { brightness: 0, contrast: 0, saturation: 0, temperature: 0, ...adjust });
    return [...data];
  };
  it("change pixels in the expected direction", () => {
    expect(pixel({})).toEqual([120, 100, 80, 255]);
    expect(pixel({ brightness: 50 })[1]).toBeGreaterThan(100);
    expect(pixel({ contrast: 50 })[2]).toBeLessThan(80);
    const [r, g, b] = pixel({ saturation: -100 });
    expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThanOrEqual(1);
    const warm = pixel({ temperature: 60 });
    expect(warm[0]).toBeGreaterThan(120);
    expect(warm[2]).toBeLessThan(80);
  });
});

describe("design", () => {
  const edited = {
    ...designFor("retro"),
    layoutId: "grid" as const,
    caption: "hi",
    items: [sticker("a")],
    border: { width: 9, color: "#000000" },
  };
  it("keeps added objects when the frame changes", () => {
    expect(applyFrame(edited, "y2k")).toMatchObject({ caption: "hi", items: edited.items, border: edited.border });
  });
  it("resets edits but keeps the layout and frame", () => {
    expect(resetDesign(edited)).toMatchObject({
      layoutId: "grid", frameId: edited.frameId, caption: "", items: [], border: { width: 0 },
    });
  });
});
