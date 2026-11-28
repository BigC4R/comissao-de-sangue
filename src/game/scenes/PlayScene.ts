import { drawDungeon } from "../dungeon";
import type { Game } from "../engine";
import { Input } from "../input";
import { PAL } from "../palette";
import { text } from "../text";
import type { Scene } from "./Scene";
import { Player } from "../entities/Player";

const PHONE_APPS = ["CÂMERA", "LIGAÇÕES", "MENSAGENS / MISSÕES", "BANCO"] as const;

export class PlayScene implements Scene {
  player = new Player(113, 101);
  private phoneOpen = false;
  private selectedApp = 0;
  private activeApp = -1;

  update(dt: number, game: Game) {
    const pointer = Input.takePointer();
    if (pointer && !this.phoneOpen && pointer.x >= 193 && pointer.y <= 18) {
      this.phoneOpen = true;
      return;
    }
    if (pointer && this.phoneOpen && this.activeApp < 0 && pointer.x >= 76 && pointer.x <= 180) {
      const app = Math.floor((pointer.y - 38) / 17);
      if (app >= 0 && app < PHONE_APPS.length) {
        this.selectedApp = app;
        this.activeApp = app;
        return;
      }
    }
    if (pointer && this.phoneOpen && this.activeApp >= 0 && pointer.y >= 101) {
      this.activeApp = -1;
      return;
    }
    if (Input.justPressed("phone")) {
      this.phoneOpen = !this.phoneOpen;
      this.activeApp = -1;
    }
    if (this.phoneOpen) {
      if (this.activeApp >= 0) {
        if (Input.justPressed("back") || Input.justPressed("start")) this.activeApp = -1;
      } else if (Input.justPressed("back") || Input.justPressed("phone")) {
        this.phoneOpen = false;
      } else {
        if (Input.justPressed("up")) this.selectedApp = (this.selectedApp + PHONE_APPS.length - 1) % PHONE_APPS.length;
        if (Input.justPressed("down")) this.selectedApp = (this.selectedApp + 1) % PHONE_APPS.length;
        if (Input.justPressed("start")) this.activeApp = this.selectedApp;
      }
      return;
    }
    this.player.update(dt);
  }

  draw(ctx: CanvasRenderingContext2D, game: Game) {
    drawDungeon(ctx, game.time);
    this.player.draw(ctx, game.time);
    if (this.phoneOpen) this.drawPhone(ctx);
    else {
      ctx.fillStyle = PAL.black; ctx.fillRect(195, 4, 56, 14);
      ctx.fillStyle = PAL.ash; ctx.fillRect(193, 2, 56, 14);
      text(ctx, "P: CELULAR", 221, 6, 5, "black", "center", null);
    }
  }

  private drawPhone(ctx: CanvasRenderingContext2D) {
    // Moldura e tela do aparelho em pixel art.
    ctx.fillStyle = PAL.black; ctx.fillRect(59, 6, 138, 132);
    ctx.fillStyle = PAL.night; ctx.fillRect(62, 8, 132, 128);
    ctx.fillStyle = PAL.stone; ctx.fillRect(68, 18, 120, 104);
    ctx.fillStyle = PAL.black; ctx.fillRect(71, 21, 114, 98);
    ctx.fillStyle = PAL.ash; ctx.fillRect(105, 11, 48, 3);
    ctx.fillStyle = PAL.stone; ctx.fillRect(105, 126, 48, 5);
    ctx.fillStyle = PAL.black; ctx.fillRect(116, 128, 26, 2);

    if (this.activeApp < 0) {
      text(ctx, "CELULAR", 128, 25, 7, "gold");
      PHONE_APPS.forEach((app, index) => {
        const y = 40 + index * 17;
        if (index === this.selectedApp) {
          ctx.fillStyle = PAL.moss; ctx.fillRect(76, y - 2, 104, 15);
          text(ctx, "›", 80, y, 7, "gold", "left", null);
        }
        text(ctx, app, 90, y + 1, 5, index === this.selectedApp ? "bone" : "ash", "left", null);
      });
      text(ctx, "A: ABRIR   P: SAIR", 128, 108, 4, "ghost");
      return;
    }

    const title = PHONE_APPS[this.activeApp];
    if (title) text(ctx, title, 128, 27, 5, "gold");
    if (this.activeApp === 0) {
      text(ctx, "REGISTROS: 0", 128, 53, 5, "bone");
      text(ctx, "GALERIA VAZIA", 128, 69, 5, "ash");
    } else if (this.activeApp === 1) {
      text(ctx, "CONTATOS", 128, 51, 5, "bone");
      text(ctx, "Nenhum contato", 128, 66, 4, "ash");
      text(ctx, "salvo ainda.", 128, 75, 4, "ash");
    } else if (this.activeApp === 2) {
      text(ctx, "CAIXA DE ENTRADA", 128, 49, 4, "bone");
      text(ctx, "Mensagens, missões", 128, 65, 4, "ash");
      text(ctx, "e diálogos chegam", 128, 74, 4, "ash");
      text(ctx, "por aqui.", 128, 83, 4, "ash");
    } else {
      text(ctx, "SALDO DISPONÍVEL", 128, 51, 4, "bone");
      text(ctx, "R$ 10.000,00", 128, 70, 6, "gold");
    }
    text(ctx, "A: VOLTAR", 128, 108, 4, "ghost");
  }
}