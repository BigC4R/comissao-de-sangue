import type { Game } from "../engine";
import { GAME_H, GAME_W } from "../config";
import { drawDungeon } from "../dungeon";
import { Input } from "../input";
import { PAL } from "../palette";
import { Sprites } from "../sprites";
import type { Scene } from "./Scene";
import { TitleScene } from "./TitleScene";

export class DungeonScene implements Scene {
  private struck = false;
  private blackout = 0;

  update(dt: number, game: Game) {
    if (!this.struck && Input.justPressed("start")) this.struck = true;
    if (this.struck) {
      this.blackout += dt;
      if (this.blackout >= 0.65) game.setScene(new TitleScene());
    }
  }

  draw(ctx: CanvasRenderingContext2D, game: Game) {
    if (this.struck) {
      ctx.fillStyle = PAL.black;
      ctx.fillRect(0, 0, GAME_W, GAME_H);
      return;
    }
    drawDungeon(ctx, game.time);
    if (Sprites.vendorA) ctx.drawImage(Sprites.vendorA, 102, 101);
    if (Sprites.victim) ctx.drawImage(Sprites.victim, 139, 101);
    // Lâmina erguida entre Jordan e a silhueta; o golpe nunca é mostrado.
    ctx.fillStyle = PAL.wood; ctx.fillRect(117, 109, 3, 3);
    ctx.fillStyle = PAL.ash; ctx.fillRect(120, 109, 6, 2);
    ctx.fillStyle = PAL.bone; ctx.fillRect(120, 109, 5, 1);
  }
}