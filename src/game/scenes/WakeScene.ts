import type { Game } from "../engine";
import { drawDungeon } from "../dungeon";
import { Sprites } from "../sprites";
import { drawJordanCloseUp } from "../entities/Player";
import type { Scene } from "./Scene";
import { DialogueScene } from "./DialogueScene";

export class WakeScene implements Scene {
  private elapsed = 0;
  update(dt: number, game: Game) {
    this.elapsed += dt;
    if (this.elapsed >= 3.2) game.setScene(new DialogueScene());
  }
  draw(ctx: CanvasRenderingContext2D, game: Game) {
    drawDungeon(ctx, game.time);
    if (this.elapsed < 1.5 && Sprites.jordanDown) ctx.drawImage(Sprites.jordanDown, 113, 107);
    else if (this.elapsed < 2.5 && Sprites.jordanKneel) ctx.drawImage(Sprites.jordanKneel, 113, 101);
    else drawJordanCloseUp(ctx, 110, 35, game.time);
  }
}