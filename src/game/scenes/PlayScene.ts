import { drawDungeon } from "../dungeon";
import type { Game } from "../engine";
import { Input } from "../input";
import { PAL } from "../palette";
import { text } from "../text";
import type { Scene } from "./Scene";
import { Player } from "../entities/Player";

const PHONE_APPS = ["CÂMERA", "LIGAÇÕES", "SMS / MISSÕES", "BANCO"] as const;
const APP_ICONS = ["F", "T", "S", "$"] as const;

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
    if (pointer && this.phoneOpen && this.activeApp < 0) {
      const col = pointer.x < 128 ? 0 : 1;
      const row = pointer.y < 72 ? 0 : 1;
      const inColumn = col === 0 ? pointer.x >= 74 && pointer.x <= 124 : pointer.x >= 130 && pointer.x <= 183;
      const inRow = row === 0 ? pointer.y >= 39 && pointer.y <= 69 : pointer.y >= 72 && pointer.y <= 104;
      if (inColumn && inRow) {
        this.selectedApp = row * 2 + col;
        this.activeApp = this.selectedApp;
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
        if (Input.justPressed("up")) this.selectedApp = (this.selectedApp + 2) % PHONE_APPS.length;
        if (Input.justPressed("down")) this.selectedApp = (this.selectedApp + 2) % PHONE_APPS.length;
        if (Input.justPressed("left")) this.selectedApp = this.selectedApp % 2 === 1 ? this.selectedApp - 1 : this.selectedApp;
        if (Input.justPressed("right")) this.selectedApp = this.selectedApp % 2 === 0 ? this.selectedApp + 1 : this.selectedApp;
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
    // A moldura, os botões laterais e a tela seguem a paleta do jogo.
    ctx.fillStyle = "rgba(11, 10, 18, 0.68)"; ctx.fillRect(0, 0, 256, 144);
    ctx.fillStyle = PAL.black; ctx.fillRect(57, 5, 142, 134);
    ctx.fillStyle = PAL.night; ctx.fillRect(60, 7, 136, 130);
    ctx.fillStyle = PAL.stone; ctx.fillRect(63, 10, 2, 122);
    ctx.fillStyle = PAL.plum; ctx.fillRect(194, 31, 3, 17); ctx.fillRect(194, 54, 3, 10);
    ctx.fillStyle = PAL.black; ctx.fillRect(68, 19, 120, 104);
    ctx.fillStyle = PAL.ash; ctx.fillRect(107, 11, 42, 3);
    ctx.fillStyle = PAL.stone; ctx.fillRect(114, 127, 28, 6);
    ctx.fillStyle = PAL.black; ctx.fillRect(119, 129, 18, 2);

    if (this.activeApp < 0) {
      text(ctx, "CELULAR", 128, 23, 6, "gold");
      text(ctx, "JORDAN  •  09:41", 128, 32, 4, "ash");
      PHONE_APPS.forEach((app, index) => {
        const x = index % 2 === 0 ? 75 : 132;
        const y = index < 2 ? 40 : 74;
        const selected = index === this.selectedApp;
        ctx.fillStyle = selected ? PAL.moss : PAL.night; ctx.fillRect(x, y, 49, 29);
        ctx.fillStyle = selected ? PAL.gold : PAL.stone;
        ctx.fillRect(x, y, 49, 1); ctx.fillRect(x, y + 28, 49, 1);
        ctx.fillRect(x, y, 1, 29); ctx.fillRect(x + 48, y, 1, 29);
        ctx.fillStyle = selected ? PAL.gold : PAL.plum; ctx.fillRect(x + 19, y + 2, 11, 10);
        text(ctx, APP_ICONS[index] ?? "?", x + 24, y + 3, 6, selected ? "black" : "bone", "center", null);
        text(ctx, app, x + 24, y + 17, 4, selected ? "bone" : "ash", "center", null);
      });
      text(ctx, "A: ABRIR   P: FECHAR", 128, 108, 4, "ghost");
      return;
    }

    const title = PHONE_APPS[this.activeApp];
    if (title) text(ctx, title, 128, 25, 5, "gold");
    ctx.fillStyle = PAL.plum; ctx.fillRect(78, 35, 100, 1);
    if (this.activeApp === 0) {
      text(ctx, "FOTOS REGISTRADAS", 128, 50, 4, "bone");
      text(ctx, "NENHUM REGISTRO", 128, 68, 4, "ash");
      text(ctx, "A GALERIA ESTÁ VAZIA", 128, 82, 3, "ash");
    } else if (this.activeApp === 1) {
      text(ctx, "CONTATOS", 128, 49, 5, "bone");
      text(ctx, "Nenhum contato", 128, 66, 4, "ash");
      text(ctx, "salvo ainda.", 128, 75, 4, "ash");
    } else if (this.activeApp === 2) {
      text(ctx, "OBJETIVO ATUAL", 128, 47, 4, "bone");
      text(ctx, "Vá atrás do fugitivo.", 128, 61, 4, "gold");
      text(ctx, "Ele está por perto.", 128, 72, 4, "ash");
      text(ctx, "Mensagens e diálogos", 128, 85, 3, "ash");
      text(ctx, "aparecem aqui.", 128, 93, 3, "ash");
    } else {
      text(ctx, "SALDO DISPONÍVEL", 128, 49, 4, "bone");
      ctx.fillStyle = PAL.plum; ctx.fillRect(82, 66, 92, 24);
      ctx.fillStyle = PAL.gold; ctx.fillRect(82, 66, 2, 24);
      text(ctx, "R$ 10.000,00", 128, 73, 6, "gold");
      text(ctx, "HISTÓRICO VAZIO", 128, 96, 3, "ash");
    }
    text(ctx, "A: VOLTAR", 128, 108, 4, "ghost");
  }
}