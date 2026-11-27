import { GAME_W, GAME_H } from "../config";
import { Input } from "../input";
import { PAL } from "../palette";
import { Sprites } from "../sprites";
import { text } from "../text";
import type { Game } from "../engine";
import type { Scene } from "./Scene";
import { PlayScene } from "./PlayScene";

export class TitleScene implements Scene {
  update(_dt: number, game: Game) {
    if (Input.justPressed("start")) game.setScene(new PlayScene());
  }
  draw(ctx: CanvasRenderingContext2D, game: Game) {
    ctx.fillStyle = PAL.night; ctx.fillRect(0, 0, GAME_W, GAME_H);
    // estrelas
    ctx.fillStyle = PAL.violet;
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 53) % GAME_W, (i * 29) % 70, 1, 1);
    // lua
    ctx.fillStyle = PAL.bone; ctx.beginPath(); ctx.arc(210, 28, 12, 0, 7); ctx.fill();
    ctx.fillStyle = PAL.night; ctx.beginPath(); ctx.arc(215, 25, 11, 0, 7); ctx.fill();
    // chão
    ctx.fillStyle = PAL.moss; ctx.fillRect(0, 112, GAME_W, 32);
    ctx.fillStyle = PAL.black; ctx.fillRect(0, 112, GAME_W, 1);
    for (const x of [20, 60, 180, 220]) ctx.drawImage(Sprites.grave!, x, 99);
    const bob = Math.round(Math.sin(game.time * 3) * 2);
    ctx.drawImage(Sprites.vendorA!, 120, 92 + bob);

    text(ctx, "VENDAS", GAME_W / 2 + 0, 22, 16, "gold", "center", "rust");
    text(ctx, "DO ALÉM", GAME_W / 2, 44, 16, "ghost", "center", "moss");
    if (Math.floor(game.time * 2) % 2 === 0) text(ctx, "APERTE ENTER", GAME_W / 2, 72, 8, "bone");
    text(ctx, "© 2026", GAME_W / 2, 132, 8, "ash", "center", null);
  }
}
