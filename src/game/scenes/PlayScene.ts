import { drawDungeon } from "../dungeon";
import type { Game } from "../engine";
import type { Scene } from "./Scene";
import { Player } from "../entities/Player";

export class PlayScene implements Scene {
  player = new Player(113, 101);

  update(dt: number, game: Game) {
    this.player.update(dt);
  }
  draw(ctx: CanvasRenderingContext2D, game: Game) {
    drawDungeon(ctx, game.time);
    this.player.draw(ctx, game.time);
  }
}
