import { GAME_H, GAME_W } from "../config";
import { drawDungeon } from "../dungeon";
import type { Game } from "../engine";
import { Input } from "../input";
import { PAL } from "../palette";
import { text } from "../text";
import { playMusic, MUSIC_TRACKS, setMusicVolume, toggleMusicMute, isMusicMuted } from "../music";
import type { Scene } from "./Scene";
import { DungeonScene } from "./DungeonScene";

type Page = "main" | "play" | "options" | "credits" | "exit";
const ITEMS = ["PLAY", "OPTIONS", "CREDITS", "EXIT"] as const;

export class MainMenuScene implements Scene {
  private page: Page = "main";
  private selected = 0;
  private playSelected = 0;
  private volume = 55;
  private creditsOffset = 0;

  update(_dt: number, game: Game) {
    playMusic("haunted");
    const p = Input.takePointer();
    if (this.page === "play") {
      if (Input.justPressed("up") || Input.justPressed("down")) this.playSelected = 1 - this.playSelected;
      if (Input.justPressed("start")) { playMusic("haunted"); game.setScene(new DungeonScene()); }
      return;
    }
    if (p && this.page === "main" && p.y > 24 && p.y < 92) {
      this.page = "main";
      this.selected = Math.max(0, Math.min(3, Math.floor((p.y - 25) / 17)));
      if (p.x > 58 && p.x < 199) this.activate(game);
      return;
    }
    if (Input.justPressed("back")) {
      if (this.page === "main" || this.page === "exit") this.page = "main";
      else this.page = "main";
      return;
    }
    if (this.page === "options" && Input.justPressed("left")) {
      this.volume = Math.max(0, this.volume - 5); setMusicVolume(this.volume / 100); return;
    }
    if (this.page === "options" && Input.justPressed("right")) {
      this.volume = Math.min(100, this.volume + 5); setMusicVolume(this.volume / 100); return;
    }
    if (this.page === "credits" && Input.justPressed("down")) { this.creditsOffset = Math.min(4, this.creditsOffset + 1); return; }
    if (Input.justPressed("up") || Input.justPressed("down")) {
      this.selected = (this.selected + (Input.justPressed("down") ? 1 : 3)) % 4;
    }
    if (Input.justPressed("start")) this.activate(game);
  }

  private activate(game: Game) {
    if (this.page === "main") {
      if (this.selected === 0) this.page = "play";
      else if (this.selected === 1) this.page = "options";
      else if (this.selected === 2) this.page = "credits";
      else this.page = "exit";
      return;
    }
    if (this.page === "play") {
      playMusic("haunted"); game.setScene(new DungeonScene());
      return;
    }
    if (this.page === "options") {
      toggleMusicMute();
      return;
    }
    if (this.page === "exit") this.page = "main";
  }

  draw(ctx: CanvasRenderingContext2D, game: Game) {
    drawDungeon(ctx, game.time);
    ctx.fillStyle = "rgba(11,10,18,.82)"; ctx.fillRect(0, 0, GAME_W, GAME_H);
    ctx.fillStyle = PAL.black; ctx.fillRect(30, 6, 196, 112);
    ctx.strokeStyle = PAL.ghost; ctx.lineWidth = 2; ctx.strokeRect(31, 7, 194, 110);
    text(ctx, "COMISSÃO DE SANGUE", 128, 12, 8, "gold");
    if (this.page === "main") {
      ITEMS.forEach((item, i) => {
        const y = 29 + i * 18;
        ctx.fillStyle = i === this.selected ? PAL.moss : PAL.plum;
        ctx.fillRect(66, y, 124, 14);
        ctx.fillStyle = i === this.selected ? PAL.gold : PAL.stone;
        ctx.fillRect(66, y, 124, 1); ctx.fillRect(66, y + 13, 124, 1);
        text(ctx, item, 128, y + 3, 6, i === this.selected ? "bone" : "ash");
      });
      text(ctx, "↑/↓ SELECIONAR   A: ABRIR", 128, 106, 4, "ghost");
    } else if (this.page === "play") {
      text(ctx, "JOGAR", 128, 31, 7, "gold");
      text(ctx, this.playSelected === 0 ? "> CONTINUAR DE ONDE PAROU" : "  CONTINUAR DE ONDE PAROU", 128, 53, 3, this.playSelected === 0 ? "gold" : "bone");
      text(ctx, this.playSelected === 1 ? "> COMEÇAR NOVA HISTÓRIA" : "  COMEÇAR NOVA HISTÓRIA", 128, 68, 3, this.playSelected === 1 ? "gold" : "bone");
      text(ctx, "A: INICIAR   ESC: VOLTAR", 128, 105, 4, "ghost");
      text(ctx, "↑/↓ ESCOLHER   A: INICIAR", 128, 91, 4, "ghost");
    } else if (this.page === "options") {
      text(ctx, "OPÇÕES", 128, 30, 7, "gold");
      text(ctx, "VOLUME DA MÚSICA", 128, 48, 5, "bone");
      ctx.fillStyle = PAL.plum; ctx.fillRect(60, 62, 136, 8);
      ctx.fillStyle = PAL.ecto; ctx.fillRect(61, 63, Math.round(134 * this.volume / 100), 6);
      text(ctx, `${this.volume}%   ←/→ AJUSTAR`, 128, 76, 4, "ghost");
      text(ctx, `MÚSICA: ${isMusicMuted() ? "MUTADA" : "ATIVA"}   A: MUDAR`, 128, 88, 3, "bone");
      text(ctx, "VÍDEO: PIXEL PERFEITO   CONTROLES: WASD/SETAS", 128, 98, 3, "ash");
      text(ctx, "ESC: VOLTAR", 128, 108, 4, "ghost");
    } else if (this.page === "credits") {
      text(ctx, "CRÉDITOS", 128, 27, 6, "gold");
      const people = [
        "Yuri Matheus Machado Guimarães — Designer e aparência",
        "Felipe Marques Lopes — Programador chefe",
        "Eder Luis Bernades — Segundo programador",
        "Ana Paula Acácio da Silva — História",
        "Julia de Paula Freitas — História",
      ];
      people.forEach((line, i) => text(ctx, line, 128, 41 + i * 9, 3, "bone"));
      text(ctx, "MÚSICAS CC0 — OPEN GAME ART", 128, 89, 4, "gold");
      const track = MUSIC_TRACKS[this.creditsOffset % MUSIC_TRACKS.length];
      if (track) text(ctx, `${track.name} — ${track.author}`, 128, 98, 3, "ash");
      text(ctx, "↓ MAIS MÚSICAS   ESC: VOLTAR", 128, 108, 3, "ghost");
    } else {
      text(ctx, "JOGO PAUSADO", 128, 48, 7, "gold");
      text(ctx, "ESTA ABA DO NAVEGADOR", 128, 67, 4, "bone");
      text(ctx, "PODE SER FECHADA", 128, 77, 4, "bone");
      text(ctx, "ESC: VOLTAR AO MENU", 128, 100, 4, "ghost");
    }
  }
}