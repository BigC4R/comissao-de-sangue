import { GAME_H, GAME_W } from "../config";
import { text } from "../text";
import { dither, glow, rect, ridge, sky, stars, type Scenery } from "./layers";

// Fundão (São José do Triunfo) ao anoitecer: ruas estreitas, tijolo, portões de ferro e névoa — clima da seita.
const C = {
  sky1: "#1f1b3a", sky2: "#3a2b55", sky3: "#6b3f63", sky4: "#a8566a", star: "#e8d9f0", starD: "#6b5a85",
  hill: "#1d3328", hillL: "#2b4a36", brick: "#8a4a34", brickD: "#5e3022", tile: "#b23a2e", tileD: "#7a2620",
  iron: "#18161e", pink: "#d77a92", orange: "#e08a3c", wall: "#d9cfb8", wallD: "#9e9482",
  sign: "#2e5a8a", lamp: "#ffd98a", road: "#2c2833", roadL: "#3d3845", fog: "#8a7fa0", win: "#ffcf6a",
};

export const fundao: Scenery = {
  id: "fundao", name: "FUNDÃO",
  draw(ctx, t) {
    sky(ctx, [C.sky1, C.sky2, C.sky3, C.sky4], 80);
    stars(ctx, 11, 30, 40, C.star, C.starD, t);
    ridge(ctx, C.hill, 50, 10, 26, 2);
    ridge(ctx, C.hillL, 66, 5, 18, 5);
    // Casas de tijolo e azulejo vermelho
    for (const [x, w, h] of [[0, 40, 30], [40, 34, 24], [172, 30, 28]] as const) {
      const y = 100 - h;
      rect(ctx, x, y, w, h, C.brick);
      for (let yy = y + 2; yy < 100; yy += 3) for (let xx = x + ((yy / 3) % 2 ? 0 : 3); xx < x + w; xx += 6) rect(ctx, xx, yy, 1, 1, C.brickD);
      rect(ctx, x - 2, y - 4, w + 4, 4, C.tile); rect(ctx, x - 2, y, w + 4, 1, C.tileD);
      rect(ctx, x + 6, y + 8, 7, 7, C.win); rect(ctx, x + 9, y + 8, 1, 7, C.iron);
      // Portão de ferro
      rect(ctx, x + w - 16, 86, 12, 14, C.brickD);
      for (let gx = x + w - 15; gx < x + w - 4; gx += 2) rect(ctx, gx, 86, 1, 14, C.iron);
      rect(ctx, x + w - 16, 86, 12, 1, C.iron);
    }
    // Comércio rosa e laranja
    rect(ctx, 202, 70, 26, 30, C.pink); rect(ctx, 228, 74, 28, 26, C.orange);
    rect(ctx, 206, 82, 18, 18, C.iron); rect(ctx, 232, 84, 20, 16, C.iron);
    for (let y = 84; y < 100; y += 2) rect(ctx, 232, y, 20, 1, C.wallD);
    // Centro Comunitário São José com letreiro pintado à mão
    rect(ctx, 76, 64, 94, 36, C.wall); rect(ctx, 76, 64, 94, 2, C.wallD);
    rect(ctx, 74, 58, 98, 6, C.tile);
    rect(ctx, 82, 68, 82, 11, C.sign);
    text(ctx, "CENTRO COMUNITÁRIO", 123, 69, 4, "bone", "center", null);
    text(ctx, "SÃO JOSÉ", 123, 74, 4, "gold", "center", null);
    rect(ctx, 116, 84, 14, 16, C.iron); rect(ctx, 88, 84, 10, 8, C.win); rect(ctx, 148, 84, 10, 8, C.wallD);
    // Rua estreita
    rect(ctx, 0, 100, GAME_W, GAME_H - 100, C.road);
    rect(ctx, 0, 100, GAME_W, 3, C.wallD);
    for (let i = 0; i < 12; i++) rect(ctx, (i * 41) % GAME_W, 110 + ((i * 7) % 30), 6, 1, C.roadL);
    // Poste com luz fraca e névoa
    rect(ctx, 66, 54, 2, 46, C.iron); rect(ctx, 66, 54, 8, 2, C.iron);
    const flick = Math.sin(t * 9) > 0.92 ? 0.05 : 0.16;
    glow(ctx, 72, 60, 30, C.lamp, flick); rect(ctx, 71, 56, 4, 2, C.lamp);
    ctx.save(); ctx.globalAlpha = 0.18;
    const shift = Math.floor(t * 4) % 2;
    dither(ctx, shift, 92, GAME_W, 18, C.fog);
    ctx.restore();
  },
};
