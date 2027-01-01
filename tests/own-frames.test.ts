import { expect, it } from "vitest";
import { placeItem } from "@/features/photobooth/items";
import { applyOwnFrame, frameFrom, resetToOwnFrame } from "@/features/photobooth/own-frames";
import { applyFrame, designFor, resetDesign, type Design } from "@/features/photobooth/styles";
import { designSchema } from "@/features/projects/schema";

const sticker = (size: number, name = "heart") => placeItem({ kind: "sticker", sticker: name, flip: false, size }, 0);
const made: Design = {
  ...designFor("korean"), paper: "#abcdef", caption: "private", border: { width: 8, color: "#ff0000" }, items: [sticker(400)],
};
const frame = frameFrom(made, "Mine", crypto.randomUUID());

it("carries the look and scales objects to the paper, but not the caption or layout", () => {
  const strip = applyOwnFrame({ ...designFor("retro"), caption: "hi" }, frame);
  expect(strip).toMatchObject({ paper: "#abcdef", border: made.border, caption: "hi", layoutId: "strip", frameId: frame.id });
  expect(strip.items[0].size).toBe(200);
  expect(JSON.stringify(frame)).not.toContain("private");
  expect(designSchema.safeParse(strip).success).toBe(true);
});

it("never stacks a frame's objects, and keeps the person's own", () => {
  const mine = sticker(100, "star");
  const once = applyOwnFrame({ ...designFor("korean"), items: [mine] }, frame);
  const twice = applyOwnFrame(once, frame);
  expect(twice).toEqual(once);
  expect(twice.items).toHaveLength(2);
  expect(applyFrame(twice, "y2k").items).toEqual([mine]);
});

it("resets to the saved look, even after the frame was deleted", () => {
  const edited = { ...applyOwnFrame(designFor("korean"), frame), border: { width: 0, color: "#000000" }, caption: "x" };
  expect(resetToOwnFrame(edited, frame)).toMatchObject({ border: made.border, caption: "", items: [{ size: 400 }] });
  expect(resetDesign(edited)).toMatchObject({ paper: "#abcdef", items: [] });
});
