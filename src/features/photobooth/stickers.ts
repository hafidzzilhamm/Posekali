import type { Message } from "@/i18n/translate";
import { drawHead } from "./sample-photos";
import { bow, crown, flower, glint, glow, heart, metal, planet, star, TAU, type Ctx } from "./shapes";

type Sticker = {
  id: string;
  name: Message;
  group: "Props" | "Cute" | "Shine" | "Fun";
  /** Adds a white edge, like a sticker cut from a sheet. */
  cut: boolean;
  /** Draws within about one unit of the origin. */
  draw: (ctx: Ctx) => void;
};

const INK = "#3a2740";

function blob(ctx: Ctx, color: string, x: number, y: number, rx: number, ry = rx, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, TAU);
  ctx.fill();
}

function poly(ctx: Ctx, color: string, points: readonly (readonly [number, number])[], round = 0.1) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = ctx.strokeStyle = color;
  ctx.lineJoin = "round";
  ctx.lineWidth = round;
  ctx.fill();
  ctx.stroke();
}

function line(ctx: Ctx, color: string, width: number, draw: () => void) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.beginPath();
  draw();
  ctx.stroke();
}

function scaled(ctx: Ctx, size: number, x: number, y: number, draw: () => void) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  draw();
  ctx.restore();
}

function animalEars(ctx: Ctx, outer: string, inner: string, tall: boolean) {
  for (const s of [-1, 1]) {
    if (tall) {
      blob(ctx, outer, s * 0.42, -0.1, 0.27, 0.88, s * 0.2);
      blob(ctx, inner, s * 0.42, -0.06, 0.14, 0.64, s * 0.2);
    } else {
      poly(ctx, outer, [[s * 0.28, 0.42], [s * 0.86, -0.56], [s * 0.96, 0.52]], 0.16);
      poly(ctx, inner, [[s * 0.5, 0.34], [s * 0.8, -0.2], [s * 0.85, 0.4]], 0.06);
    }
  }
}

export const stickers: readonly Sticker[] = [
  {
    id: "crown", name: "Crown", group: "Props", cut: true,
    draw: (ctx) => scaled(ctx, 0.86, 0, 0.08, () => {
      crown(ctx);
      ctx.fillStyle = "#ffce4f";
      ctx.fill();
      for (const [x, c] of [[-0.55, "#ff7fa3"], [0, "#7fc8ff"], [0.55, "#ff7fa3"]] as const) blob(ctx, c, x, 0.36, 0.11);
    }),
  },
  {
    id: "shades", name: "Shades", group: "Props", cut: true,
    draw: (ctx) => {
      ctx.fillStyle = INK;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.roundRect(s * 0.5 - 0.42, -0.3, 0.84, 0.62, [0.12, 0.12, 0.32, 0.32]);
        ctx.fill();
      }
      ctx.fillRect(-0.95, -0.3, 1.9, 0.13);
      for (const x of [-0.72, 0.28]) poly(ctx, "rgba(255,255,255,.45)", [[x, -0.1], [x + 0.2, -0.1], [x + 0.04, 0.16]], 0.02);
    },
  },
  {
    id: "heart-shades", name: "Heart shades", group: "Props", cut: true,
    draw: (ctx) => {
      line(ctx, "#d92d5e", 0.12, () => {
        ctx.moveTo(-0.2, -0.1);
        ctx.lineTo(0.2, -0.1);
      });
      for (const s of [-1, 1]) {
        scaled(ctx, 0.42, s * 0.5, 0, () => {
          heart(ctx);
          ctx.fillStyle = "#ff5f8d";
          ctx.fill();
          ctx.lineWidth = 0.2;
          ctx.strokeStyle = "#d92d5e";
          ctx.stroke();
          blob(ctx, "rgba(255,255,255,.6)", -0.42, -0.34, 0.2, 0.12, -0.6);
        });
      }
    },
  },
  {
    id: "party-hat", name: "Party hat", group: "Props", cut: true,
    draw: (ctx) => {
      poly(ctx, "#8a7bea", [[-0.58, 0.82], [0.58, 0.82], [0, -0.6]], 0.14);
      for (const [x, y] of [[-0.26, 0.56], [0.24, 0.38], [-0.04, 0.02], [0.34, 0.74]] as const) blob(ctx, "#ffe27a", x, y, 0.09);
      blob(ctx, "#ffb3cb", 0, -0.7, 0.24);
    },
  },
  { id: "cat-ears", name: "Cat ears", group: "Props", cut: true, draw: (ctx) => animalEars(ctx, INK, "#ffb3c6", false) },
  { id: "bunny-ears", name: "Bunny ears", group: "Props", cut: true, draw: (ctx) => animalEars(ctx, "#fff4f6", "#ffb3c6", true) },
  {
    id: "mustache", name: "Mustache", group: "Props", cut: true,
    draw: (ctx) => {
      ctx.fillStyle = INK;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, -0.08);
        ctx.bezierCurveTo(s * 0.2, -0.42, s * 0.56, -0.26, s * 0.64, -0.02);
        ctx.bezierCurveTo(s * 0.72, 0.14, s * 0.9, 0.06, s * 0.96, -0.14);
        ctx.bezierCurveTo(s * 1.04, 0.3, s * 0.34, 0.52, 0, 0.14);
        ctx.fill();
      }
    },
  },
  { id: "bow", name: "Ribbon", group: "Props", cut: true, draw: (ctx) => scaled(ctx, 0.82, 0, -0.08, () => bow(ctx, "#ff9fb8", "#d9627f")) },
  {
    id: "heart", name: "Heart", group: "Cute", cut: true,
    draw: (ctx) => scaled(ctx, 0.9, 0, 0, () => {
      heart(ctx);
      ctx.fillStyle = "#ff4f7b";
      ctx.fill();
      blob(ctx, "rgba(255,255,255,.65)", -0.46, -0.36, 0.2, 0.12, -0.6);
    }),
  },
  {
    id: "star", name: "Star", group: "Cute", cut: true,
    draw: (ctx) => {
      star(ctx, 5, 0.52);
      ctx.lineJoin = "round";
      ctx.lineWidth = 0.14;
      ctx.fillStyle = ctx.strokeStyle = "#ffce3d";
      ctx.fill();
      ctx.stroke();
    },
  },
  { id: "daisy", name: "Daisy", group: "Cute", cut: true, draw: (ctx) => flower(ctx, "#ffc1d3", "#ffc94d") },
  {
    id: "cherry", name: "Cherries", group: "Cute", cut: true,
    draw: (ctx) => {
      line(ctx, "#4d8a4a", 0.09, () => {
        ctx.moveTo(-0.42, 0.3);
        ctx.quadraticCurveTo(-0.3, -0.4, 0.2, -0.8);
        ctx.quadraticCurveTo(0.3, -0.3, 0.44, 0.24);
      });
      blob(ctx, "#6bb35f", 0.5, -0.72, 0.34, 0.16, -0.3);
      for (const [x, y] of [[-0.44, 0.5], [0.46, 0.44]] as const) {
        blob(ctx, "#e5304f", x, y, 0.38);
        blob(ctx, "rgba(255,255,255,.7)", x - 0.13, y - 0.14, 0.1, 0.07, -0.6);
      }
    },
  },
  {
    id: "strawberry", name: "Strawberry", group: "Cute", cut: true,
    draw: (ctx) => {
      ctx.fillStyle = "#ff5470";
      ctx.beginPath();
      ctx.moveTo(0, 0.95);
      ctx.bezierCurveTo(-1, 0.45, -1, -0.5, -0.4, -0.5);
      ctx.quadraticCurveTo(0, -0.62, 0.4, -0.5);
      ctx.bezierCurveTo(1, -0.5, 1, 0.45, 0, 0.95);
      ctx.fill();
      for (const [x, y] of [[-0.4, -0.1], [0.05, -0.16], [0.44, -0.06], [-0.2, 0.24], [0.24, 0.28], [0, 0.6]] as const) blob(ctx, "#ffe08a", x, y, 0.045, 0.075);
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) blob(ctx, "#5aa552", a * 0.55, -0.58 + Math.abs(a) * 0.1, 0.13, 0.28, -a);
    },
  },
  {
    id: "cloud", name: "Cloud", group: "Cute", cut: true,
    draw: (ctx) => {
      for (const [x, y, r] of [[-0.52, 0.16, 0.38], [0, -0.12, 0.52], [0.52, 0.12, 0.4], [0, 0.24, 0.34]] as const) blob(ctx, "#bfe0fb", x, y, r);
      for (const s of [-1, 1]) blob(ctx, INK, s * 0.2, 0.06, 0.05, 0.07);
      line(ctx, INK, 0.05, () => ctx.arc(0, 0.12, 0.09, 0.2, Math.PI - 0.2));
    },
  },
  { id: "cat", name: "Cat", group: "Cute", cut: true, draw: (ctx) => scaled(ctx, 1 / 222, 0, 0.1, () => drawHead(ctx, { kind: "cat", eyes: "happy", mouth: "smile" })) },
  { id: "dog", name: "Dog", group: "Cute", cut: true, draw: (ctx) => scaled(ctx, 1 / 236, 0, 0, () => drawHead(ctx, { kind: "dog", eyes: "open", mouth: "tongue" })) },
  {
    id: "sparkle", name: "Sparkle", group: "Shine", cut: false,
    draw: (ctx) => {
      glint(ctx);
      ctx.fillStyle = metal(ctx);
      ctx.fill();
      ctx.lineWidth = 0.03;
      ctx.strokeStyle = "#5d6ba0";
      ctx.stroke();
    },
  },
  {
    id: "twinkles", name: "Twinkles", group: "Shine", cut: false,
    draw: (ctx) => {
      for (const [x, y, size] of [[-0.25, 0.15, 0.72], [0.58, -0.48, 0.4], [0.52, 0.62, 0.28]] as const) {
        scaled(ctx, size, x, y, () => {
          glint(ctx);
          glow(ctx, "#ffb8ec", 0.16);
          ctx.fillStyle = "#fff";
          ctx.fill();
        });
      }
    },
  },
  { id: "planet", name: "Planet", group: "Shine", cut: false, draw: (ctx) => scaled(ctx, 0.56, 0, 0, () => { ctx.rotate(-0.4); planet(ctx, true); }) },
  {
    id: "chrome-heart", name: "Chrome heart", group: "Shine", cut: false,
    draw: (ctx) => scaled(ctx, 0.9, 0, 0, () => {
      heart(ctx);
      ctx.fillStyle = metal(ctx);
      ctx.fill();
      ctx.lineWidth = 0.06;
      ctx.strokeStyle = "#6a78a8";
      ctx.stroke();
      blob(ctx, "rgba(255,255,255,.9)", -0.46, -0.38, 0.2, 0.11, -0.6);
    }),
  },
  {
    id: "disc", name: "Disc", group: "Shine", cut: false,
    draw: (ctx) => {
      const g = ctx.createConicGradient(0.4, 0, 0);
      ["#e9f0ff", "#ffc4ec", "#c9c6ff", "#a8e6ff", "#f7fbff", "#fff3c4", "#ffc4ec", "#a8e6ff", "#e9f0ff"].forEach((c, i) => g.addColorStop(i / 8, c));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 0.96, 0, TAU);
      ctx.arc(0, 0, 0.14, 0, TAU, true);
      ctx.fill();
      line(ctx, "rgba(90,105,160,.5)", 0.025, () => ctx.arc(0, 0, 0.95, 0, TAU));
      line(ctx, "rgba(255,255,255,.85)", 0.14, () => ctx.arc(0, 0, 0.26, 0, TAU));
    },
  },
  {
    id: "smiley", name: "Smiley", group: "Fun", cut: true,
    draw: (ctx) => {
      blob(ctx, "#ffd84d", 0, 0, 0.9);
      for (const s of [-1, 1]) blob(ctx, INK, s * 0.28, -0.2, 0.1, 0.17);
      line(ctx, INK, 0.1, () => ctx.arc(0, 0.06, 0.48, 0.25, Math.PI - 0.25));
    },
  },
  {
    id: "bolt", name: "Lightning", group: "Fun", cut: true,
    draw: (ctx) => poly(ctx, "#ffb62e", [[0.2, -0.92], [-0.52, 0.14], [-0.06, 0.14], [-0.22, 0.92], [0.54, -0.2], [0.06, -0.2]], 0.1),
  },
  {
    id: "rainbow", name: "Rainbow", group: "Fun", cut: true,
    draw: (ctx) => {
      ["#ff6b7d", "#ffb14a", "#ffe07a", "#7fd3a0", "#7fb8ff"].forEach((c, i) =>
        line(ctx, c, 0.145, () => ctx.arc(0, 0.42, 0.88 - i * 0.14, Math.PI, TAU)),
      );
    },
  },
  {
    id: "bubble", name: "Speech bubble", group: "Fun", cut: false,
    draw: (ctx) => {
      ctx.beginPath();
      ctx.ellipse(0, -0.12, 0.94, 0.62, 0, Math.PI * 0.74, Math.PI * 2.64);
      ctx.lineTo(-0.56, 0.86);
      ctx.closePath();
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.lineJoin = "round";
      ctx.lineWidth = 0.06;
      ctx.strokeStyle = INK;
      ctx.stroke();
    },
  },
  {
    id: "camera", name: "Camera", group: "Fun", cut: true,
    draw: (ctx) => {
      ctx.fillStyle = "#8f9df0";
      ctx.beginPath();
      ctx.roundRect(-0.92, -0.44, 1.84, 1.16, 0.22);
      ctx.roundRect(-0.38, -0.68, 0.76, 0.4, 0.12);
      ctx.fill();
      blob(ctx, "#fff", 0, 0.14, 0.44);
      blob(ctx, "#2b2c6b", 0, 0.14, 0.33);
      blob(ctx, "#8fa4ff", -0.1, 0.04, 0.11);
      blob(ctx, "#ffb3cb", 0.66, -0.2, 0.1);
    },
  },
  {
    id: "scribble-heart", name: "Doodle heart", group: "Fun", cut: false,
    draw: (ctx) => scaled(ctx, 0.84, 0, 0, () => {
      heart(ctx);
      ctx.lineJoin = "round";
      ctx.lineWidth = 0.34;
      ctx.strokeStyle = "#fff";
      ctx.stroke();
      ctx.lineWidth = 0.15;
      ctx.strokeStyle = "#ff4f7b";
      ctx.stroke();
    }),
  },
];

export const stickerGroups = ["Props", "Cute", "Shine", "Fun"] as const;

/** Space around the artwork for the white edge and glow, as a share of the sticker's radius. */
const PAD = 1.22;

const cache = new Map<string, HTMLCanvasElement>();

function bitmap(sticker: Sticker, pixels: number): HTMLCanvasElement {
  // Rounded up, so that resizing reuses bitmaps instead of drawing one per frame.
  const size = Math.min(2048, Math.ceil(pixels / 64) * 64);
  const key = `${sticker.id}:${size}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const art = document.createElement("canvas");
  art.width = art.height = size;
  const ctx = art.getContext("2d");
  if (!ctx) return art;
  const unit = size / 2 / PAD;
  ctx.translate(size / 2, size / 2);
  ctx.scale(unit, unit);
  sticker.draw(ctx);

  let result = art;
  if (sticker.cut) {
    const edge = document.createElement("canvas");
    edge.width = edge.height = size;
    const ectx = edge.getContext("2d");
    if (ectx) {
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU;
        ectx.drawImage(art, Math.cos(a) * unit * 0.085, Math.sin(a) * unit * 0.085);
      }
      ectx.globalCompositeOperation = "source-in";
      ectx.fillStyle = "#fff";
      ectx.fillRect(0, 0, size, size);
      ectx.globalCompositeOperation = "source-over";
      ectx.drawImage(art, 0, 0);
      result = edge;
    }
  }
  if (cache.size > 80) cache.delete(cache.keys().next().value!);
  cache.set(key, result);
  return result;
}

/** Draws a sticker centred on the origin. `size` is its width in the context's own units. */
export function drawSticker(ctx: Ctx, id: string, size: number) {
  const sticker = stickers.find((s) => s.id === id);
  if (!sticker) return;
  const { a, b } = ctx.getTransform();
  const box = size * PAD;
  ctx.drawImage(bitmap(sticker, box * Math.hypot(a, b)), -box / 2, -box / 2, box, box);
}
