import { clamp } from "@/lib/utils";
import type { Message } from "@/i18n/translate";

export type LookId = "none" | "mono" | "noir" | "film" | "glow" | "chrome" | "pop";

export type Look = {
  id: LookId;
  name: Message;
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

/** Manual corrections on top of the filter, each from -100 to 100. */
export type Adjust = { brightness: number; contrast: number; saturation: number; temperature: number };

export const noAdjust: Adjust = { brightness: 0, contrast: 0, saturation: 0, temperature: 0 };

export const adjustments: readonly { key: keyof Adjust; name: Message }[] = [
  { key: "brightness", name: "Brightness" },
  { key: "contrast", name: "Contrast" },
  { key: "saturation", name: "Saturation" },
  { key: "temperature", name: "Temperature" },
];

export function isUntouched(look: Look, adjust: Adjust) {
  return look.id === "none" && adjustments.every(({ key }) => adjust[key] === 0);
}

/** Applies corrections, then the look, to RGBA pixels in place. Safari lacks ctx.filter. */
export function applyLook(data: Uint8ClampedArray, look: Look, adjust: Adjust = noAdjust) {
  if (isUntouched(look, adjust)) return;
  const saturation = look.saturation * (1 + adjust.saturation / 100);
  const gain = 1 + adjust.brightness / 150;
  const punch = 1 + adjust.contrast / 130;
  const warmth = adjust.temperature * 0.38;
  const shift = [warmth, warmth * 0.12, -warmth];

  // Everything except saturation depends on one channel at a time, so it fits in lookup tables.
  const tables = look.tint.map((tint, channel) =>
    Uint8ClampedArray.from({ length: 256 }, (_, v) => {
      const corrected = clamp((v * gain - 128) * punch + 128 + shift[channel], 0, 255);
      const c = clamp((corrected - 128) * look.contrast + 128 + tint, 0, 255);
      return look.fade + (c * (255 - look.fade)) / 255;
    }),
  );

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    data[i] = tables[0][clamp(luma + (r - luma) * saturation, 0, 255) | 0];
    data[i + 1] = tables[1][clamp(luma + (g - luma) * saturation, 0, 255) | 0];
    data[i + 2] = tables[2][clamp(luma + (b - luma) * saturation, 0, 255) | 0];
  }
}
