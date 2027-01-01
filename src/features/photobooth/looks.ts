import { clamp } from "@/lib/utils";

export type LookId = "none" | "mono" | "noir" | "film" | "glow" | "chrome" | "pop";

export type Look = {
  id: LookId;
  name: string;
  saturation: number;
  contrast: number;
  /** Added to r, g, b after contrast. */
  tint: readonly [number, number, number];
  /** Lifts the darkest tones, like faded film. */
  fade: number;
  /** 0–1. Drawn by the renderer at print size, so it looks the same at every resolution. */
  grain: number;
};

export const looks: readonly Look[] = [
  { id: "none", name: "Natural", saturation: 1, contrast: 1, tint: [0, 0, 0], fade: 0, grain: 0 },
  { id: "glow", name: "Soft glow", saturation: 0.94, contrast: 0.92, tint: [14, 9, 12], fade: 10, grain: 0 },
  { id: "film", name: "Warm film", saturation: 0.82, contrast: 1.06, tint: [16, 4, -18], fade: 22, grain: 0.17 },
  { id: "chrome", name: "Cool flash", saturation: 1.1, contrast: 1.14, tint: [-4, 4, 20], fade: 0, grain: 0.05 },
  { id: "pop", name: "Pop", saturation: 1.38, contrast: 1.08, tint: [5, 2, 0], fade: 0, grain: 0 },
  { id: "mono", name: "Mono", saturation: 0, contrast: 1.04, tint: [0, 0, 0], fade: 8, grain: 0.08 },
  { id: "noir", name: "Noir", saturation: 0, contrast: 1.36, tint: [-4, -4, -4], fade: 0, grain: 0.22 },
];

export function getLook(id: LookId): Look {
  return looks.find((l) => l.id === id) ?? looks[0];
}

/** Applies the look to RGBA pixels in place. Pixel maths, because Safari lacks ctx.filter. */
export function applyLook(data: Uint8ClampedArray, look: Look) {
  const { saturation: s, contrast, tint, fade } = look;

  // Contrast, tint and fade depend on one channel at a time, so they fit in lookup tables.
  const tables = tint.map((t) =>
    Uint8ClampedArray.from({ length: 256 }, (_, v) => {
      const c = clamp((v - 128) * contrast + 128 + t, 0, 255);
      return fade + (c * (255 - fade)) / 255;
    }),
  );

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    data[i] = tables[0][clamp(luma + (r - luma) * s, 0, 255) | 0];
    data[i + 1] = tables[1][clamp(luma + (g - luma) * s, 0, 255) | 0];
    data[i + 2] = tables[2][clamp(luma + (b - luma) * s, 0, 255) | 0];
  }
}
