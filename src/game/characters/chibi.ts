import { CHAR_PAL as C } from "../palette";

// Base única chibi: cabeça grande, corpo curto, contorno escuro e olhos de pontinho.
// Variações trocam só cabelo, roupa e cores (ver roster.ts).
export type Dir = "down" | "up" | "left" | "right";
export type Anim = "walk" | "idle";
export type HairStyle = "short" | "long" | "bun" | "curly" | "bald" | "spiky";

export type CharSpec = {
  id: string;
  name: string;
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  top: string;
  bottom: string;
  shoes: string;
  glove?: string;
  apron?: string;
  knife?: boolean;
  hood?: string;
  cap?: string;
  badge?: boolean;
  beard?: string;
  blush?: boolean;
  kid?: boolean;
};

export const FRAME_W = 18;
export const FRAME_H = 22;
export const WALK_FRAMES = 4;
export const IDLE_FRAMES = 2;

const cache = new Map<string, HTMLCanvasElement>();

export function chibiFrame(spec: CharSpec, dir: Dir, anim: Anim, frame: number): HTMLCanvasElement {
  const f = anim === "walk" ? frame % WALK_FRAMES : frame % IDLE_FRAMES;
  const key = `${spec.id}|${dir}|${anim}|${f}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = FRAME_W; c.height = FRAME_H;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Não foi possível desenhar os personagens.");
  if (dir === "left") {
    ctx.translate(FRAME_W, 0); ctx.scale(-1, 1);
  }
  paint(ctx, spec, dir === "left" ? "right" : dir, anim, f);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  outline(ctx);
  cache.set(key, c);
  return c;
}

function paint(ctx: CanvasRenderingContext2D, s: CharSpec, dir: "down" | "up" | "right", anim: Anim, f: number) {
  const px = (x: number, y: number, w: number, h: number, col: string) => {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, w, h);
  };
  const walk = anim === "walk";
  const bob = walk ? (f % 2 ? -1 : 0) : 0;
  const breathe = !walk && f === 1 ? 1 : 0;
  const kid = !!s.kid;
  const hx = 3, hy = (kid ? 4 : 1) + bob + breathe;
  const bodyY = (kid ? 13 : 10) + bob;
  const bodyH = kid ? 3 : 5;
  const bx = kid ? 5 : 4, bw = kid ? 6 : 8;
  const legY = bodyY + bodyH, legH = 19 - legY - bob;
  const liftL = walk && f === 1 ? 1 : 0, liftR = walk && f === 3 ? 1 : 0;
  const robe = !!s.hood;

  // Pernas e sapatos
  if (dir === "right") {
    if (walk && f % 2) {
      px(bx + 4, legY, 2, legH - 1, s.bottom); px(bx + 4, legY + legH - 1, 3, 1, s.shoes);
      px(bx + 1, legY, 2, legH - 2, s.bottom); px(bx, legY + legH - 2, 3, 1, s.shoes);
    } else {
      px(bx + 2, legY, 3, legH - 1, s.bottom); px(bx + 2, legY + legH - 1, 4, 1, s.shoes);
    }
  } else {
    px(bx + 1, legY, 2, legH - 1 - liftL, s.bottom); px(bx + 1, legY + legH - 1 - liftL, 2, 1, s.shoes);
    px(bx + bw - 3, legY, 2, legH - 1 - liftR, s.bottom); px(bx + bw - 3, legY + legH - 1 - liftR, 2, 1, s.shoes);
  }

  // Corpo, braços e acessórios
  const bodyLen = robe ? bodyH + legH - 1 : bodyH;
  if (dir === "right") {
    px(bx + 1, bodyY, bw - 2, bodyLen, s.top);
    if (s.apron) { px(bx + bw - 3, bodyY + 1, 2, bodyH + 1, s.apron); px(bx + 2, bodyY + 2, 1, 1, s.apron); }
    if (s.badge) px(bx + bw - 3, bodyY + 1, 1, 1, C.gold);
    const swing = walk ? (f === 1 ? 1 : f === 3 ? -1 : 0) : 0;
    const ax = bx + 3 + swing;
    px(ax, bodyY, 2, 3, robe ? s.top : shade(s.top)); px(ax, bodyY + 3, 2, 1, s.glove ?? s.skin);
    if (s.knife) { px(ax + 2, bodyY + 3, 1, 1, C.brown); px(ax + 3, bodyY + 3, 3, 1, C.blade); }
  } else {
    px(bx, bodyY, bw, bodyLen, s.top);
    const swingL = walk && f === 1 ? -1 : walk && f === 3 ? 1 : 0;
    px(bx - 1, bodyY + swingL, 1, 3, s.top); px(bx - 1, bodyY + 3 + swingL, 1, 1, s.glove ?? s.skin);
    px(bx + bw, bodyY - swingL, 1, 3, s.top); px(bx + bw, bodyY + 3 - swingL, 1, 1, s.glove ?? s.skin);
    if (s.apron) {
      if (dir === "down") { px(bx + 1, bodyY + 1, bw - 2, bodyH + 1, s.apron); px(bx + 1, bodyY, 1, 1, s.apron); px(bx + bw - 2, bodyY, 1, 1, s.apron); }
      else { px(bx + 1, bodyY, 1, 3, s.apron); px(bx + bw - 2, bodyY, 1, 3, s.apron); px(bx + 1, bodyY + 3, bw - 2, 1, s.apron); }
    }
    if (s.badge && dir === "down") px(bx + 1, bodyY + 1, 1, 1, C.gold);
    if (robe) px(bx + bw / 2 - 1, bodyY, 2, 1, shade(s.top));
    if (s.knife) {
      const kx = dir === "down" ? bx - 1 : bx + bw;
      const ky = bodyY + 3 + (dir === "down" ? swingL : -swingL);
      px(kx, ky, 1, 1, C.brown);
      px(kx, ky + 1, 1, 3, C.blade);
    }
  }

  // Cabeça
  px(hx + 1, hy, 8, 9, s.skin); px(hx, hy + 1, 10, 7, s.skin);
  if (s.hood) {
    px(hx, hy - 1, 10, 1, s.hood); px(hx - 1, hy, 12, 9, s.hood); px(hx, hy + 9, 10, 1, s.hood);
    if (dir === "down") { px(hx + 2, hy + 3, 6, 5, C.shadow); px(hx + 3, hy + 5, 1, 1, C.white); px(hx + 6, hy + 5, 1, 1, C.white); }
    if (dir === "right") { px(hx + 6, hy + 3, 5, 5, C.shadow); px(hx + 8, hy + 5, 1, 1, C.white); }
    return;
  }
  if (dir === "down") {
    px(hx + 2, hy + 5, 1, 2, C.outline); px(hx + 7, hy + 5, 1, 2, C.outline);
    if (s.blush) { px(hx + 1, hy + 7, 1, 1, C.blush); px(hx + 8, hy + 7, 1, 1, C.blush); }
    if (s.beard) { px(hx + 1, hy + 7, 8, 2, s.beard); px(hx + 4, hy + 7, 2, 1, s.skin); }
  } else if (dir === "right") {
    px(hx + 7, hy + 5, 1, 2, C.outline);
    if (s.blush) px(hx + 8, hy + 7, 1, 1, C.blush);
    if (s.beard) px(hx + 4, hy + 7, 6, 2, s.beard);
  }
  drawHair(px, s, dir, hx, hy);
  if (s.cap) {
    px(hx, hy - 1, 10, 3, s.cap);
    if (dir === "down") px(hx - 1, hy + 2, 12, 1, shade(s.cap));
    if (dir === "right") px(hx + 6, hy + 2, 5, 1, shade(s.cap));
    if (s.badge) px(hx + (dir === "right" ? 7 : 4), hy, 2, 1, C.gold);
  }
}

type Px = (x: number, y: number, w: number, h: number, col: string) => void;
function drawHair(px: Px, s: CharSpec, dir: "down" | "up" | "right", hx: number, hy: number) {
  const h = s.hair;
  if (s.hairStyle === "bald") {
    if (dir !== "right") { px(hx, hy + 3, 1, 3, h); px(hx + 9, hy + 3, 1, 3, h); } else px(hx, hy + 3, 2, 3, h);
    if (dir === "up") px(hx, hy + 3, 10, 3, h);
    return;
  }
  if (dir === "up") {
    px(hx + 1, hy, 8, 8, h); px(hx, hy + 1, 10, 7, h);
  } else if (dir === "down") {
    px(hx + 1, hy, 8, 3, h); px(hx, hy + 1, 10, 2, h);
    px(hx, hy + 3, 1, 3, h); px(hx + 9, hy + 3, 1, 3, h);
    px(hx + 1, hy + 3, 2, 1, h); px(hx + 5, hy + 3, 3, 1, h);
  } else {
    px(hx + 1, hy, 8, 3, h); px(hx, hy + 1, 7, 6, h); px(hx + 7, hy + 3, 2, 1, h);
  }
  if (s.hairStyle === "long") {
    if (dir === "right") px(hx - 1, hy + 2, 5, 9, h);
    else { px(hx - 1, hy + 2, 2, 9, h); px(hx + 9, hy + 2, 2, 9, h); if (dir === "up") px(hx, hy + 8, 10, 3, h); }
  }
  if (s.hairStyle === "bun") px(dir === "right" ? hx + 1 : hx + 3, hy - 2, 4, 3, h);
  if (s.hairStyle === "curly") {
    for (let i = 0; i < 10; i += 2) px(hx + i, hy - 1, 1, 1, h);
    px(hx - 1, hy + 1, 1, 4, h); if (dir !== "right") px(hx + 10, hy + 1, 1, 4, h);
  }
  if (s.hairStyle === "spiky") { px(hx + 1, hy - 1, 1, 1, h); px(hx + 4, hy - 2, 1, 2, h); px(hx + 7, hy - 1, 1, 1, h); }
}

// Escurece uma cor hexadecimal (sombra de mangas e abas)
function shade(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const d = (v: number) => Math.max(0, Math.round(v * 0.72));
  const r = d((n >> 16) & 255), g = d((n >> 8) & 255), b = d(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

// Contorno escuro automático de 1px ao redor de todo pixel opaco
function outline(ctx: CanvasRenderingContext2D) {
  const img = ctx.getImageData(0, 0, FRAME_W, FRAME_H);
  const d = img.data;
  const solid = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < FRAME_W && y < FRAME_H && (d[(y * FRAME_W + x) * 4 + 3] ?? 0) > 0;
  const marks: number[] = [];
  for (let y = 0; y < FRAME_H; y++) for (let x = 0; x < FRAME_W; x++) {
    if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) marks.push(x, y);
  }
  ctx.fillStyle = C.outline;
  for (let i = 0; i < marks.length; i += 2) ctx.fillRect(marks[i] ?? 0, marks[i + 1] ?? 0, 1, 1);
}
