import type { Game } from "../engine";
import { drawDungeon } from "../dungeon";
import { Input } from "../input";
import { PAL } from "../palette";
import { Sprites } from "../sprites";
import { text } from "../text";
import type { Scene } from "./Scene";
import { PlayScene } from "./PlayScene";

const PAGES = [
  ["Ela me derrubou...", "Eu apaguei."],
  ["A vítima fugiu.", "Está sem uma das mãos."],
  ["Vá atrás dela"],
] as const;

export class DialogueScene implements Scene {
  private page = 0;
  private elapsed = 0;
  update(dt: number, game: Game) {
    this.elapsed += dt;
    if (this.elapsed < 0.25 || !Input.justPressed("start")) return;
    this.page += 1;
    this.elapsed = 0;
    if (this.page >= PAGES.length) game.setScene(new PlayScene());
  }
  draw(ctx: CanvasRenderingContext2D, game: Game) {
    drawDungeon(ctx, game.time);
    if (Sprites.vendorA) ctx.drawImage(Sprites.vendorA, 113, 81);
    ctx.fillStyle = PAL.ash; ctx.fillRect(6, 99, 244, 40);
    ctx.fillStyle = PAL.black; ctx.fillRect(8, 101, 240, 36);
    text(ctx, "JORDAN", 14, 104, 6, "gold", "left", null);
    const lines = PAGES[this.page];
    lines?.forEach((line, index) => text(ctx, line, 14, 115 + index * 9, 8, "bone", "left", null));
    text(ctx, "▼", 237, 127, 6, "ghost", "right", null);
  }
}