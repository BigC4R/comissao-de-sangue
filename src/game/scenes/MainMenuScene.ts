import { GAME_H, GAME_W } from "../config";
import type { Game } from "../engine";
import { Input } from "../input";
import { PAL } from "../palette";
import { text } from "../text";
import { playMusic, MUSIC_TRACKS, setMusicVolume, toggleMusicMute, isMusicMuted, getMusicVolume } from "../music";
import { ufv } from "../scenery/ufv";
import type { Scene } from "./Scene";
import { ButcherScene } from "./ButcherScene";
import { loadSave, resetCampaign } from "../campaign";
import { PlayScene } from "./PlayScene";

type Page = "main" | "play" | "options" | "credits" | "exit";
const ITEMS = ["JOGAR", "OPÇÕES", "CRÉDITOS", "SAIR"] as const;

function drawBackdrop(ctx: CanvasRenderingContext2D, time: number) {
  ufv.draw(ctx, time);
  // Entardecer sobrenatural: mantém os prédios da UFV visíveis e cria contraste com os painéis.
  ctx.fillStyle = "rgba(13, 13, 31, .43)";
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  // Lua em blocos, estrelas e luzes dos prédios.
  ctx.fillStyle = PAL.bone;
  ctx.fillRect(211, 8, 10, 1); ctx.fillRect(209, 9, 14, 1);
  ctx.fillRect(208, 10, 16, 8); ctx.fillRect(210, 18, 12, 2);
  ctx.fillStyle = PAL.gold;
  for (const [x, y] of [[26, 13], [72, 22], [184, 29], [238, 38], [196, 9]] as const) {
    ctx.fillRect(x, y + (Math.floor(time * 2 + x) % 2), 2, 2);
  }
  // Janelas acesas do campus e silhueta da copa diante do gramado.
  ctx.fillStyle = "rgba(242, 193, 78, .85)";
  for (const [x, y] of [[17, 52], [29, 67], [216, 61], [231, 75]] as const) ctx.fillRect(x, y, 2, 4);
  ctx.fillStyle = "rgba(17, 17, 31, .62)";
  ctx.fillRect(0, 122, GAME_W, 22);
  for (let x = 0; x < GAME_W; x += 16) {
    ctx.fillStyle = x % 32 === 0 ? "rgba(8, 10, 18, .35)" : "rgba(45, 30, 47, .35)";
    ctx.fillRect(x, 123 + (x % 3), 1, 16);
  }
}

function drawFrame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = "rgba(8, 7, 16, .93)";
  ctx.fillRect(x + 3, y + 3, w, h);
  ctx.fillStyle = PAL.black; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PAL.violet; ctx.fillRect(x + 2, y + 2, w - 4, 1);
  ctx.fillRect(x + 2, y + h - 3, w - 4, 1);
  ctx.fillStyle = PAL.ghost;
  ctx.fillRect(x, y, w, 2); ctx.fillRect(x, y, 2, h);
  ctx.fillRect(x + w - 2, y, 2, h);
  ctx.fillRect(x, y + h - 2, w, 2);
  ctx.fillStyle = PAL.gold;
  ctx.fillRect(x + 7, y + 6, 5, 1); ctx.fillRect(x + w - 12, y + 6, 5, 1);
}

function drawPointer(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = PAL.gold;
  ctx.fillRect(x, y, 2, 7); ctx.fillRect(x + 1, y + 1, 2, 5); ctx.fillRect(x + 2, y + 2, 2, 3);
}

export class MainMenuScene implements Scene {
  private page: Page = "main";
  private selected = 0;
  private playSelected = 0;
  private volume = Math.round(getMusicVolume() * 100);
  private creditsOffset = 0;

  update(_dt: number, game: Game) {
    playMusic("haunted");
    const pointer = Input.takePointer();
    if (pointer) {
      if (this.page === "main" && pointer.y >= 48 && pointer.y < 120) {
        this.selected = Math.max(0, Math.min(3, Math.floor((pointer.y - 48) / 18)));
        if (pointer.x >= 39 && pointer.x <= 217) this.activate(game);
        return;
      }
      if (this.page === "play" && pointer.x >= 42 && pointer.x <= 214) {
        if (pointer.y >= 68 && pointer.y <= 86) this.playSelected = 0;
        else if (pointer.y >= 91 && pointer.y <= 109) this.playSelected = 1;
        else return;
        this.startSelected(game);
        return;
      }
      if (this.page === "options") {
        if (pointer.y >= 80 && pointer.y <= 94 && pointer.x >= 58 && pointer.x <= 198) {
          this.volume = Math.round(Math.max(0, Math.min(1, (pointer.x - 60) / 136)) * 100);
          setMusicVolume(this.volume / 100);
          return;
        }
        if (pointer.y >= 108 && pointer.y <= 122 && pointer.x >= 52 && pointer.x <= 204) {
          toggleMusicMute();
          return;
        }
      }
      if (this.page === "credits" && pointer.y >= 116 && pointer.y <= 138) {
        this.creditsOffset = Math.min(MUSIC_TRACKS.length - 1, this.creditsOffset + 1);
        return;
      }
      if (this.page === "exit" && pointer.x >= 39 && pointer.x <= 217) {
        this.page = "main";
        return;
      }
      return;
    }

    if (this.page === "main" && (Input.justPressed("up") || Input.justPressed("down"))) {
      this.selected = (this.selected + (Input.justPressed("down") ? 1 : ITEMS.length - 1)) % ITEMS.length;
      return;
    }
    if (this.page === "play") {
      if (Input.justPressed("up") || Input.justPressed("down")) this.playSelected = 1 - this.playSelected;
      if (Input.justPressed("start")) this.startSelected(game);
      return;
    }
    if (Input.justPressed("back")) {
      if (this.page !== "main") this.page = "main";
      return;
    }
    if (this.page === "options" && Input.justPressed("left")) {
      this.volume = Math.max(0, this.volume - 5); setMusicVolume(this.volume / 100); return;
    }
    if (this.page === "options" && Input.justPressed("right")) {
      this.volume = Math.min(100, this.volume + 5); setMusicVolume(this.volume / 100); return;
    }
    if (this.page === "credits" && Input.justPressed("down")) {
      this.creditsOffset = Math.min(MUSIC_TRACKS.length - 1, this.creditsOffset + 1);
      return;
    }
    if (Input.justPressed("start")) this.activate(game);
  }

  private startSelected(game: Game) {
    playMusic("haunted");
    if (this.playSelected === 0) {
      const saved = loadSave();
      game.setScene(saved ? new PlayScene(saved) : new ButcherScene());
    } else {
      resetCampaign();
      game.setScene(new ButcherScene());
    }
  }

  private activate(game: Game) {
    if (this.page === "main") {
      if (this.selected === 0) this.page = "play";
      else if (this.selected === 1) this.page = "options";
      else if (this.selected === 2) this.page = "credits";
      else { this.page = "exit"; if (typeof window !== "undefined") window.close(); }
      return;
    }
    if (this.page === "play") {
      playMusic("haunted"); game.setScene(new ButcherScene());
      return;
    }
    if (this.page === "options") { toggleMusicMute(); return; }
    if (this.page === "exit") this.page = "main";
  }

  draw(ctx: CanvasRenderingContext2D, game: Game) {
    drawBackdrop(ctx, game.time);
    // Moldura superior inspirada em placa de campus antigo.
    drawFrame(ctx, 25, 7, 206, 29);
    text(ctx, "COMISSÃO DE SANGUE", 128, 16, 7, "gold", "center", "black");
    text(ctx, "UFV  |  VIÇOSA - MG", 128, 27, 4, "ghost", "center", null);

    drawFrame(ctx, 32, 41, 192, 97);
    if (this.page === "main") {
      ITEMS.forEach((item, index) => {
        const y = 49 + index * 18;
        const active = index === this.selected;
        // Botões com relevo pixelado e destaque sempre visível para navegação por teclado.
        ctx.fillStyle = "rgba(0, 0, 0, .72)"; ctx.fillRect(43, y + 2, 170, 15);
        ctx.fillStyle = active ? PAL.moss : PAL.plum; ctx.fillRect(41, y, 170, 15);
        ctx.fillStyle = active ? PAL.gold : PAL.violet;
        ctx.fillRect(41, y, 170, 2); ctx.fillRect(41, y + 13, 170, 2);
        ctx.fillRect(41, y, 2, 15); ctx.fillRect(209, y, 2, 15);
        if (active) drawPointer(ctx, 52, y + 4);
        text(ctx, item, 128, y + 4, 6, active ? "bone" : "ash", "center", null);
      });
      text(ctx, "↑ / ↓ ESCOLHER     ENTER ABRIR", 128, 126, 4, "ghost", "center", null);
    } else if (this.page === "play") {
      text(ctx, "INÍCIO DA HISTÓRIA", 128, 48, 6, "gold", "center", null);
      const choices = ["CONTINUAR DE ONDE PAROU", "COMEÇAR NOVA HISTÓRIA"];
      choices.forEach((choice, index) => {
        const y = 68 + index * 23;
        const active = index === this.playSelected;
        ctx.fillStyle = active ? PAL.moss : PAL.plum; ctx.fillRect(42, y, 172, 18);
        ctx.fillStyle = active ? PAL.gold : PAL.violet; ctx.fillRect(42, y, 172, 2);
        if (active) drawPointer(ctx, 49, y + 5);
        text(ctx, choice, 129, y + 6, 4, active ? "bone" : "ash", "center", null);
      });
      text(ctx, "↑ / ↓ ESCOLHER     ENTER INICIAR", 128, 124, 4, "ghost", "center", null);
    } else if (this.page === "options") {
      text(ctx, "OPÇÕES", 128, 49, 7, "gold", "center", null);
      text(ctx, "VOLUME DA MÚSICA", 128, 68, 5, "bone", "center", null);
      ctx.fillStyle = PAL.plum; ctx.fillRect(58, 82, 140, 9);
      ctx.fillStyle = PAL.ecto; ctx.fillRect(60, 84, Math.round(136 * this.volume / 100), 5);
      text(ctx, `${this.volume}%   ← / → AJUSTAR`, 128, 99, 4, "ghost", "center", null);
      text(ctx, `MÚSICA: ${isMusicMuted() ? "MUTADA" : "ATIVA"}   ENTER: MUDAR`, 128, 112, 3, "bone", "center", null);
      text(ctx, "ESC: VOLTAR", 128, 126, 4, "ghost", "center", null);
    } else if (this.page === "credits") {
      text(ctx, "CRÉDITOS", 128, 47, 7, "gold", "center", null);
      const people = [
        "YURI M. M. GUIMARÃES  |  ARTE",
        "FELIPE MARQUES LOPES  |  PROGRAMAÇÃO",
        "EDER LUIS BERNADES  |  PROGRAMAÇÃO",
        "ANA PAULA ACÁCIO DA SILVA  |  HISTÓRIA",
        "JULIA DE PAULA FREITAS  |  HISTÓRIA",
      ];
      people.forEach((line, index) => text(ctx, line, 128, 62 + index * 10, 3, "bone", "center", null));
      text(ctx, "TRILHAS CC0  |  OPEN GAME ART", 128, 116, 3, "gold", "center", null);
      const track = MUSIC_TRACKS[this.creditsOffset % MUSIC_TRACKS.length];
      if (track) text(ctx, `${track.name} - ${track.author}`, 128, 124, 3, "ash", "center", null);
      text(ctx, "↓ MAIS TRILHAS   ESC: VOLTAR", 128, 133, 3, "ghost", "center", null);
    } else {
      text(ctx, "OBRIGADO POR JOGAR", 128, 63, 6, "gold", "center", null);
      text(ctx, "PODE FECHAR ESTA ABA", 128, 83, 4, "bone", "center", null);
      text(ctx, "ESC: VOLTAR AO MENU", 128, 111, 4, "ghost", "center", null);
    }
  }
}
