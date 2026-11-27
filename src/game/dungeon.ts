import { GAME_H, GAME_W } from "./config";
import { PAL } from "./palette";
import { text } from "./text";

// Cenário compartilhado: interior da estátua, sem colisões ou regras de missão.
export function drawDungeon(ctx: CanvasRenderingContext2D, time: number) {
  ctx.fillStyle = PAL.night;
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  for (let y = 16; y < 96; y += 12) {
    for (let x = -16 + (y % 24 ? 16 : 0); x < GAME_W; x += 32) {
      ctx.fillStyle = PAL.plum;
      ctx.fillRect(x + 1, y + 1, 30, 10);
      ctx.fillStyle = PAL.violet;
      ctx.fillRect(x + 2, y + 1, 27, 1);
    }
  }
  // Grande relevo do Cristo de braços abertos, integrado à parede interna.
  ctx.fillStyle = PAL.black;
  ctx.fillRect(69, 24, 118, 66);
  ctx.fillStyle = PAL.stone;
  ctx.fillRect(117, 27, 22, 20);
  ctx.fillRect(87, 50, 82, 8);
  ctx.fillRect(78, 47, 13, 7); ctx.fillRect(165, 47, 13, 7);
  ctx.fillRect(115, 47, 26, 37);
  ctx.fillStyle = PAL.ash;
  ctx.fillRect(121, 30, 14, 13);
  ctx.fillRect(90, 50, 27, 2); ctx.fillRect(139, 50, 27, 2);
  ctx.fillRect(119, 57, 3, 22);
  ctx.fillStyle = PAL.night;
  ctx.fillRect(123, 35, 2, 2); ctx.fillRect(131, 35, 2, 2);
  ctx.fillRect(125, 41, 7, 3); ctx.fillRect(128, 59, 2, 21);
  // Pilares, grades e correntes.
  for (const x of [12, 224]) {
    ctx.fillStyle = PAL.black; ctx.fillRect(x, 19, 20, 78);
    ctx.fillStyle = PAL.stone;
    ctx.fillRect(x - 2, 20, 24, 4); ctx.fillRect(x - 2, 90, 24, 6);
    for (let bar = 3; bar < 20; bar += 5) ctx.fillRect(x + bar, 24, 2, 66);
  }
  for (const x of [53, 201]) {
    ctx.fillStyle = PAL.ash;
    for (let y = 24; y < 58; y += 5) ctx.fillRect(x + (y % 2), y, 2, 3);
    ctx.fillStyle = PAL.stone; ctx.fillRect(x - 2, 58, 7, 5);
  }
  ctx.fillStyle = PAL.black; ctx.fillRect(0, 96, GAME_W, 48);
  ctx.fillStyle = PAL.night;
  for (let y = 97; y < GAME_H; y += 12) {
    for (let x = y % 24 ? -20 : 0; x < GAME_W; x += 40) ctx.fillRect(x + 1, y, 38, 10);
  }
  ctx.fillStyle = PAL.plum; ctx.fillRect(0, 96, GAME_W, 2);
  for (const x of [40, 210]) {
    ctx.fillStyle = PAL.wood; ctx.fillRect(x, 63, 3, 15);
    ctx.fillStyle = PAL.rust; ctx.fillRect(x - 2, 61, 7, 6);
    ctx.fillStyle = PAL.gold;
    ctx.fillRect(x - 1, 54 + Math.floor(time * 5) % 2, 5, 9);
    ctx.fillStyle = PAL.bone; ctx.fillRect(x + 1, 58, 2, 4);
  }
  text(ctx, "INTERIOR DA ESTÁTUA DO CRISTO", 128, 5, 6, "ash", "center", null);
}