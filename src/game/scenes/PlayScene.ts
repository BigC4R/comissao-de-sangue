import { GAME_W, GAME_H, TILE } from "../config";
import { Input } from "../input";
import { PAL } from "../palette";
import { Sprites } from "../sprites";
import { text } from "../text";
import type { Game } from "../engine";
import type { Scene } from "./Scene";
import { TitleScene } from "./TitleScene";
import { Player } from "../entities/Player";

export class PlayScene implements Scene {
  player = new Player(GAME_W / 2 - 8, GAME_H / 2 - 8);
  graves = [[32, 32], [192, 40], [48, 96], [176, 100], [112, 24]] as const;

  update(dt: number, game: Game) {
    if (Input.justPressed("back")) return game.setScene(new TitleScene());
    this.player.update(dt);
  }
  draw(ctx: CanvasRenderingContext2D, game: Game) {
    // chão: grama com detalhes por tile
    ctx.fillStyle = PAL.moss; ctx.fillRect(0, 0, GAME_W, GAME_H);
    ctx.fillStyle = PAL.ecto;
    for (let y = 0; y < GAME_H; y += TILE) for (let x = 0; x < GAME_W; x += TILE) {
      const h = (x * 7 + y * 13) % 5;
      ctx.fillRect(x + 3 + h, y + 4 + h, 1, 2); ctx.fillRect(x + 11 - h, y + 10, 1, 2);
    }
    for (const [x, y] of this.graves) ctx.drawImage(Sprites.grave!, x, y);
    this.player.draw(ctx, game.time);
    // HUD
    ctx.fillStyle = PAL.black; ctx.fillRect(0, 0, GAME_W, 12);
    text(ctx, "ALMAS: 0", 4, 2, 8, "ghost", "left", null);
    text(ctx, "ESC: MENU", GAME_W - 4, 2, 8, "ash", "right", null);
  }
}
