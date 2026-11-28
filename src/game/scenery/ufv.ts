import { GAME_H, GAME_W } from "../config";
import { cloud, ellipse, palm, rect, ridge, sky, windows, type Scenery } from "./layers";

// UFV de dia: vidro e concreto, prédio histórico amarelo com palmeiras imperiais, lago e avenida curva.
const C = {
  sky1: "#3a7bd5", sky2: "#5b9be6", sky3: "#8cc2f0", cloud: "#f4f7fb", cloudS: "#c9dcef",
  hillFar: "#6aa86b", hillNear: "#3f8a4f", grass: "#5aa04f", grassD: "#3f7f3e",
  concrete: "#b9b5ad", concreteD: "#7d7a76", glass: "#4f8fb8", glassL: "#a9d6ec",
  yellow: "#f0dc8c", yellowD: "#c8a95a", white: "#f4f0e0", trunk: "#9a8a70", leaf: "#2f6e3a", leafD: "#1f4f2a",
  asphalt: "#4b4b52", water: "#3d7fae", waterL: "#8fc5e2", dark: "#1b1e26",
};

export const ufv: Scenery = {
  id: "ufv", name: "UFV",
  draw(ctx, t) {
    sky(ctx, [C.sky1, C.sky2, C.sky3], 90);
    const drift = (t * 3) % (GAME_W + 60);
    cloud(ctx, drift - 40, 12, C.cloud, C.cloudS);
    cloud(ctx, ((drift + 150) % (GAME_W + 60)) - 40, 24, C.cloud, C.cloudS);
    ridge(ctx, C.hillFar, 62, 8, 30, 1);
    ridge(ctx, C.hillNear, 76, 6, 22, 4);
    // Prédio moderno de vidro
    rect(ctx, 8, 36, 56, 64, C.concreteD); rect(ctx, 10, 38, 52, 62, C.glass);
    for (let x = 10; x < 62; x += 6) rect(ctx, x, 38, 1, 62, C.concrete);
    for (let y = 44; y < 100; y += 8) rect(ctx, 10, y, 52, 1, C.concrete);
    for (let i = 0; i < 6; i++) rect(ctx, 14 + i * 3, 40 + i * 6, 4, 2, C.glassL);
    // Bloco de concreto
    rect(ctx, 196, 48, 52, 52, C.concrete); rect(ctx, 196, 48, 52, 3, C.concreteD);
    windows(ctx, 200, 55, 6, 5, 8, 9, 5, 4, C.glass, C.glassL, 3);
    // Prédio histórico amarelo-claro
    rect(ctx, 84, 60, 96, 40, C.yellow); rect(ctx, 84, 60, 96, 2, C.white);
    rect(ctx, 112, 50, 40, 10, C.yellow); rect(ctx, 110, 50, 44, 2, C.white);
    for (let i = 0; i < 6; i++) rect(ctx, 126 + i * 2 - 6 + i, 46 + Math.abs(i - 2.5) | 0, 4, 4, C.white);
    for (let x = 88; x < 178; x += 9) { rect(ctx, x, 66, 4, 9, C.yellowD); rect(ctx, x, 80, 4, 9, C.yellowD); }
    for (let x = 116; x < 150; x += 6) rect(ctx, x, 62, 2, 38, C.white);
    rect(ctx, 126, 88, 12, 12, C.dark);
    // Gramado, avenida central e palmeiras imperiais
    rect(ctx, 0, 100, GAME_W, GAME_H - 100, C.grass);
    for (let x = 0; x < GAME_W; x += 7) rect(ctx, x + ((x * 3) % 5), 102 + (x % 4), 1, 1, C.grassD);
    rect(ctx, 0, 104, GAME_W, 10, C.asphalt);
    for (let x = 4; x < GAME_W; x += 14) rect(ctx, x, 108, 6, 1, C.white);
    for (let x = 78; x <= 186; x += 18) palm(ctx, x, 103, 58, C.trunk, C.leaf, C.leafD);
    // Lago com avenida curva
    ellipse(ctx, 176, 140, 96, 22, C.asphalt);
    ellipse(ctx, 176, 141, 90, 18, C.grass);
    ellipse(ctx, 176, 143, 80, 14, C.water);
    for (let i = 0; i < 5; i++) rect(ctx, 120 + i * 24 + Math.round(Math.sin(t * 2 + i) * 2), 134 + (i % 2) * 4, 8, 1, C.waterL);
    for (const x of [20, 46]) palm(ctx, x, 136, 30, C.trunk, C.leaf, C.leafD);
  },
};
