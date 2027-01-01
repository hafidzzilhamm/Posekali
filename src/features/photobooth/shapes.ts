/** Shapes shared by the frame decorations and the sticker library. */
export type Ctx = CanvasRenderingContext2D;

export const TAU = Math.PI * 2;

/* Shapes are drawn around the origin, about one unit in radius. */

/** Canvas ignores transforms for shadowBlur, which would make previews and exports differ. */
export function glow(ctx: Ctx, color: string, blur: number) {
  const { a, b } = ctx.getTransform();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur * Math.hypot(a, b);
}

export function star(ctx: Ctx, points: number, inner: number) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : 1;
    const a = (i / (points * 2)) * TAU - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
}

/** Four-point glint with concave sides. */
export function glint(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(0, -1);
  for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) ctx.quadraticCurveTo(0, 0, x, y);
  ctx.closePath();
}

export function heart(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(0, 0.9);
  ctx.bezierCurveTo(-1.5, -0.1, -0.85, -1.15, 0, -0.45);
  ctx.bezierCurveTo(0.85, -1.15, 1.5, -0.1, 0, 0.9);
  ctx.closePath();
}

export function squiggle(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(-1.3, 0);
  for (let i = 0; i < 4; i++) {
    const x = -1.3 + i * 0.65;
    ctx.quadraticCurveTo(x + 0.325, i % 2 ? 0.6 : -0.6, x + 0.65, 0);
  }
}

export function flower(ctx: Ctx, petal: string, centre: string) {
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

export function bow(ctx: Ctx, fill: string, line: string) {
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

export function at(ctx: Ctx, x: number, y: number, size: number, angle: number, draw: () => void) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  draw();
  ctx.restore();
}

export function metal(ctx: Ctx) {
  const g = ctx.createLinearGradient(-0.7, -1, 0.7, 1);
  ["#ffffff", "#9fb0d6", "#f5f9ff", "#7f8dbb", "#eaf1ff"].forEach((c, i) => g.addColorStop(i / 4, c));
  return g;
}

export function crown(ctx: Ctx) {
  ctx.beginPath();
  for (const [x, y] of [[-1, 0.6], [-1.1, -0.5], [-0.45, 0.05], [0, -0.8], [0.45, 0.05], [1.1, -0.5], [1, 0.6]]) ctx.lineTo(x, y);
  ctx.closePath();
}

/** A glossy ball inside a chrome ring. */
export function planet(ctx: Ctx, pink: boolean) {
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
  g.addColorStop(0.45, pink ? "#ffa6dd" : "#9fd8ff");
  g.addColorStop(1, pink ? "#a04bd6" : "#4a7fe0");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, TAU);
  ctx.fill();
  ring(0, Math.PI);
}
