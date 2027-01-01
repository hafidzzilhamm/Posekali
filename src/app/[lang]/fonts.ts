import { Audiowide, DynaPuff, Gaegu, Mona_Sans, Shrikhand, VT323 } from "next/font/google";

const sans = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-sans-face" });

// Strip lettering, loaded on demand by the renderer. No fallback faces: those rely on Arial, and
// where it is missing (Android, Linux) document.fonts.load() rejects before the real font arrives.
const puffy = DynaPuff({
  subsets: ["latin"],
  variable: "--font-puffy",
  preload: false,
  adjustFontFallback: false,
});
const groovy = Shrikhand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-groovy",
  preload: false,
  adjustFontFallback: false,
});
const future = Audiowide({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-future",
  preload: false,
  adjustFontFallback: false,
});
const handwritten = Gaegu({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-handwritten",
  preload: false,
  adjustFontFallback: false,
});
const stamp = VT323({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-stamp",
  preload: false,
  adjustFontFallback: false,
});

export const fontVariables = [sans, puffy, groovy, future, handwritten, stamp]
  .map((font) => font.variable)
  .join(" ");
