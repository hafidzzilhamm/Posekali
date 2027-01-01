import type { Rect } from "./layouts";

export type DecorId =
  | "none" | "hairline" | "corners"
  | "party" | "doodles"
  | "sprockets" | "sunburst"
  | "sparkle" | "orbit"
  | "bows" | "blossom";

type Scene = { w: number; h: number; slots: readonly Rect[]; ink: string };
type Ctx = CanvasRenderingContext2D;

const TAU = Math.PI * 2;

/* Shapes are drawn around the origin, about one unit in radius. */

function star(ctx: Ctx, points: number, inner: number) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : 1;
    const a = (i / (points * 2)) * TAU - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
}

/** Four-point glint with concave sides. */
function glint(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(0, -1);
  for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) ctx.quadraticCurveTo(0, 0, x, y);
  ctx.closePath();
}

function heart(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(0, 0.9);
  ctx.bezierCurveTo(-1.5, -0.1, -0.85, -1.15, 0, -0.45);
  ctx.bezierCurveTo(0.85, -1.15, 1.5, -0.1, 0, 0.9);
  ctx.closePath();
}

function squiggle(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(-1.3, 0);
  for (let i = 0; i < 4; i++) {
    const x = -1.3 + i * 0.65;
    ctx.quadraticCurveTo(x + 0.325, i % 2 ? 0.6 : -0.6, x + 0.65, 0);
  }
}

function flower(ctx: Ctx, petal: string, centre: string) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0.42, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = centre;
  ctx.beginPath();
  ctx.arc(0, 0, 0.27, 0, TAU);
  ctx.fill();
}

function bow(ctx: Ctx, fill: string, line: string) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = line;
  ctx.lineWidth = 0.07;
  ctx.lineJoin = "round";
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0.06 * s, 0.1);
    ctx.quadraticCurveTo(0.5 * s, 0.4, 0.62 * s, 1);
    ctx.lineTo(0.34 * s, 0.86);
    ctx.quadraticCurveTo(0.2 * s, 0.5, 0, 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(0.5 * s, -0.85, 1.25 * s, -0.7, 1.15 * s, 0);
    ctx.bezierCurveTo(1.2 * s, 0.6, 0.5 * s, 0.45, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0.02, 0.22, 0.26, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
}

function at(ctx: Ctx, x: number, y: number, size: number, angle: number, draw: () => void) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  draw();
  ctx.restore();
}

function metal(ctx: Ctx) {
  const g = ctx.createLinearGradient(-0.7, -1, 0.7, 1);
  ["#ffffff", "#9fb0d6", "#f5f9ff", "#7f8dbb", "#eaf1ff"].forEach((c, i) => g.addColorStop(i / 4, c));
  return g;
}

/** The point near a slot corner, nudged `out` pixels away from the photo's centre. */
function corner(r: Rect, right: boolean, bottom: boolean, out = 0) {
  return {
    x: right ? r.x + r.w + out : r.x - out,
    y: bottom ? r.y + r.h + out : r.y - out,
  };
}

/**
 * Places stickers on photo corners, away from the faces. Single columns zigzag; wider
 * layouts use only the outer edge so that neighbours never collide in the gutter.
 */
function eachCorner(
  { slots, w }: Pick<Scene, "slots" | "w">,
  fn: (p: { x: number; y: number }, i: number) => void,
) {
  const singleColumn = slots.every((r) => r.x === slots[0].x);
  slots.forEach((r, i) => {
    if (singleColumn) {
      fn(corner(r, i % 2 === 0, false, -12), i * 2);
      fn(corner(r, i % 2 === 0, true, -12), i * 2 + 1);
    } else {
      fn(corner(r, r.x + r.w / 2 > w / 2, i % 2 === 1, -12), i);
    }
  });
}

type Decor = { id: DecorId; name: string; draw: (ctx: Ctx, scene: Scene) => void };

export const decors: readonly Decor[] = [
  { id: "none", name: "None", draw: () => {} },
  {
    id: "hairline",
    name: "Hairline",
    draw: (ctx, { w, h, ink }) => {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, w - 28, h - 28);
    },
  },
  {
    id: "corners",
    name: "Viewfinder",
    draw: (ctx, { slots, ink }) => {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      for (const r of slots) {
        for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const x = r.x + (sx ? r.w + 9 : -9);
          const y = r.y + (sy ? r.h + 9 : -9);
          ctx.beginPath();
          ctx.moveTo(x + (sx ? -34 : 34), y);
          ctx.lineTo(x, y);
          ctx.lineTo(x, y + (sy ? -34 : 34));
          ctx.stroke();
        }
      }
    },
  },
  {
    id: "party",
    name: "Party",
    draw: (ctx, scene) => {
      const colors = ["#ff4f7b", "#5b4fe0", "#22b8a6", "#ff8a2a"];
      eachCorner(scene, (p, i) => {
        at(ctx, p.x, p.y, i % 3 === 1 ? 46 : 38, ((i % 5) - 2) * 0.16, () => {
          ctx.lineJoin = ctx.lineCap = "round";
          if (i % 4 === 3) {
            squiggle(ctx);
            ctx.lineWidth = 0.62;
            ctx.strokeStyle = "#fff";
            ctx.stroke();
            ctx.lineWidth = 0.34;
            ctx.strokeStyle = colors[i % 4];
            ctx.stroke();
            return;
          }
          if (i % 4 === 1) heart(ctx);
          else star(ctx, 5, 0.52);
          // White die-cut edge, like a real sticker.
          ctx.lineWidth = 0.42;
          ctx.strokeStyle = "#fff";
          ctx.stroke();
          ctx.fillStyle = colors[i % 4];
          ctx.fill();
        });
      });
    },
  },
  {
    id: "doodles",
    name: "Doodles",
    draw: (ctx, scene) => {
      ctx.strokeStyle = scene.ink;
      ctx.lineJoin = ctx.lineCap = "round";
      eachCorner(scene, (p, i) => {
        at(ctx, p.x, p.y, 34, ((i % 5) - 2) * 0.2, () => {
          ctx.lineWidth = 0.17;
          switch (i % 4) {
            case 0:
              // Crown
              ctx.beginPath();
              for (const [x, y] of [[-1, 0.6], [-1.1, -0.5], [-0.45, 0.05], [0, -0.8], [0.45, 0.05], [1.1, -0.5], [1, 0.6]]) ctx.lineTo(x, y);
              ctx.closePath();
              break;
            case 1:
              heart(ctx);
              break;
            case 2:
              squiggle(ctx);
              break;
            default:
              star(ctx, 5, 0.45);
          }
          ctx.stroke();
        });
      });
    },
  },
  {
    id: "sprockets",
    name: "Film holes",
    draw: (ctx, { w, h }) => {
      ctx.fillStyle = "#f3ead9";
      for (let y = 16; y < h; y += 46) {
        for (const x of [7, w - 23]) {
          ctx.beginPath();
          ctx.roundRect(x, y, 16, 24, 4);
          ctx.fill();
        }
      }
    },
  },
  {
    id: "sunburst",
    name: "Sunset",
    draw: (ctx, { w, h, slots }) => {
      const top = Math.max(...slots.map((r) => r.y + r.h)) + 14;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, top, w, h - top);
      ctx.clip();
      ["#f3a23a", "#e4692a", "#b93f22", "#7c2d16"].forEach((c, i) => {
        ctx.fillStyle = c;
        for (const x of [0, w]) {
          ctx.beginPath();
          ctx.arc(x, h, 118 - i * 27, 0, TAU);
          ctx.fill();
        }
      });
      ctx.restore();
    },
  },
  {
    id: "sparkle",
    name: "Sparkle",
    draw: (ctx, scene) => {
      eachCorner(scene, (p, i) => {
        const size = [58, 30, 44, 36][i % 4];
        at(ctx, p.x, p.y, size, 0, () => {
          glint(ctx);
          ctx.fillStyle = metal(ctx);
          ctx.fill();
          ctx.lineWidth = 1.6 / size;
          ctx.strokeStyle = "#5d6ba0";
          ctx.stroke();
        });
        if (i % 2 === 0) {
          at(ctx, p.x + (p.x < 300 ? 52 : -52), p.y + 30, 15, 0, () => {
            glint(ctx);
            ctx.fillStyle = "#fff";
            ctx.fill();
          });
        }
      });
    },
  },
  {
    id: "orbit",
    name: "Orbit",
    draw: (ctx, scene) => {
      eachCorner(scene, (p, i) => {
                at(ctx, p.x, p.y, 34, -0.45, () => {
          const ring = (from: number, to: number) => {
            ctx.beginPath();
            ctx.ellipse(0, 0, 1.75, 0.5, 0, from, to);
            ctx.lineWidth = 0.17;
            ctx.strokeStyle = metal(ctx);
            ctx.stroke();
          };
          ring(Math.PI, TAU);
          const g = ctx.createRadialGradient(-0.35, -0.4, 0.05, 0, 0, 1);
          g.addColorStop(0, "#ffffff");
          g.addColorStop(0.45, i % 4 ? "#9fd8ff" : "#ffa6dd");
          g.addColorStop(1, i % 4 ? "#4a7fe0" : "#a04bd6");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, 1, 0, TAU);
          ctx.fill();
          ring(0, Math.PI);
        });
      });
    },
  },
  {
    id: "bows",
    name: "Ribbons",
    draw: (ctx, { slots, w }) => {
      const singleColumn = slots.every((r) => r.x === slots[0].x);
      slots.forEach((r, i) => {
        const right = singleColumn ? i % 2 === 0 : r.x + r.w / 2 > w / 2;
        const p = corner(r, right, false, -18);
        at(ctx, p.x, p.y, 40, right ? 0.24 : -0.24, () => bow(ctx, "#ff9fb8", "#d9627f"));
      });
    },
  },
  {
    id: "blossom",
    name: "Blossom",
    draw: (ctx, scene) => {
      const petals = ["#ffffff", "#ffc1d3", "#fff0b3"];
      eachCorner(scene, (p, i) => {
        at(ctx, p.x, p.y, i % 2 ? 24 : 32, i * 0.5, () => {
          ctx.shadowColor = "rgba(90, 60, 60, .3)";
          ctx.shadowBlur = 5;
          flower(ctx, petals[i % 3], i % 3 === 2 ? "#f08a5d" : "#ffc94d");
        });
      });
    },
  },
];

export function getDecor(id: DecorId): Decor {
  return decors.find((d) => d.id === id) ?? decors[0];
}
