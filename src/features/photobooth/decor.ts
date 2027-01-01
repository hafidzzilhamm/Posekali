import type { Message } from "@/i18n/translate";
import type { Rect } from "./layouts";
import { at, bow, crown, flower, glint, glow, heart, metal, planet, squiggle, star, TAU, type Ctx } from "./shapes";

export type DecorId =
  | "none" | "hairline" | "corners"
  | "party" | "doodles"
  | "sprockets" | "sunburst"
  | "sparkle" | "orbit"
  | "bows" | "blossom";

type Scene = { w: number; h: number; slots: readonly Rect[]; ink: string };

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

type Decor = { id: DecorId; name: Message; draw: (ctx: Ctx, scene: Scene) => void };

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
              crown(ctx);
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
                at(ctx, p.x, p.y, 34, -0.45, () => planet(ctx, i % 4 === 0));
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
          glow(ctx, "rgba(90, 60, 60, .3)", 0.25);
          flower(ctx, petals[i % 3], i % 3 === 2 ? "#f08a5d" : "#ffc94d");
        });
      });
    },
  },
];

export function getDecor(id: DecorId): Decor {
  return decors.find((d) => d.id === id) ?? decors[0];
}
