import type { Game } from "../engine";
import { GAME_W } from "../config";
import { drawDungeon } from "../dungeon";
import { Input } from "../input";
import { PAL } from "../palette";
import { drawJordan } from "../entities/Player";
import { CHARACTERS } from "../characters/roster";
import { chibiFrame } from "../characters/chibi";
import { text } from "../text";
import type { Scene } from "./Scene";
import { PlayScene } from "./PlayScene";
import { freshSave, loadSave, saveCampaign } from "../campaign";

const NEIDE = CHARACTERS.find((character) => character.id === "vitima1") ?? CHARACTERS[0]!;

const PAGES = [
  { speaker: "JORDAN", lines: ["Ai... quem me deu um", "desconto na cabeça?"] },
  { speaker: "JORDAN", lines: ["A cliente sumiu. Levou", "o troco e o cartão."] },
  { speaker: "SEU OSVALDO • TELEFONE", lines: ["Zero entregas hoje, Jordan.", "Vamos falar de resultado?"] },
  { speaker: "JORDAN", lines: ["Ela fugiu, chefe. Sem", "uma das mãos. Não vai longe."] },
  { speaker: "SEU OSVALDO", lines: ["Cliente que foge é lead", "que esfria. Traga-a."] },
  { speaker: "NEIDE", lines: ["Fechei seus livros por", "cinco anos. Sei quem compra."] },
  { speaker: "NEIDE", lines: ["Eu não vou contar nada.", "Vou vender a informação."] },
  { speaker: "OBJETIVO", lines: ["Siga o rastro até", "Santo Antônio. Encontre Neide."] },
] as const;

export class DialogueScene implements Scene {
  private page = 0;
  private elapsed = 0;

  update(dt: number, game: Game) {
    this.elapsed += dt;
    if (this.elapsed < 0.25 || !(Input.justPressed("start") || Input.justPressed("interact"))) return;
    this.page += 1;
    this.elapsed = 0;
    if (this.page >= PAGES.length) { const state=loadSave() ?? freshSave(); state.map="santo-antonio"; state.introDone=false; state.mainIndex=-1; state.x=113; state.y=101; saveCampaign(state); game.setScene(new PlayScene(state)); }
  }

  draw(ctx: CanvasRenderingContext2D, game: Game) {
    drawDungeon(ctx, game.time);
    drawJordan(ctx, 182, 69, game.time);
    const current = PAGES[this.page];
    if (current?.speaker === "NEIDE") {
      // A lembrança surge como silhueta; o ferimento nunca é mostrado.
      ctx.fillStyle = "rgba(11, 10, 18, .62)";
      ctx.fillRect(48, 60, 34, 34);
      ctx.globalAlpha = 0.88;
      ctx.drawImage(chibiFrame(NEIDE, "down", "idle", Math.floor(game.time * 2)), 56, 65);
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = PAL.ash; ctx.fillRect(6, 91, 244, 51);
    ctx.fillStyle = PAL.black; ctx.fillRect(8, 93, 240, 47);
    ctx.fillStyle = PAL.plum; ctx.fillRect(12, 97, 232, 10);
    text(ctx, current?.speaker ?? "", 17, 98, 5, "gold", "left", null);
    current?.lines.forEach((line, index) =>
      text(ctx, line, 16, 112 + index * 10, 5, "bone", "left", null),
    );
    text(ctx, "ENTER / A: CONTINUAR", GAME_W - 12, 132, 4, "ghost", "right", null);
  }
}
