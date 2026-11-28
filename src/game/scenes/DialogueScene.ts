import type { Game } from "../engine";
import { drawDungeon } from "../dungeon";
import { Input } from "../input";
import { PAL } from "../palette";
import { drawJordan } from "../entities/Player";
import { text } from "../text";
import type { Scene } from "./Scene";
import { PlayScene } from "./PlayScene";

const PAGES = [
  ["Vá atrás do fugitivo.", "Ele está por perto."],
  ["Procure um homem branco,", "de camisa vermelha,"],
  ["que esteja sem uma das", "mãos e com o braço"],
  ["coberto de sangue.", "Mate-o e traga ele"],
  ["para o matadouro, para", "fazer carne."],
  ["Use a arma no seu", "inventário para isso."],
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
    drawJordan(ctx, 113, 74, game.time);
    ctx.fillStyle = PAL.ash; ctx.fillRect(6, 99, 244, 40);
    ctx.fillStyle = PAL.black; ctx.fillRect(8, 101, 240, 36);
    text(ctx, "OBJETIVO", 14, 104, 6, "gold", "left", null);
    const lines = PAGES[this.page];
    lines?.forEach((line, index) => text(ctx, line, 14, 114 + index * 8, 7, "bone", "left", null));
    text(ctx, "A: CONTINUAR", 238, 128, 5, "ghost", "right", null);
  }
}