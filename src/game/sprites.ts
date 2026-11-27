import { PAL, type PalKey } from "./palette";

// Sprites definidos como texto: cada caractere mapeia para uma cor da paleta ("." = transparente)
const KEYMAP: Record<string, PalKey> = {
  k: "black", b: "bone", g: "ghost", e: "ecto", m: "moss", w: "wood",
  r: "rust", y: "gold", p: "plum", v: "violet", s: "stone", a: "ash", n: "night", d: "sand",
};

export type Sprite = HTMLCanvasElement;

export function makeSprite(rows: string[]): Sprite {
  const c = document.createElement("canvas");
  c.width = rows[0]?.length ?? 16; c.height = rows.length;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Não foi possível desenhar os personagens.");
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const k = KEYMAP[ch]; if (!k) return;
    ctx.fillStyle = PAL[k]; ctx.fillRect(x, y, 1, 1);
  }));
  return c;
}

// Jordan: cabelo escuro, camisa, avental de açougueiro e faca sem sangue.
const VENDOR_A = [
  "....kkkkkk......",
  "...kwwwwwwk.....",
  "..kwwwwwwwwk....",
  "..kddkkddkkk....",
  "..kddkdddkdk....",
  "..kddddddddk....",
  "...kddwwwdk.....",
  "....kddddk......",
  "..kvbbbbbvvk....",
  ".kvvbbbbbvvvk...",
  ".kdkbbbbbkdk....",
  ".kdkbbbbbkdkwaa.",
  "..kkbbbbbbkkaaa.",
  "...kppppppk.....",
  "...kpp.kppk.....",
  "....kk..kk......",
];
const VENDOR_B = [...VENDOR_A.slice(0, 14), "...kppk.kpp.....", "....kk...kk....."];

export const Sprites = {
  vendorA: null as Sprite | null,
  vendorB: null as Sprite | null,
  grave: null as Sprite | null,
  victim: null as Sprite | null,
  jordanDown: null as Sprite | null,
  jordanKneel: null as Sprite | null,
  load() {
    this.vendorA = makeSprite(VENDOR_A);
    this.vendorB = makeSprite(VENDOR_B);
    this.victim = makeSprite([
      ".....kkkkkk.....", "....knnnnnnk....", "....knnnnnnk....", "....knnnnnnk....",
      ".....knnnnk.....", "......knnk......", "....knnnnnnk....", "...knnnnnnnnk...",
      "...knnnnnnnnk...", "...knknnnnknk...", "...knknnnnknk...", "...kkknnnnkkk...",
      ".....knnnnk.....", ".....knkknk.....", ".....knkknk.....", ".....kk..kk.....",
    ]);
    this.jordanDown = makeSprite([
      "........................", "........................", "........................",
      "..kkkkkk................", ".kwwddddkbbbbbbkpppppk..",
      ".kwwddddkbbbbbbkpppppk..", "..kkkkkkkkkkkkkkkkkkkk..", "........................",
    ]);
    this.jordanKneel = makeSprite([
      "................", "................", "....kkkkkk......", "...kwwwwwwk.....",
      "...kdddddkk.....", "...kddkdddk.....", "....kddddk......", "...kvbbbbvk.....",
      "..kvvbbbbvvk....", "..kdkbbbbkdk....", "..kdkbbbbkdk....", "...kkbbbbkk.....",
      "....kpppppk.....", "...kpppppppk....", "...kkkkkkkkk....", "................",
    ]);
    this.grave = makeSprite([
      "................", ".....kkkkkk.....", "....kaaaaaak....", "...kaasssaaak...",
      "...kaaskksaak...", "...kaasssaaak...", "...kaaaaaaaak...", "...kasaasaaak...",
      "...kaaaaaaaak...", "...kaaaaaaaak...", "...kaaaaaaaak...", "..kkkkkkkkkkkk..",
      "..kmmmmmmmmmmk..", "................", "................", "................",
    ]);
  },
};
