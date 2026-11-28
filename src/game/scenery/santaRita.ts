import { GAME_H, GAME_W } from "../config";
import { glow, ipe, rect, sky, windows, type Scenery } from "./layers";

// Santa Rita no fim de tarde: ipês amarelos, prédios brancos e rosados, praça com monumento e comércio na esquina.
const C = {
  sky1: "#6a8fc8", sky2: "#9db6d8", sky3: "#f2cf9c", sky4: "#f5b27a", sun: "#fff1c4",
  white: "#f2efe8", whiteD: "#c9c3ba", pink: "#e9a6b4", pinkD: "#c07d8f", win: "#5a6f8a", winL: "#ffe3a0",
  ipe: "#f5c916", ipeD: "#c9940c", trunk: "#5b4636", pave: "#b8ad9c", paveL: "#d4cab9", paveD: "#8d8273",
  awning: "#3f7a4c", awningL: "#f2efe8", dark: "#2a2430", grass: "#6f9a4a",
};

export const santaRita: Scenery = {
  id: "santa-rita", name: "SANTA RITA",
  draw(ctx, t) {
    sky(ctx, [C.sky1, C.sky2, C.sky3, C.sky4], 96);
    glow(ctx, 200, 70, 40, C.sun, 0.18);
    // Fundo: prédios altos
    const back: [number, number, number, string, string][] = [
      [0, 30, 40, C.whiteD, C.win], [42, 22, 34, C.pinkD, C.win], [150, 26, 30, C.whiteD, C.win], [186, 34, 44, C.pinkD, C.win],
    ];
    for (const [x, y, w, c, wc] of back) { rect(ctx, x, y, w, 80 - y, c); windows(ctx, x + 4, y + 5, Math.floor((w - 4) / 7), 5, 7, 9, 3, 4, wc, undefined, x); }
    // Meio: prédios brancos e rosados
    const mid: [number, number, number, string, string][] = [
      [4, 52, 44, C.white, C.whiteD], [50, 46, 36, C.pink, C.pinkD], [170, 50, 34, C.white, C.whiteD],
    ];
    for (const [x, y, w, c, d] of mid) {
      rect(ctx, x, y, w, 104 - y, c); rect(ctx, x, y, w, 2, d);
      windows(ctx, x + 4, y + 6, Math.floor((w - 4) / 8), 4, 8, 10, 4, 5, C.win, C.winL, x + 7);
    }
    // Comércio na esquina
    rect(ctx, 206, 58, 50, 46, C.pink); rect(ctx, 206, 58, 50, 3, C.pinkD);
    for (let i = 0; i < 6; i++) rect(ctx, 206 + i * 9, 78, 9, 6, i % 2 ? C.awning : C.awningL);
    rect(ctx, 212, 86, 16, 18, C.dark); rect(ctx, 234, 86, 16, 12, C.win);
    windows(ctx, 212, 64, 4, 1, 11, 0, 6, 7, C.win, C.winL, 9);
    // Praça com monumento branco
    rect(ctx, 0, 104, GAME_W, GAME_H - 104, C.pave);
    rect(ctx, 96, 102, 64, 6, C.grass);
    rect(ctx, 116, 92, 24, 12, C.white); rect(ctx, 114, 100, 28, 4, C.whiteD);
    rect(ctx, 123, 50, 10, 42, C.white); rect(ctx, 125, 44, 6, 6, C.white); rect(ctx, 127, 40, 2, 4, C.white);
    rect(ctx, 131, 50, 2, 42, C.whiteD);
    // Paralelepípedo sextavado
    for (let y = 108, row = 0; y < GAME_H; y += 5, row++) {
      for (let x = (row % 2) * 5 - 5; x < GAME_W; x += 10) {
        rect(ctx, x + 2, y, 6, 1, C.paveD); rect(ctx, x + 1, y + 1, 1, 3, C.paveD); rect(ctx, x + 2, y + 1, 5, 1, C.paveL);
      }
    }
    for (const [x, s] of [[30, 3], [86, 7], [176, 11], [240, 5]] as const) ipe(ctx, x, 108, C.trunk, C.ipe, C.ipeD, s);
    // Flores caindo devagar
    for (let i = 0; i < 8; i++) {
      const fx = (i * 37 + t * 6) % GAME_W, fy = (i * 23 + t * 10) % 50 + 70;
      rect(ctx, fx, fy, 1, 1, C.ipe);
    }
  },
};
