import { GAME_H, GAME_W } from "../config";
import type { Game } from "../engine";
import { Input } from "../input";
import { PAL } from "../palette";
import { text } from "../text";
import { playMusic, MUSIC_TRACKS } from "../music";
import { getSettings, updateSettings, keyName } from "../settings";
import type { GameSettings, SettingAction } from "../settings";
import { playSfx } from "../sfx";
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
  private creditsOffset = 0;
  private optionSection = -1;
  private optionsCursor = 0;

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
        if (this.optionSection < 0 && pointer.y >= 57 && pointer.y < 127 && pointer.x >= 40 && pointer.x <= 216) {
          this.optionSection = Math.max(0, Math.min(4, Math.floor((pointer.y - 57) / 14)));
          this.optionsCursor = 0; return;
        }
        if (this.optionSection >= 0 && pointer.y >= 60 && pointer.y < 119 && pointer.x >= 38 && pointer.x <= 218) {
          const rows = this.optionRows();
          this.optionsCursor = Math.max(0, Math.min(rows.length - 1, Math.floor((pointer.y - 60) / 13)));
          const row = rows[this.optionsCursor]!;
          if (row.adjust) row.adjust(pointer.x < 128 ? -1 : 1); else row.activate?.();
          return;
        }
        if (this.optionSection >= 0 && pointer.y >= 120 && pointer.x < 128) { this.optionSection = -1; return; }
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
      playSfx("navigate");
      this.selected = (this.selected + (Input.justPressed("down") ? 1 : ITEMS.length - 1)) % ITEMS.length;
      return;
    }
    if (this.page === "play") {
      if (Input.justPressed("up") || Input.justPressed("down")) { playSfx("navigate"); this.playSelected = 1 - this.playSelected; }
      if (Input.justPressed("start")) this.startSelected(game);
      return;
    }
    if (this.page === "options") {
      if (Input.isRemapping()) return;
      if (Input.justPressed("back")) { if (this.optionSection >= 0) this.optionSection = -1; else this.page = "main"; return; }
      if (this.optionSection < 0) {
        if (Input.justPressed("up")) { playSfx("navigate"); this.selected = (this.selected + 4) % 5; }
        if (Input.justPressed("down")) { playSfx("navigate"); this.selected = (this.selected + 1) % 5; }
        if (Input.justPressed("start")) { this.optionSection = this.selected; this.optionsCursor = 0; }
      } else {
        const rows = this.optionRows();
        if (Input.justPressed("up")) { playSfx("navigate"); this.optionsCursor = (this.optionsCursor + rows.length - 1) % rows.length; }
        if (Input.justPressed("down")) { playSfx("navigate"); this.optionsCursor = (this.optionsCursor + 1) % rows.length; }
        const row = rows[this.optionsCursor];
        if (row?.adjust && Input.justPressed("left")) row.adjust(-1);
        else if (row?.adjust && Input.justPressed("right")) row.adjust(1);
        else if (row?.activate && Input.justPressed("start")) row.activate();
      }
      return;
    }
    if (Input.justPressed("back")) {
      if (this.page !== "main") this.page = "main";
      return;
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
      else if (this.selected === 1) { this.page = "options"; this.selected = 0; this.optionSection = -1; }
      else if (this.selected === 2) this.page = "credits";
      else { this.page = "exit"; if (typeof window !== "undefined") window.close(); }
      return;
    }
    if (this.page === "play") {
      playMusic("haunted"); game.setScene(new ButcherScene());
      return;
    }
    if (this.page === "options") { this.optionSection = this.selected; this.optionsCursor = 0; return; }
    if (this.page === "exit") this.page = "main";
  }

  private optionRows(): {label:string;value:string;adjust?:(dir:number)=>void;activate?:()=>void}[] {
    const s=getSettings(),pct=(v:number)=>Math.round(v)+"%";
    const range=(key:"masterVolume"|"musicVolume"|"sfxVolume"|"touchSensitivity",label:string,step=5)=>({label,value:pct(s[key]),adjust:(dir:number)=>updateSettings({[key]:Math.max(0,Math.min(100,s[key]+step*dir))})});
    const toggle=(label:string,key:"scanlines"|"screenShake"|"dynamicLighting"|"muteOnBlur"|"highContrast"|"reduceFlashes"|"pixelPerfectCamera")=>({label,value:s[key]?"ATIVO":"DESATIVADO",activate:()=>updateSettings({[key]:!s[key]} as Partial<GameSettings>)});
    if(this.optionSection===0)return [
      {label:"MODO DE TELA",value:document.fullscreenElement?"TELA CHEIA":"JANELA",activate:()=>{if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{});else void document.documentElement.requestFullscreen?.().catch(()=>{});}},
      {label:"ESCALA DA JANELA",value:s.integerScale?"INTEIRA":"AJUSTAR",activate:()=>updateSettings({integerScale:!s.integerScale})},
      {label:"FILTRO DE IMAGEM",value:s.textureFilter==="pixelado"?"PIXELADO":"SUAVE",activate:()=>updateSettings({textureFilter:s.textureFilter==="pixelado"?"suave":"pixelado"})},
      toggle("LINHAS DE TELA","scanlines"),toggle("TREMOR DE TELA","screenShake"),toggle("LUZ DINÂMICA","dynamicLighting"),
      {label:"PROPORÇÃO",value:"16:9 • PADRÃO DO JOGO"},
    ];
    if(this.optionSection===1)return [
      range("masterVolume","VOLUME GERAL"),range("musicVolume","VOLUME DA MÚSICA"),{label:"VOLUME DE EFEITOS",value:pct(s.sfxVolume),adjust:(dir:number)=>updateSettings({sfxVolume:Math.max(0,Math.min(100,s.sfxVolume+5*dir))})},
      toggle("MUTAR AO TROCAR DE ABA","muteOnBlur"),
    ];
    if(this.optionSection===2){
      const actions:[SettingAction,string][]=[["up","SUBIR"],["down","DESCER"],["left","ESQUERDA"],["right","DIREITA"],["start","CONFIRMAR"],["back","VOLTAR"],["interact","INTERAGIR"],["phone","CELULAR"],["inventory","MOCHILA"]];
      return [...actions.map(([action,label])=>({label,value:Input.isRemapping()&&this.optionsCursor===actions.findIndex(([a])=>a===action)?"PRESSIONE UMA TECLA":(action==="inventory"?keyName(s.bindings[action])+"/U":keyName(s.bindings[action])),activate:()=>Input.beginRemap(action)})),range("touchSensitivity","SENSIBILIDADE DO TOQUE",5),{label:"BOTÕES NO CELULAR",value:"FIXOS"}];
    }
    if(this.optionSection===3)return [
      {label:"TAMANHO DO TEXTO",value:s.fontScale+"%",activate:()=>updateSettings({fontScale:s.fontScale===100?120:100})},
      toggle("ALTO CONTRASTE","highContrast"),toggle("REDUZIR FLASHES","reduceFlashes"),
      {label:"VIBRAÇÃO",value:"INDISPONÍVEL"},
    ];
    return [
      toggle("CÂMERA PIXEL PERFECT","pixelPerfectCamera"),
      {label:"RESOLUÇÃO INTERNA",value:"256 × 144 • PPU FIXO"},
      {label:"TEXTURA",value:s.textureFilter==="pixelado"?"NEAREST • NÍTIDA":"SUAVE • BILINEAR"},
      {label:"COMPRESSÃO DE TEXTURA",value:"DESATIVADA"},
    ];
  }

  private drawOptions(ctx:CanvasRenderingContext2D){
    const sections=["VÍDEO E VISUAL","ÁUDIO","CONTROLES","ACESSIBILIDADE","AVANÇADO"];
    text(ctx,"OPÇÕES",128,48,7,"gold","center",null);
    if(this.optionSection<0){
      sections.forEach((name,i)=>{const y=58+i*14,active=i===this.selected;ctx.fillStyle=active?PAL.moss:PAL.plum;ctx.fillRect(43,y,170,11);ctx.fillStyle=active?PAL.gold:PAL.violet;ctx.fillRect(43,y,170,1);text(ctx,name,128,y+2,4,active?"bone":"ash","center",null);});
      text(ctx,"↑ / ↓ NAVEGAR   ENTER ABRIR",128,130,3,"ghost","center",null);
      return;
    }
    text(ctx,sections[this.optionSection]??"OPÇÕES",128,56,4,"bone","center",null);
    const rows=this.optionRows(),start=Math.max(0,Math.min(rows.length-4,this.optionsCursor-2));
    rows.slice(start,start+4).forEach((row,index)=>{const rowIndex=start+index,y=64+index*13,active=rowIndex===this.optionsCursor;ctx.fillStyle=active?PAL.moss:PAL.night;ctx.fillRect(39,y,178,11);if(active){ctx.fillStyle=PAL.gold;ctx.fillRect(39,y,2,11);}text(ctx,row.label,44,y+2,3,active?"bone":"ash","left",null);text(ctx,row.value,212,y+2,3,active?"gold":"ghost","right",null);});
    text(ctx,Input.isRemapping()?"PRESSIONE A NOVA TECLA  •  ESC CANCELA":"← / → AJUSTAR   ENTER ALTERAR",128,120,3,"ghost","center",null);
    text(ctx,"ESC: VOLTAR",128,131,3,"ghost","center",null);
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
      this.drawOptions(ctx);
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
