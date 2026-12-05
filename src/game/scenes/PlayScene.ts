import { GAME_H, GAME_W } from "../config";
import { drawDungeon, drawDungeonForeground } from "../dungeon";
import type { Game } from "../engine";
import { Input } from "../input";
import { Player } from "../entities/Player";
import { PAL } from "../palette";
import { text } from "../text";
import type { Scene } from "./Scene";
import { playMusic } from "../music";
import { SCENERIES } from "../scenery";
import { freshSave, loadSave, saveCampaign, missionNow, MAIN_MISSIONS, SIDE_MISSIONS, MAPS, finishMainMission, finishSideMission, type CampaignSave } from "../campaign";

const PHONE_APPS = ["CÂMERA", "LIGAÇÕES", "SMS/MISSÕES", "BANCO"] as const;

export class PlayScene implements Scene {
  player = new Player(113, 101);
  private phoneOpen = false;
  private selectedApp = 0;
  private activeApp = -1;
  private cameraCanvas = document.createElement("canvas");
  private cameraPhoto: HTMLCanvasElement | null = null;

  constructor() {
    this.cameraCanvas.width = GAME_W;
    this.cameraCanvas.height = GAME_H;
  }

  update(dt: number, game: Game) {
    playMusic("dungeon");
    if (Input.justPressed("phone")) {
      this.phoneOpen = !this.phoneOpen;
      this.activeApp = -1;
      return;
    }
    const pointer = Input.takePointer();
    if (pointer && !this.phoneOpen && pointer.x >= 193 && pointer.y <= 18) {
      this.phoneOpen = true;
      return;
    }
    if (pointer && this.phoneOpen && this.activeApp < 0 && pointer.x >= 76 && pointer.x <= 180) {
      const app = Math.floor((pointer.y - 39) / 16);
      if (app >= 0 && app < PHONE_APPS.length) {
        this.selectedApp = app;
        this.activeApp = app;
        return;
      }
    }
    if (pointer && this.phoneOpen && this.activeApp >= 0 && pointer.y >= 101) {
      if (this.activeApp === 0) this.takePhoto(game.time);
      else this.activeApp = -1;
      return;
    }
    if (this.phoneOpen) {
      if (this.activeApp >= 0) {
        if (Input.justPressed("back")) this.activeApp = -1;
        else if (Input.justPressed("start")) {
          if (this.activeApp === 0) this.takePhoto(game.time);
          else this.activeApp = -1;
        }
      } else if (Input.justPressed("back")) {
        this.phoneOpen = false;
      } else {
        if (Input.justPressed("up") || Input.justPressed("left")) {
          this.selectedApp = (this.selectedApp + PHONE_APPS.length - 1) % PHONE_APPS.length;
        }
        if (Input.justPressed("down") || Input.justPressed("right")) {
          this.selectedApp = (this.selectedApp + 1) % PHONE_APPS.length;
        }
        if (Input.justPressed("start")) this.activeApp = this.selectedApp;
      }
      return;
    }
    this.player.update(dt);
  }

  private renderCamera(time: number) {
    const ctx = this.cameraCanvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    drawDungeon(ctx, time);
    this.player.draw(ctx, time);
    drawDungeonForeground(ctx);
  }

  private takePhoto(time: number) {
    this.renderCamera(time);
    const photo = document.createElement("canvas");
    photo.width = GAME_W;
    photo.height = GAME_H;
    const ctx = photo.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.cameraCanvas, 0, 0);
    this.cameraPhoto = photo;
  }

  draw(ctx: CanvasRenderingContext2D, game: Game) {
    drawDungeon(ctx, game.time);
    this.player.draw(ctx, game.time);
    drawDungeonForeground(ctx);
    if (this.phoneOpen) this.drawPhone(ctx, game.time);
    else {
      ctx.fillStyle = PAL.black; ctx.fillRect(195, 4, 56, 14);
      ctx.fillStyle = PAL.ash; ctx.fillRect(193, 2, 56, 14);
      text(ctx, "E: CELULAR", 221, 6, 5, "black", "center", null);
    }
  }

  private drawAppIcon(ctx: CanvasRenderingContext2D, index: number, x: number, y: number, selected: boolean) {
    const ink = selected ? PAL.gold : PAL.ash;
    const shade = selected ? PAL.black : PAL.plum;
    ctx.fillStyle = shade; ctx.fillRect(x, y, 12, 10);
    ctx.fillStyle = ink;
    if (index === 0) { // câmera
      ctx.fillRect(x + 1, y + 2, 10, 7); ctx.fillRect(x + 3, y, 4, 2);
      ctx.fillStyle = shade; ctx.fillRect(x + 5, y + 4, 3, 3);
    } else if (index === 1) { // telefone
      ctx.fillRect(x + 2, y + 1, 2, 3); ctx.fillRect(x + 8, y + 6, 2, 3);
      ctx.fillRect(x + 3, y + 2, 2, 2); ctx.fillRect(x + 7, y + 6, 2, 2);
      ctx.fillRect(x + 4, y + 3, 4, 3);
    } else if (index === 2) { // mensagem
      ctx.fillRect(x + 1, y + 1, 10, 7); ctx.fillRect(x + 3, y + 8, 2, 2);
      ctx.fillStyle = shade; ctx.fillRect(x + 3, y + 4, 1, 1); ctx.fillRect(x + 6, y + 4, 1, 1); ctx.fillRect(x + 9, y + 4, 1, 1);
    } else { // banco
      ctx.fillRect(x + 1, y + 1, 10, 2); ctx.fillRect(x + 2, y + 3, 8, 1);
      ctx.fillRect(x + 2, y + 4, 2, 4); ctx.fillRect(x + 5, y + 4, 2, 4); ctx.fillRect(x + 8, y + 4, 2, 4);
      ctx.fillRect(x + 1, y + 8, 10, 1);
    }
  }

  private drawPhone(ctx: CanvasRenderingContext2D, time: number) {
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
      text(ctx, "JORDAN  |  09:41", 128, 32, 4, "ash");
      PHONE_APPS.forEach((app, index) => {
        const y = 39 + index * 16;
        const selected = index === this.selectedApp;
        ctx.fillStyle = selected ? PAL.moss : PAL.night; ctx.fillRect(76, y, 104, 14);
        ctx.fillStyle = selected ? PAL.gold : PAL.stone;
        ctx.fillRect(76, y, 104, 1); ctx.fillRect(76, y + 13, 104, 1);
        if (selected) { ctx.fillRect(76, y, 1, 14); ctx.fillRect(179, y, 1, 14); }
        this.drawAppIcon(ctx, index, 80, y + 2, selected);
        text(ctx, app, 98, y + 4, 5, selected ? "bone" : "ash", "left", null);
      });
      text(ctx, "A: ABRIR   E: FECHAR", 128, 108, 4, "ghost");
      return;
    }

    const title = PHONE_APPS[this.activeApp];
    if (title) text(ctx, title, 128, 25, 5, "gold");
    ctx.fillStyle = PAL.plum; ctx.fillRect(78, 35, 100, 1);
    if (this.activeApp === 0) {
      this.renderCamera(time);
      ctx.fillStyle = PAL.stone; ctx.fillRect(77, 39, 102, 61);
      ctx.fillStyle = PAL.black; ctx.fillRect(79, 41, 98, 57);
      ctx.fillStyle = PAL.gold; ctx.fillRect(84, 45, 6, 1); ctx.fillRect(84, 45, 1, 6);
      ctx.fillRect(166, 45, 6, 1); ctx.fillRect(171, 45, 1, 6);
      ctx.fillRect(84, 92, 6, 1); ctx.fillRect(84, 87, 1, 6);
      ctx.fillRect(166, 92, 6, 1); ctx.fillRect(171, 87, 1, 6);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.cameraPhoto ?? this.cameraCanvas, 80, 42, 96, 54);
      text(ctx, this.cameraPhoto ? "FOTO SALVA" : "VISOR DO CENÁRIO", 128, 102, 4, "bone");
      text(ctx, "A: FOTOGRAFAR   E: FECHAR", 128, 111, 4, "ghost");
    } else if (this.activeApp === 1) {
      text(ctx, "CONTATOS", 128, 48, 6, "bone");
      text(ctx, "Nenhum contato", 128, 66, 5, "ash");
      text(ctx, "salvo ainda.", 128, 77, 5, "ash");
      text(ctx, "E: VOLTAR", 128, 108, 5, "ghost");
    } else if (this.activeApp === 2) {
      text(ctx, "OBJETIVO ATUAL", 128, 45, 5, "bone");
      text(ctx, "Vá atrás do fugitivo.", 128, 60, 5, "gold");
      text(ctx, "Ele está por perto.", 128, 71, 5, "ash");
      text(ctx, "Mensagens e diálogos", 128, 84, 4, "ash");
      text(ctx, "aparecem aqui.", 128, 93, 4, "ash");
      text(ctx, "E: VOLTAR", 128, 108, 5, "ghost");
    } else {
      text(ctx, "SALDO DISPONÍVEL", 128, 48, 5, "bone");
      ctx.fillStyle = PAL.plum; ctx.fillRect(82, 66, 92, 24);
      ctx.fillStyle = PAL.gold; ctx.fillRect(82, 66, 2, 24);
      text(ctx, "R$ 10.000,00", 128, 73, 6, "gold");
      text(ctx, "HISTÓRICO VAZIO", 128, 96, 4, "ash");
      text(ctx, "E: VOLTAR", 128, 108, 5, "ghost");
    }
  }
}\n  private drawTalk(ctx: CanvasRenderingContext2D) { const m=this.currentMission(); ctx.fillStyle="rgba(8,7,16,.95)";ctx.fillRect(8,82,240,59);ctx.fillStyle=PAL.ghost;ctx.fillRect(8,82,240,2);text(ctx,(m?.contact??"CONTATO").toUpperCase(),16,88,4,"gold","left",null);text(ctx,(m?.objective??"A conversa terminou.").slice(0,48),16,100,3,"bone","left",null);if(this.selectedMission===0&&this.state.introDone){const choices=["DISCRETO","FAMÍLIA","AGRESSIVO"];text(ctx,"RESPOSTA: "+choices[this.choice],16,111,3,"gold","left",null);text(ctx,"← / → ESCOLHER",16,119,2,"ash","left",null);}text(ctx,"ENTER / A: CONFIRMAR  ESC: VOLTAR",16,132,3,"ghost","left",null); }\n  private drawEnding(ctx:CanvasRenderingContext2D){ctx.fillStyle="rgba(8,7,16,.96)";ctx.fillRect(12,38,232,69);ctx.fillStyle=PAL.gold;ctx.fillRect(12,38,232,2);text(ctx,this.ending??"",128,52,7,"gold");text(ctx,this.ending==="IMPÉRIO"?"O negócio atravessa fronteiras.":"A investigação revela o esquema.",128,70,3,"bone");text(ctx,"Final definido pelas suas escolhas.",128,83,3,"ash");text(ctx,"ENTER: CONTINUAR",128,96,3,"ghost");}\n