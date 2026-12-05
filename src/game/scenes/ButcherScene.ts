import type { Game } from "../engine";
import { GAME_H, GAME_W } from "../config";
import { Input } from "../input";
import { PAL } from "../palette";
import { text } from "../text";
import { drawJordan } from "../entities/Player";
import { CHARACTERS } from "../characters/roster";
import { chibiFrame } from "../characters/chibi";
import type { Scene } from "./Scene";
import { TitleScene } from "./TitleScene";
import { playMusic } from "../music";

const NEIDE = CHARACTERS.find((character) => character.id === "vitima1") ?? CHARACTERS[0]!;

export class ButcherScene implements Scene {
  private cuttingAway = false;
  private elapsed = 0;

  update(dt: number, game: Game) {
    playMusic("dungeon");
    if (!this.cuttingAway && Input.justPressed("start")) this.cuttingAway = true;
    if (!this.cuttingAway) return;
    this.elapsed += dt;
    if (this.elapsed >= 0.72) game.setScene(new TitleScene());
  }

  draw(ctx: CanvasRenderingContext2D, game: Game) {
    this.drawShop(ctx, game.time);
    if (this.cuttingAway) {
      // A brief glint and fade suggest the violent beat without showing an injury.
      if (this.elapsed < 0.16) {
        ctx.fillStyle = PAL.bone;
        ctx.fillRect(126, 78, 8, 1);
        ctx.fillRect(129, 75, 2, 7);
      }
      const alpha = Math.min(1, Math.max(0, (this.elapsed - 0.1) / 0.38));
      ctx.fillStyle = `rgba(8, 7, 14, ${alpha})`;
      ctx.fillRect(0, 0, GAME_W, GAME_H);
      return;
    }

    ctx.fillStyle = "rgba(8, 7, 14, .76)";
    ctx.fillRect(0, 121, GAME_W, 23);
    ctx.fillStyle = PAL.ghost; ctx.fillRect(0, 121, GAME_W, 1);
    text(ctx, "ENTER / A: CONTINUAR", GAME_W / 2, 130, 5, "bone", "center", null);
  }

  private drawShop(ctx: CanvasRenderingContext2D, time: number) {
    ctx.fillStyle = PAL.night; ctx.fillRect(0, 0, GAME_W, GAME_H);

    // Parede de azulejos do açougue, iluminada por uma lâmpada cansada.
    for (let y = 15; y < 91; y += 12) {
      for (let x = (y % 24 ? 0 : 8); x < GAME_W; x += 24) {
        ctx.fillStyle = y % 24 ? PAL.plum : PAL.violet;
        ctx.fillRect(x + 1, y, 22, 10);
        ctx.fillStyle = PAL.night;
        ctx.fillRect(x + 1, y + 10, 22, 2);
      }
    }
    ctx.fillStyle = PAL.wood; ctx.fillRect(125, 5, 6, 7);
    ctx.fillStyle = PAL.rust; ctx.fillRect(121, 11, 14, 3);
    ctx.fillStyle = PAL.gold;
    ctx.fillRect(123, 14, 10, 2 + (Math.floor(time * 4) % 2));
    ctx.fillStyle = "rgba(242, 193, 78, .12)";
    ctx.fillRect(88, 16, 80, 61);

    // Placa de madeira e ganchos vazios, sem imagens explícitas de violência.
    ctx.fillStyle = PAL.black; ctx.fillRect(81, 22, 94, 25);
    ctx.fillStyle = PAL.wood; ctx.fillRect(83, 24, 90, 21);
    ctx.fillStyle = PAL.gold; ctx.fillRect(84, 24, 88, 1);
    text(ctx, "AÇOUGUE", 128, 29, 6, "bone", "center", null);
    text(ctx, "BJ  /  VIÇOSA", 128, 39, 4, "sand", "center", null);
    for (const x of [24, 47, 197, 220]) {
      ctx.fillStyle = PAL.stone; ctx.fillRect(x, 35, 2, 10);
      ctx.fillStyle = PAL.ash; ctx.fillRect(x - 2, 44, 6, 2);
    }

    // Corredor frio dos fundos.
    ctx.fillStyle = PAL.black; ctx.fillRect(202, 52, 42, 40);
    ctx.fillStyle = PAL.sky; ctx.fillRect(207, 56, 32, 35);
    ctx.fillStyle = "rgba(11, 10, 18, .42)"; ctx.fillRect(207, 56, 32, 35);
    ctx.fillStyle = PAL.stone; ctx.fillRect(199, 49, 5, 45); ctx.fillRect(242, 49, 5, 45);
    ctx.fillStyle = PAL.gold; ctx.fillRect(233, 69, 2, 2);

    // Jordan encara a silhueta da cliente junto ao balcão.
    drawJordan(ctx, 83, 68, time, "right");
    ctx.globalAlpha = 0.92;
    ctx.drawImage(chibiFrame(NEIDE, "left", "idle", 0), 151, 69);
    ctx.globalAlpha = 1;

    // Balcão refrigerado em primeiro plano.
    ctx.fillStyle = PAL.black; ctx.fillRect(30, 91, 196, 30);
    ctx.fillStyle = PAL.stone; ctx.fillRect(31, 91, 194, 3);
    ctx.fillStyle = PAL.ash; ctx.fillRect(35, 95, 187, 2);
    ctx.fillStyle = PAL.plum; ctx.fillRect(36, 98, 185, 17);
    ctx.fillStyle = PAL.violet; ctx.fillRect(39, 100, 86, 12);
    ctx.fillRect(132, 100, 86, 12);
    ctx.fillStyle = PAL.black; ctx.fillRect(126, 99, 4, 16);
    ctx.fillStyle = PAL.wood; ctx.fillRect(30, 116, 196, 6);
    ctx.fillStyle = PAL.night; ctx.fillRect(0, 123, GAME_W, 21);
    for (let x = 4; x < GAME_W; x += 16) {
      ctx.fillStyle = PAL.plum; ctx.fillRect(x, 128 + (x % 3), 8, 1);
    }
  }
}
