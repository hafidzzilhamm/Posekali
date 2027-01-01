import { defaultCrop } from "./crop";
import type { RenderPhoto } from "./render";

/**
 * Example "photos" for previews before someone has taken their own: two friends, a cat and
 * a dog, posing in a booth. Drawn in code, so there are no stock photos of real people.
 */
type Ctx = CanvasRenderingContext2D;
type Eyes = "open" | "happy" | "wink" | "wide" | "shades";
type Mouth = "smile" | "open" | "tongue" | "kiss";
type Actor = { kind: "cat" | "dog"; x: number; y: number; tilt: number; size: number; eyes: Eyes; mouth: Mouth; hat?: "party" | "bow" | "crown"; paw?: "peace" | "cheek" | "up" };

const SIZE = 900;
const TAU = Math.PI * 2;
const coats = {
  cat: { fur: "#f2a65a", light: "#ffe7cb", dark: "#c9752d", shirt: "#4f5bd5" },
  dog: { fur: "#fff4e6", light: "#ffffff", dark: "#8a5a3c", shirt: "#ef6f8e" },
};
const LINE = "#3a2740";

const ellipse = (ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string, rot = 0) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  ctx.fill();
};

function path(ctx: Ctx, points: [number, number][], fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = fill;
  ctx.lineWidth = 22;
  ctx.lineJoin = "round";
  ctx.stroke();
}

function drawEyes(ctx: Ctx, eyes: Eyes) {
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  if (eyes === "shades") {
    ctx.fillStyle = LINE;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.roundRect(s * 62 - 48, -42, 96, 66, [16, 16, 34, 34]);
      ctx.fill();
    }
    ctx.fillRect(-30, -36, 60, 12);
    ctx.fillStyle = "rgba(255,255,255,.35)";
    for (const x of [-92, 32]) {
      ctx.beginPath();
      ctx.moveTo(x, -30);
      ctx.lineTo(x + 26, -30);
      ctx.lineTo(x + 6, 6);
      ctx.fill();
    }
    return;
  }
  for (const s of [-1, 1]) {
    if (eyes === "happy" || (eyes === "wink" && s === 1)) {
      ctx.beginPath();
      ctx.arc(s * 62, 4, 24, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else {
      const r = eyes === "wide" ? 27 : 20;
      ellipse(ctx, s * 62, -8, r, r * 1.14, LINE);
      ellipse(ctx, s * 62 + 7, -16, r * 0.34, r * 0.34, "#fff");
    }
  }
}

function drawMouth(ctx: Ctx, mouth: Mouth) {
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  if (mouth === "kiss") {
    ellipse(ctx, 0, 62, 13, 16, "#d8496b");
    return;
  }
  if (mouth === "open" || mouth === "tongue") {
    ctx.fillStyle = "#8c2f4b";
    ctx.beginPath();
    ctx.moveTo(-36, 50);
    ctx.quadraticCurveTo(0, 64, 36, 50);
    ctx.quadraticCurveTo(32, 104, 0, 106);
    ctx.quadraticCurveTo(-32, 104, -36, 50);
    ctx.fill();
    ellipse(ctx, 0, mouth === "tongue" ? 100 : 92, 20, mouth === "tongue" ? 30 : 13, "#ff8ca6");
    return;
  }
  ctx.beginPath();
  ctx.arc(-18, 48, 18, 0.1, Math.PI * 0.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(18, 48, 18, Math.PI * 0.05, Math.PI * 0.9);
  ctx.stroke();
}

function drawHat(ctx: Ctx, hat: Actor["hat"]) {
  if (hat === "party") {
    path(ctx, [[-52, -152], [52, -152], [4, -286]], "#8a7bea");
    for (const [x, y] of [[-22, -172], [24, -186], [0, -226]]) ellipse(ctx, x, y, 10, 10, "#ffe27a");
    ellipse(ctx, 4, -300, 23, 23, "#ffb3cb");
  } else if (hat === "crown") {
    path(ctx, [[-64, -148], [-78, -226], [-36, -188], [0, -246], [36, -188], [78, -226], [64, -148]], "#ffce4f");
  } else if (hat === "bow") {
    for (const s of [-1, 1]) path(ctx, [[74, -150], [74 + s * 56, -186], [74 + s * 56, -114]], "#ff7fa3");
    ellipse(ctx, 74, -150, 20, 22, "#e65a83");
  }
}

function drawPaw(ctx: Ctx, paw: Actor["paw"], coat: (typeof coats)["cat"], side: number) {
  if (!paw) return;
  const [x, y] = paw === "cheek" ? [side * 140, 84] : paw === "up" ? [side * 200, -60] : [side * 186, 70];
  ctx.strokeStyle = coat.fur;
  ctx.lineCap = "round";
  ctx.lineWidth = 62;
  ctx.beginPath();
  ctx.moveTo(side * 170, 330);
  ctx.quadraticCurveTo(side * 236, 200, x, y);
  ctx.stroke();
  if (paw === "peace") {
    ctx.lineWidth = 32;
    for (const dx of [-26, 30]) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx, y - 76);
      ctx.stroke();
    }
  }
  ellipse(ctx, x, y, 42, 40, coat.fur);
  ellipse(ctx, x, y + 8, 18, 15, "#ffb0b8");
}

/** The head alone, centred on the origin and about 200 units in radius. */
export function drawHead(ctx: Ctx, actor: Pick<Actor, "kind" | "eyes" | "mouth" | "hat">) {
  const coat = coats[actor.kind];
  if (actor.kind === "cat") {
    for (const s of [-1, 1]) {
      path(ctx, [[s * 52, -128], [s * 142, -214], [s * 156, -62]], coat.fur);
      path(ctx, [[s * 84, -126], [s * 128, -170], [s * 134, -92]], "#ffb9a8");
    }
  }
  ellipse(ctx, 0, 0, 184, 168, coat.fur);
  if (actor.kind === "cat") {
    ctx.strokeStyle = coat.dark;
    ctx.lineWidth = 15;
    ctx.lineCap = "round";
    for (const dx of [-34, 0, 34]) {
      ctx.beginPath();
      ctx.moveTo(dx, -152);
      ctx.lineTo(dx * 0.82, dx ? -116 : -102);
      ctx.stroke();
    }
  } else {
    ellipse(ctx, 70, -24, 76, 82, coat.dark, 0.2);
    for (const s of [-1, 1]) ellipse(ctx, s * 176, -14, 50, 116, coat.dark, s * -0.24);
  }
  ellipse(ctx, 0, 54, 88, 64, coat.light);
  if (actor.eyes === "open" || actor.eyes === "wide") {
    // A pale ring keeps the dog's eye readable on its brown patch.
    if (actor.kind === "dog") ellipse(ctx, 62, -8, 33, 36, coat.light);
  }
  for (const s of [-1, 1]) ellipse(ctx, s * 116, 48, 32, 21, "rgba(255,110,130,.42)");
  if (actor.kind === "dog" && (actor.eyes === "happy" || actor.eyes === "wink")) {
    ellipse(ctx, 62, -4, 38, 30, coat.light);
  }
  drawEyes(ctx, actor.eyes);
  drawMouth(ctx, actor.mouth);
  ellipse(ctx, 0, 28, actor.kind === "dog" ? 25 : 16, actor.kind === "dog" ? 18 : 12, actor.kind === "dog" ? LINE : "#e5657f");
  drawHat(ctx, actor.hat);
}

function drawActor(ctx: Ctx, actor: Actor, side: number) {
  const coat = coats[actor.kind];
  ctx.save();
  ctx.translate(actor.x, actor.y);
  ctx.scale(actor.size, actor.size);

  // Shoulders
  ctx.fillStyle = coat.shirt;
  ctx.beginPath();
  ctx.roundRect(-190, 170, 380, 620, 130);
  ctx.fill();
  ellipse(ctx, 0, 190, 84, 44, coat.light);

  ctx.save();
  ctx.rotate(actor.tilt);
  drawHead(ctx, actor);
  ctx.restore();

  drawPaw(ctx, actor.paw, coat, side);
  ctx.restore();
}

const cat = (a: Partial<Actor>): Actor => ({ kind: "cat", x: 300, y: 430, tilt: -0.08, size: 1, eyes: "open", mouth: "smile", ...a });
const dog = (a: Partial<Actor>): Actor => ({ kind: "dog", x: 610, y: 450, tilt: 0.08, size: 1, eyes: "open", mouth: "smile", ...a });

const scenes: { curtain: [string, string]; actors: Actor[] }[] = [
  { curtain: ["#b9b2f0", "#a79fe6"], actors: [dog({ mouth: "open", eyes: "happy" }), cat({ paw: "peace" })] },
  { curtain: ["#a9d3f5", "#94c4ec"], actors: [cat({ eyes: "shades", hat: "crown" }), dog({ eyes: "shades", mouth: "tongue", y: 470 })] },
  { curtain: ["#f8bcd2", "#f0a8c3"], actors: [cat({ x: 325, tilt: 0.2, eyes: "happy" }), dog({ x: 590, tilt: -0.16, eyes: "happy", hat: "bow" })] },
  { curtain: ["#c6e6c9", "#b0d9b6"], actors: [dog({ x: 640, y: 490, eyes: "wide", mouth: "open", hat: "party" }), cat({ x: 285, mouth: "tongue", eyes: "wink", paw: "up" })] },
  { curtain: ["#ffdc9c", "#f8cd83"], actors: [cat({ x: 450, y: 440, size: 1.25, tilt: 0.06, eyes: "wink", hat: "bow", paw: "cheek" })] },
  { curtain: ["#b9b2f0", "#a79fe6"], actors: [dog({ x: 450, y: 430, size: 1.25, tilt: -0.07, eyes: "happy", mouth: "tongue", hat: "party" })] },
  { curtain: ["#f8bcd2", "#f0a8c3"], actors: [dog({ x: 615, mouth: "kiss", eyes: "happy", tilt: -0.14 }), cat({ x: 290, eyes: "wide", mouth: "smile", tilt: -0.04, hat: "party" })] },
  { curtain: ["#a9d3f5", "#94c4ec"], actors: [cat({ mouth: "open", eyes: "happy", hat: "bow" }), dog({ mouth: "open", eyes: "wink", paw: "peace" })] },
];

let cache: RenderPhoto[] | undefined;

export function getSamplePhotos(): RenderPhoto[] {
  cache ??= scenes.map(({ curtain, actors }) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const pleat = SIZE / 9;
      for (let i = 0; i < 9; i++) {
        const g = ctx.createLinearGradient(i * pleat, 0, (i + 1) * pleat, 0);
        g.addColorStop(0, curtain[1]);
        g.addColorStop(0.45, curtain[0]);
        g.addColorStop(1, curtain[1]);
        ctx.fillStyle = g;
        ctx.fillRect(i * pleat, 0, pleat + 1, SIZE);
      }
      actors.forEach((actor) => drawActor(ctx, actor, actor.x < 450 ? -1 : 1));
      // The booth's flash: bright in the middle, falling off at the edges.
      const light = ctx.createRadialGradient(450, 400, 180, 450, 450, 720);
      light.addColorStop(0, "rgba(255,255,255,.14)");
      light.addColorStop(1, "rgba(50,25,70,.24)");
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, SIZE, SIZE);
    }
    return { image: canvas, w: SIZE, h: SIZE, crop: defaultCrop };
  });
  return cache;
}
