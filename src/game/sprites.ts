import { PAL, type PalKey } from "./palette";

// Sprites definidos como texto: cada caractere mapeia para uma cor da paleta ("." = transparente)
const KEYMAP: Record<string, PalKey> = {
  k: "black", b: "bone", g: "ghost", e: "ecto", m: "moss", w: "wood",
  r: "rust", y: "gold", p: "plum", v: "violet", s: "stone", a: "ash", n: "night", d: "sand",
};

export type Sprite = HTMLCanvasElement;

export function makeSprite(rows: string[]): Sprite {
  const c = document.createElement("canvas");
  c.width = rows[0]!.length; c.height = rows.length;
  const ctx = c.getContext("2d")!;
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const k = KEYMAP[ch]; if (!k) return;
    ctx.fillStyle = PAL[k]; ctx.fillRect(x, y, 1, 1);
  }));
  return c;
}

// Vendedor fantasma — 2 quadros de caminhada
const VENDOR_A = [
  "....kkkkkk......",
  "...kggggggk.....",
  "..kggggggggk....",
  "..kgkkggkkgk....",
  "..kgkbgbkbgk....",
  "..kggggggggk....",
  "..kgggkkgggk....",
  "...kggggggk.....",
  "..kvvvyvvvvk....",
  ".kvvvvyvvvvvk...",
  ".kgkvvyvvvkgk...",
  ".kgkvvvvvvkgk...",
  "..kkvvvvvvkwwk..",
  "...kggggggkwwk..",
  "...kgg.kggkkk...",
  "....kk..kk......",
];
const VENDOR_B = [...VENDOR_A.slice(0, 14), "...kggk.kgg.....", "....kk...kk....."];

export const Sprites = {
  vendorA: null as Sprite | null,
  vendorB: null as Sprite | null,
  grave: null as Sprite | null,
  load() {
    this.vendorA = makeSprite(VENDOR_A);
    this.vendorB = makeSprite(VENDOR_B);
    this.grave = makeSprite([
      "................", ".....kkkkkk.....", "....kaaaaaak....", "...kaasssaaak...",
      "...kaaskksaak...", "...kaasssaaak...", "...kaaaaaaaak...", "...kasaasaaak...",
      "...kaaaaaaaak...", "...kaaaaaaaak...", "...kaaaaaaaak...", "..kkkkkkkkkkkk..",
      "..kmmmmmmmmmmk..", "................", "................", "................",
    ]);
  },
};
