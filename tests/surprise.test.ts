import { expect, it } from "vitest";
import { poses, shufflePoses } from "@/features/camera/poses";
import { designFor } from "@/features/photobooth/styles";
import { surprise } from "@/features/photobooth/surprise";
import { designSchema } from "@/features/projects/schema";

it("random mixes are valid designs with new paper", () => {
  const design = designFor("korean");
  for (const r of [0, 0.25, 0.5, 0.75, 0.999]) {
    const mixed = surprise(design, () => r);
    expect(mixed.paper).not.toBe(design.paper);
    expect(designSchema.safeParse({ ...design, ...mixed }).success).toBe(true);
  }
});

it("a shuffled session has every pose once", () => {
  expect([...shufflePoses()].sort()).toEqual([...poses].sort());
});
