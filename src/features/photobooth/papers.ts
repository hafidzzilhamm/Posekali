import type { Message } from "@/i18n/translate";

export type PaperId =
  | "white" | "black" | "fog"
  | "confetti" | "gingham" | "dots"
  | "celluloid" | "sunfaded" | "diner"
  | "chrome" | "holo" | "bubblegum"
  | "milk" | "strawberry" | "sky" | "matcha";

export type Paper = {
  id: string;
  name: Message;
  /** Text and line colour that reads on this paper. */
  ink: string;
  kind: "solid" | "gradient" | "gingham" | "dots" | "stripes" | "holo";
  colors: readonly string[];
};

export const papers: readonly (Paper & { id: PaperId })[] = [
  { id: "white", name: "White", ink: "#16181d", kind: "solid", colors: ["#ffffff"] },
  { id: "black", name: "Black", ink: "#ffffff", kind: "solid", colors: ["#0e0f12"] },
  { id: "fog", name: "Fog", ink: "#2a2e38", kind: "solid", colors: ["#dfe3ea"] },
  { id: "confetti", name: "Lemon", ink: "#3b2a8c", kind: "solid", colors: ["#ffd84d"] },
  { id: "gingham", name: "Picnic", ink: "#b3123f", kind: "gingham", colors: ["#fff6f2", "#ff6b8a"] },
  { id: "dots", name: "Polka", ink: "#ffffff", kind: "dots", colors: ["#3f8cff", "#8fc0ff"] },
  { id: "celluloid", name: "Celluloid", ink: "#ffbd6b", kind: "solid", colors: ["#1b1512"] },
  { id: "sunfaded", name: "Sun-faded", ink: "#6b2f17", kind: "gradient", colors: ["#f9e7c4", "#f0c48f"] },
  {
    id: "diner",
    name: "Diner",
    ink: "#fff1d6",
    kind: "stripes",
    colors: ["#7c2d16", "#c9541f", "#ec9a2e", "#f5d28a"],
  },
  {
    id: "chrome",
    name: "Chrome",
    ink: "#2b3252",
    kind: "gradient",
    colors: ["#f8fbff", "#a9b4cb", "#eef3fb", "#8c98b4", "#dfe7f4", "#b6c0d6", "#fbfdff"],
  },
  {
    id: "holo",
    name: "Hologram",
    ink: "#3c2f7c",
    kind: "holo",
    colors: ["#ffc4ec", "#c9c6ff", "#a8e6ff", "#c8ffe9", "#fff3c4", "#ffc4ec"],
  },
  {
    id: "bubblegum",
    name: "Bubblegum",
    ink: "#ffffff",
    kind: "gradient",
    colors: ["#ff5fb7", "#b57bff", "#5cc3ff"],
  },
  { id: "milk", name: "Milk", ink: "#7a5c52", kind: "solid", colors: ["#fffaf3"] },
  { id: "strawberry", name: "Strawberry", ink: "#a8445f", kind: "solid", colors: ["#ffd9e2"] },
  { id: "sky", name: "Sky", ink: "#3c6591", kind: "solid", colors: ["#d3e8fb"] },
  { id: "matcha", name: "Matcha", ink: "#4d6b41", kind: "solid", colors: ["#dcebcf"] },
];

/** Picks dark or light ink by relative luminance (WCAG formula). */
export function inkFor(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.26 ? "#16181d" : "#ffffff";
}

/** A design's paper is either one of the papers above or a custom #rrggbb colour. */
export function resolvePaper(paper: string): Paper {
  if (/^#[0-9a-f]{6}$/i.test(paper)) {
    return { id: paper, name: "Custom color", ink: inkFor(paper), kind: "solid", colors: [paper] };
  }
  return papers.find((p) => p.id === paper) ?? papers[0];
}

export function paintPaper(ctx: CanvasRenderingContext2D, w: number, h: number, paper: Paper) {
  const [base, accent] = paper.colors;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  switch (paper.kind) {
    case "gradient": {
      const g = ctx.createLinearGradient(0, 0, w, h);
      paper.colors.forEach((c, i) => g.addColorStop(i / (paper.colors.length - 1), c));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case "holo": {
      const g = ctx.createConicGradient(0.6, w * 0.35, h * 0.4);
      const stops = [...paper.colors, ...paper.colors];
      stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case "gingham": {
      const s = 40;
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.38;
      for (let x = 0; x < w; x += s * 2) ctx.fillRect(x, 0, s, h);
      for (let y = 0; y < h; y += s * 2) ctx.fillRect(0, y, w, s);
      ctx.globalAlpha = 1;
      break;
    }
    case "dots": {
      const s = 44;
      ctx.fillStyle = accent;
      for (let row = 0; row * s < h + s; row++) {
        for (let x = row % 2 ? s / 2 : 0; x < w + s; x += s) {
          ctx.beginPath();
          ctx.arc(x, row * s, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case "stripes": {
      // A 1970s racing stripe that runs down the left edge and turns along the foot.
      const band = 26;
      const turn = h - 150;
      paper.colors.slice(1).forEach((c, i) => {
        ctx.strokeStyle = c;
        ctx.lineWidth = band;
        const x = 10 + i * band;
        const y = h - 10 - i * band;
        const r = y - turn;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, turn);
        ctx.arcTo(x, y, x + r, y, r);
        ctx.lineTo(w, y);
        ctx.stroke();
      });
      break;
    }
  }
}

/** CSS approximation for swatches. */
export function paperCss(paper: Paper): string {
  if (paper.kind === "gradient" || paper.kind === "holo") {
    return `linear-gradient(135deg, ${paper.colors.join(", ")})`;
  }
  if (paper.kind === "stripes") {
    const step = 100 / paper.colors.length;
    return `linear-gradient(90deg, ${paper.colors.map((c, i) => `${c} ${i * step}% ${(i + 1) * step}%`).join(", ")})`;
  }
  const [base, accent] = paper.colors;
  if (paper.kind === "dots") {
    return `radial-gradient(circle, ${accent} 22%, transparent 24%) 0 0 / 10px 10px, ${base}`;
  }
  if (paper.kind === "gingham") {
    return `repeating-linear-gradient(90deg, ${accent}66 0 6px, transparent 6px 12px), repeating-linear-gradient(0deg, ${accent}66 0 6px, transparent 6px 12px), ${base}`;
  }
  return base;
}
