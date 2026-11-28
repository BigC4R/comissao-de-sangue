import type { Game } from "../engine";
import { drawDungeon } from "../dungeon";
import { Input } from "../input";
import { PAL } from "../palette";
import { drawJordan, drawJordanCloseUp } from "../entities/Player";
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
    if (this.page === 3) drawJordanCloseUp(ctx, 101, 27, game.time);
    else drawJordan(ctx, 113, 70, game.time);

    // Painel mais alto e fonte maior para a leitura em telas pequenas.
    ctx.fillStyle = PAL.ash; ctx.fillRect(6, 94, 244, 48);
    ctx.fillStyle = PAL.black; ctx.fillRect(8, 96, 240, 44);
    ctx.fillStyle = PAL.plum; ctx.fillRect(12, 99, 80, 12);
    text(ctx, "OBJETIVO", 14, 100, 8, "gold", "left", "black");
    const lines = PAGES[this.page];
    lines?.forEach((line, index) => text(ctx, line, 14, 114 + index * 10, 8, "bone", "left", "black"));
    text(ctx, "A: CONTINUAR", 238, 134, 5, "ghost", "right", "black");
  }
}