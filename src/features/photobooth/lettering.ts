import type { Message } from "@/i18n/translate";

export type LetteringId = "clean" | "puffy" | "groovy" | "future" | "handwritten";

type Lettering = {
  id: LetteringId;
  name: Message;
  /** CSS variable set by next/font in app/fonts.ts. */
  cssVar: string;
  weight: number;
  /** Caption size in print pixels. */
  size: number;
};

export const letterings: readonly Lettering[] = [
  { id: "clean", name: "Clean", cssVar: "--font-sans-face", weight: 600, size: 44 },
  { id: "puffy", name: "Puffy", cssVar: "--font-puffy", weight: 600, size: 58 },
  { id: "groovy", name: "Groovy", cssVar: "--font-groovy", weight: 400, size: 62 },
  { id: "future", name: "Future", cssVar: "--font-future", weight: 400, size: 44 },
  { id: "handwritten", name: "Handwritten", cssVar: "--font-handwritten", weight: 700, size: 64 },
];

const STAMP_VAR = "--font-stamp";

export function getLettering(id: LetteringId): Lettering {
  return letterings.find((l) => l.id === id) ?? letterings[0];
}

function family(cssVar: string) {
  // Only the real face, not its metric-matched fallback. See app/fonts.ts.
  return getComputedStyle(document.documentElement).getPropertyValue(cssVar).split(",")[0].trim() || "sans-serif";
}

export type Families = Record<LetteringId | "stamp", string>;

/**
 * Canvas ignores fonts that have not finished loading, so wait for them before drawing.
 * Fonts are split by script; passing the real text makes sure the files it needs are included.
 */
export async function loadFonts(used: readonly { lettering: LetteringId; text: string }[]): Promise<Families> {
  const families = { stamp: family(STAMP_VAR) } as Families;
  for (const l of letterings) families[l.id] = family(l.cssVar);
  await Promise.allSettled([
    document.fonts.load(`400 40px ${families.stamp}`, "'0123456789"),
    ...used.map(({ lettering, text }) =>
      document.fonts.load(`${getLettering(lettering).weight} 40px ${families[lettering]}`, `0123456789.${text}`),
    ),
  ]);
  return families;
}
