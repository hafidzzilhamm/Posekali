import { describe, expect, it } from "vitest";
import { placeItem } from "@/features/photobooth/items";
import { designFor, styles } from "@/features/photobooth/styles";
import { MAX_PHOTOS } from "@/features/projects/limits";
import { designSchema, fileIdSchema, photosSchema, saveSchema } from "@/features/projects/schema";
import { hasUnsavedStrip, useStudio } from "@/features/studio/store";

const photo = { id: "photo-0001", w: 100, h: 80, crop: { zoom: 1, x: 0, y: 0, rotation: 0, flip: false }, takenAt: 1 };

describe("saved designs", () => {
  it("accepts every style and frame, with objects", () => {
    const items = [
      placeItem({ kind: "sticker", sticker: "heart", flip: false, size: 340 }, 0),
      placeItem({ kind: "text", text: "hi", lettering: "puffy", color: "#ffffff", outline: true, size: 144 }, 1),
    ];
    for (const style of styles) {
      for (const frame of style.frames) {
        const design = { ...designFor(style.id, frame.id), items };
        expect(designSchema.parse(design)).toEqual(design);
      }
    }
  });
  it.each([
    { paper: "url(https://evil.test)" },
    { decor: "nope" },
    { caption: "x".repeat(500) },
    { border: { width: 5, color: "red" } },
    { items: [{ kind: "sticker", id: "a", sticker: "nope", x: 0, y: 0, size: 100, rotation: 0, flip: false }] },
    { spacing: Number.NaN },
  ])("rejects %j", (patch) => {
    expect(designSchema.safeParse({ ...designFor("korean"), ...patch }).success).toBe(false);
  });
  it("needs a name and between 1 and 24 photos", () => {
    const save = { id: null, name: " Trip ", design: designFor("fun"), photos: [photo], preview: "preview-1" };
    expect(saveSchema.parse(save).name).toBe("Trip");
    expect(saveSchema.safeParse({ ...save, name: "  " }).success).toBe(false);
    expect(photosSchema.safeParse([]).success).toBe(false);
    expect(photosSchema.safeParse(Array(MAX_PHOTOS + 1).fill(photo)).success).toBe(false);
  });
  it("keeps file ids out of other folders", () => {
    expect(fileIdSchema.safeParse(crypto.randomUUID()).success).toBe(true);
    for (const id of ["../../other/photo", "a/b-c-d-e-f", "photo.jpg.exe", "short", ""]) {
      expect(fileIdSchema.safeParse(id).success).toBe(false);
    }
  });
});

describe("unsaved work", () => {
  const link = { id: "1", name: "Trip", dirty: false };
  it("marks a project changed by edits and undo, and lets go of it when starting over", () => {
    const studio = useStudio.getState();
    studio.openProject(link, designFor("korean"), []);
    studio.startHistory();
    studio.setDesign({ caption: "hi" });
    expect(useStudio.getState().project?.dirty).toBe(true);
    studio.setProject(link);
    studio.undo();
    expect(useStudio.getState().project?.dirty).toBe(true);
    studio.clearPhotos();
    expect(useStudio.getState().project).toBeNull();
  });
  it("only guards strips that would be lost", () => {
    const state = (photos: unknown[], project: unknown) => ({ ...useStudio.getState(), photos, project }) as never;
    expect(hasUnsavedStrip(state([], null))).toBe(false);
    expect(hasUnsavedStrip(state([photo], null))).toBe(true);
    expect(hasUnsavedStrip(state([photo], link))).toBe(false);
    expect(hasUnsavedStrip(state([photo], { ...link, dirty: true }))).toBe(true);
  });
});
