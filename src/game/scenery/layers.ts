import { GAME_H, GAME_W } from "../config";

// Ferramentas compartilhadas para cenários em camadas (céu, fundo, meio, chão).
export type Scenery = {
  id: string;
  name: string;
  draw(ctx: CanvasRenderingContext2D, t: number): void;
};
type Ctx = CanvasRenderingContext2D;

export function rng(seed: number) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}
export function rect(ctx: Ctx, x: number, y: number, w: number, h: number, col: string) {
  ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
/** Céu em faixas com transição pontilhada (degradê 16-bit). */
export function sky(ctx: Ctx, colors: string[], bottom = GAME_H) {
  const band = bottom / colors.length;
  colors.forEach((c, i) => rect(ctx, 0, Math.floor(i * band), GAME_W, Math.ceil(band) + 1, c));
  colors.forEach((c, i) => {
    if (i === 0) return;
    const y0 = Math.floor(i * band);
    ctx.fillStyle = c;
    for (let y = y0 - 4; y < y0; y++) {
      const step = y0 - y <= 2 ? 2 : 4;
      for (let x = (y % 2) * (step / 2); x < GAME_W; x += step) ctx.fillRect(x, y, 1, 1);
    }
  });
}
export function stars(ctx: Ctx, seed: number, count: number, maxY: number, bright: string, dim: string, t: number) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = Math.floor(r() * GAME_W), y = Math.floor(r() * maxY), p = r() * 6.28;
    const on = Math.sin(t * 1.6 + p) > -0.2;
    rect(ctx, x, y, 1, 1, on ? bright : dim);
    if (i % 9 === 0 && on) { rect(ctx, x - 1, y, 3, 1, dim); rect(ctx, x, y - 1, 1, 3, dim); rect(ctx, x, y, 1, 1, bright); }
  }
}
/** Luz suave: discos translúcidos concêntricos. */
export function glow(ctx: Ctx, cx: number, cy: number, r: number, col: string, alpha = 0.14) {
  ctx.save(); ctx.globalAlpha = alpha;
  for (const k of [1, 0.7, 0.45]) disc(ctx, cx, cy, r * k, col);
  ctx.restore();
}
export function disc(ctx: Ctx, cx: number, cy: number, r: number, col: string) {
  ellipse(ctx, cx, cy, r, r, col);
}
export function ellipse(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, col: string) {
  ctx.fillStyle = col;
  for (let dy = -Math.floor(ry); dy <= ry; dy++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))));
    ctx.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1);
  }
}
/** Silhueta de morro ondulado do ponto baseY até o chão. */
export function ridge(ctx: Ctx, col: string, baseY: number, amp: number, period: number, seed: number) {
  ctx.fillStyle = col;
  for (let x = 0; x < GAME_W; x++) {
    const y = baseY - amp * (Math.sin(x / period + seed) * 0.6 + Math.sin(x / (period * 0.37) + seed * 2) * 0.4);
    ctx.fillRect(x, Math.round(y), 1, GAME_H);
  }
}
export function dither(ctx: Ctx, x: number, y: number, w: number, h: number, col: string) {
  ctx.fillStyle = col;
  for (let j = 0; j < h; j++) for (let i = (j % 2); i < w; i += 2) ctx.fillRect(x + i, y + j, 1, 1);
}
export function cloud(ctx: Ctx, x: number, y: number, light: string, shadow: string) {
  ellipse(ctx, x + 10, y + 6, 12, 4, shadow);
  ellipse(ctx, x + 8, y + 4, 8, 4, light); ellipse(ctx, x + 16, y + 3, 7, 4, light); ellipse(ctx, x + 22, y + 5, 6, 3, light);
}
export function palm(ctx: Ctx, x: number, baseY: number, h: number, trunk: string, leaf: string, dark: string) {
  rect(ctx, x, baseY - h, 2, h, trunk);
  for (let y = baseY - h + 3; y < baseY; y += 4) rect(ctx, x, y, 2, 1, dark);
  const top = baseY - h;
  for (const [dx, dy, len] of [[-1, 0, 9], [1, 0, 9], [-1, 1, 6], [1, 1, 6], [-1, -1, 5], [1, -1, 5]] as const) {
    for (let i = 0; i < len; i++) {
      const droop = dy === 1 ? i * 0.6 : dy === -1 ? -i * 0.4 + i * i * 0.08 : i * i * 0.07;
      rect(ctx, x + dx * i + (dx > 0 ? 1 : 0), top + droop, 1, 2, i > len - 3 ? dark : leaf);
    }
  }
}
export function ipe(ctx: Ctx, x: number, baseY: number, trunk: string, flower: string, dark: string, seed: number) {
  rect(ctx, x, baseY - 22, 3, 22, trunk);
  rect(ctx, x - 4, baseY - 22, 4, 1, trunk); rect(ctx, x + 3, baseY - 26, 4, 1, trunk);
  ellipse(ctx, x + 1, baseY - 30, 15, 10, dark);
  ellipse(ctx, x - 1, baseY - 32, 12, 8, flower);
  const r = rng(seed);
  for (let i = 0; i < 26; i++) rect(ctx, x - 12 + r() * 26, baseY - 40 + r() * 18, 1, 1, i % 3 ? dark : "#fff4b0");
  for (let i = 0; i < 6; i++) rect(ctx, x - 14 + r() * 30, baseY + r() * 4, 1, 1, flower);
}
/** Fios de poste com barriga. */
export function wire(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, sag: number, col: string) {
  ctx.fillStyle = col;
  for (let x = x0; x <= x1; x++) {
    const k = (x - x0) / Math.max(1, x1 - x0);
    ctx.fillRect(x, Math.round(y0 + (y1 - y0) * k + sag * 4 * k * (1 - k)), 1, 1);
  }
}
export function windows(ctx: Ctx, x: number, y: number, cols: number, rows: number, gx: number, gy: number, w: number, h: number, col: string, lit?: string, seed = 1) {
  const r = rng(seed);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) rect(ctx, x + i * gx, y + j * gy, w, h, lit && r() > 0.55 ? lit : col);
}
