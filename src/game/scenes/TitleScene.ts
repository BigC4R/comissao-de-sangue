import { GAME_W, GAME_H } from "../config";
import { PAL } from "../palette";
import { text } from "../text";
import type { Game } from "../engine";
import type { Scene } from "./Scene";
import { WakeScene } from "./WakeScene";
import { drawDungeon } from "../dungeon";
import { playMusic } from "../music";

export class TitleScene implements Scene {
  private elapsed = 0;
  update(dt: number, game: Game) {
    playMusic("haunted");
    this.elapsed += dt;
    if (this.elapsed >= 4.8) game.setScene(new WakeScene());
  }
  draw(ctx: CanvasRenderingContext2D, game: Game) {
    drawDungeon(ctx, game.time);
    ctx.fillStyle = "rgba(11, 10, 18, 0.76)";
    ctx.fillRect(0, 0, GAME_W, GAME_H);
    const y = Math.round(GAME_H + 24 - this.elapsed * 52);
    text(ctx, "COMISSÃO", GAME_W / 2, y, 15, "gold", "center", "rust");
    text(ctx, "DE SANGUE", GAME_W / 2, y + 24, 15, "blood", "center", "black");
  }
}