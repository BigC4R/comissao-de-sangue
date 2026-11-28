import { GAME_H, GAME_W } from "../config";
import { glow, rect, rng, sky, stars, wire, type Scenery } from "./layers";

// Santo Antônio (Cantinho do Céu) à noite: morro de casas coloridas empilhadas, fios, ruas íngremes.
const C = {
  sky1: "#0e1030", sky2: "#1d2350", sky3: "#33356b", star: "#f4f0ff", starD: "#5a5e9a",
  hill: "#22283f", lit: "#ffd76a", dark: "#151826", wire: "#0a0b14", pole: "#3a3a48",
  street: "#4a4654", streetL: "#635e6e", wall: "#b8a99a", lamp: "#ffe7a8",
};
const HOUSES = ["#d9534f", "#f0ad4e", "#5bc0de", "#8fd16b", "#e7a3c9", "#f2e6c9", "#9b7fd1"];

export const santoAntonio: Scenery = {
  id: "santo-antonio", name: "SANTO ANTÔNIO",
  draw(ctx, t) {
    sky(ctx, [C.sky1, C.sky2, C.sky3], 70);
    stars(ctx, 21, 40, 50, C.star, C.starD, t);
    // Morro
    ctx.fillStyle = C.hill;
    for (let x = 0; x < GAME_W; x++) ctx.fillRect(x, Math.round(28 + Math.abs(x - 150) * 0.35), 1, GAME_H);
    // Casas empilhadas morro acima
    const r = rng(7);
    for (let row = 0; row < 9; row++) {
      const y = 108 - row * 9;
      const half = 140 - row * 13;
      for (let x = 150 - half; x < 150 + half; x += 10 + Math.floor(r() * 6)) {
        const w = 9 + Math.floor(r() * 6), h = 9 + Math.floor(r() * 4);
        const col = HOUSES[Math.floor(r() * HOUSES.length)] ?? HOUSES[0]!;
        rect(ctx, x, y - h + 9, w, h, col);
        rect(ctx, x, y - h + 9, w, 1, C.dark);
        rect(ctx, x + 2, y - h + 12, 3, 3, r() > 0.45 ? C.lit : C.dark);
        if (w > 11) rect(ctx, x + 7, y - h + 12, 3, 3, r() > 0.6 ? C.lit : C.dark);
      }
    }
    // Rua íngreme em zigue-zague
    for (let i = 0; i < 46; i++) rect(ctx, 40 + i * 2.2, 140 - i * 1.5, 7, 2, i % 3 ? C.street : C.streetL);
    // Postes e fios
    for (const x of [24, 98, 188, 236]) rect(ctx, x, 70, 2, 50, C.pole);
    wire(ctx, 24, 72, 98, 72, 8, C.wire); wire(ctx, 98, 72, 188, 72, 10, C.wire); wire(ctx, 188, 72, 236, 72, 6, C.wire);
    wire(ctx, 24, 76, 98, 76, 9, C.wire); wire(ctx, 98, 76, 188, 76, 11, C.wire); wire(ctx, 188, 76, 236, 76, 7, C.wire);
    glow(ctx, 99, 74, 22, C.lamp, 0.12); glow(ctx, 189, 74, 22, C.lamp, 0.12);
    // Muro e comércio pequeno no pé do morro
    rect(ctx, 0, 118, GAME_W, 26, C.street);
    rect(ctx, 0, 112, 92, 8, C.wall);
    rect(ctx, 196, 100, 40, 20, "#5bc0de"); rect(ctx, 196, 98, 40, 3, "#d9534f");
    rect(ctx, 202, 106, 12, 14, C.dark); rect(ctx, 218, 106, 12, 8, C.lit);
  },
};
