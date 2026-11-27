import type { Game } from "../engine";
import { drawDungeon } from "../dungeon";
import { Sprites } from "../sprites";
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
    const sprite = this.elapsed < 1.5 ? Sprites.jordanDown : this.elapsed < 2.5 ? Sprites.jordanKneel : Sprites.vendorA;
    if (sprite) ctx.drawImage(sprite, 113, this.elapsed < 1.5 ? 107 : 101);
  }
}