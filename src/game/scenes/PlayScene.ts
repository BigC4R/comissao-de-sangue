import { GAME_H, GAME_W } from "../config";
import { drawDungeon, drawDungeonForeground, drawDungeonContinuation } from "../dungeon";
import type { Game } from "../engine";
import { Input } from "../input";
import { Player } from "../entities/Player";
import { CHARACTERS } from "../characters/roster";
import { chibiFrame, FRAME_H, FRAME_W } from "../characters/chibi";
import { MAP_EXITS, WORLD_SCREENS, WORLD_WIDTH } from "../world";
import { drawParallaxLayers, drawZoneCrossfade, drawZoneDetails } from "../worldZones";
import { PAL } from "../palette";
import { text } from "../text";
import type { Scene } from "./Scene";
import { playMusic } from "../music";
import { MainMenuScene } from "./MainMenuScene";
import { BattleScene } from "./BattleScene";
import { SCENERIES } from "../scenery";
import { drawBomJesusContinuation } from "../scenery/bomJesus";
import { freshSave, loadSave, saveCampaign, missionNow, MAIN_MISSIONS, SIDE_MISSIONS, MAPS, finishMainMission, finishSideMission, type CampaignSave } from "../campaign";
import { getSettings } from "../settings";
import { playSfx } from "../sfx";

const PHONE_APPS = ["CÂMERA", "LIGAÇÕES", "SMS/MISSÕES", "BANCO"] as const;

export class PlayScene implements Scene {
  player: Player;
  private talking = false;
  private talkSlide=0;
  private choice = 0;
  private state: CampaignSave;
  private ending: string | null = null;
  private phoneOpen = false;
  private selectedApp = 0;
  private activeApp = -1;
  private selectedMission = 0;
  private missionListTab=0;
  private missionDetailsOpen=false;
  private missionListCursor=0;
  private selectedContact = 0;
  private callMessage = "";
  private cameraCanvas = document.createElement("canvas");
  private cameraPhoto: HTMLCanvasElement | null = null;
  private saveTimer=0;
  private cameraX=0;
  private fadeTimer=0;
  private readonly transitionDuration=.54;
  private pendingMap: CampaignSave["map"] | null=null;
  private entrySide: "left"|"right"="left";
  private bagOpen=false;
  private pauseOpen=false;
  private pauseSelection=0;
  private caboBattleDone=false;

  constructor(state: CampaignSave = loadSave() ?? freshSave()) {
    this.state=state; this.caboBattleDone=state.messages.includes("Cabo Rangel: tutorial concluído."); this.player=new Player(state.x,state.y); this.cameraX=Math.max(0,Math.min(WORLD_WIDTH-GAME_W,state.x-GAME_W/2));
    this.cameraCanvas.width = GAME_W;
    this.cameraCanvas.height = GAME_H;
  }

  update(dt: number, game: Game) {
    playMusic(this.state.suspicion > 65 ? "creepy" : "dungeon");
    this.saveTimer+=dt; if(this.saveTimer>=3){this.persist();this.saveTimer=0;}
    if(this.fadeTimer>0){this.fadeTimer=Math.max(0,this.fadeTimer-dt);if(this.pendingMap&&this.fadeTimer<=this.transitionDuration/2){this.state.map=this.pendingMap;this.player.x=this.entrySide==="left"?12:WORLD_WIDTH-FRAME_W-12;this.player.y=101;this.cameraX=this.entrySide==="left"?0:WORLD_WIDTH-GAME_W;this.state.x=this.player.x;this.state.y=this.player.y;this.state.timeOfDay=this.state.map==="ufv"||this.state.map==="cenac"?"dia":this.state.map==="santa-rita"||this.state.map==="onibus"?"fim-de-tarde":this.state.map==="fundao"?"anoitecer":"noite";this.pendingMap=null;this.persist();}return;}
    if (Input.justPressed("phone") && !this.pauseOpen && !this.talking && !this.ending && !this.bagOpen) {
      this.phoneOpen = !this.phoneOpen;
      this.activeApp = -1;
      return;
    }
    if(Input.justPressed("inventory")){if(this.bagOpen)this.bagOpen=false;else if(!this.phoneOpen&&!this.pauseOpen&&!this.talking&&!this.ending)this.bagOpen=true;return;}
    if(this.bagOpen){if(Input.justPressed("back"))this.bagOpen=false;return;}
    const pointer = Input.takePointer();
    if (pointer && !this.phoneOpen && !this.bagOpen && !this.pauseOpen && !this.talking && !this.ending && pointer.x >= 176 && pointer.x <= 254 && pointer.y <= 23) {
      this.phoneOpen = true;
      this.activeApp = -1;
      return;
    }
    if (pointer && this.phoneOpen) {
      if (pointer.x < 57 || pointer.x > 199 || pointer.y < 5 || pointer.y > 139) {
        this.phoneOpen = false;
        this.activeApp = -1;
        return;
      }
      if (this.activeApp < 0 && pointer.x >= 76 && pointer.x <= 180 && pointer.y >= 39 && pointer.y < 103) {
        const app = Math.floor((pointer.y - 39) / 16);
        if (app >= 0 && app < PHONE_APPS.length) { this.selectedApp = app; this.activeApp = app; }
        return;
      }
      if (this.activeApp === 0 && pointer.x >= 76 && pointer.x <= 180 && pointer.y >= 39 && pointer.y <= 117) {
        this.takePhoto(game.time);
        return;
      }
      if (this.activeApp === 1) {
        const visibleContacts = this.state.contacts.slice(-5);
        if (pointer.x >= 76 && pointer.x <= 180 && pointer.y >= 53 && pointer.y < 96) {
          this.selectedContact = Math.max(0, Math.min(visibleContacts.length - 1, Math.floor((pointer.y - 53) / 8)));
          return;
        }
        if (pointer.y >= 99 && pointer.y <= 108) {
          const contact = visibleContacts[this.selectedContact];
          this.callMessage = "Chamando " + (contact ?? "contato") + "...";
          if (contact) this.state.messages.unshift("Ligação iniciada para " + contact + ".");
          this.persist();
          return;
        }
        if (pointer.y >= 109) { this.activeApp = -1; return; }
      }
      if (this.activeApp === 2) {
        const missions = this.missionListTab === 0 ? MAIN_MISSIONS : SIDE_MISSIONS;
        if (!this.missionDetailsOpen && pointer.x >= 73 && pointer.x <= 183 && pointer.y >= 52 && pointer.y < 106) {
          const start = Math.max(0, Math.min(missions.length - 6, this.missionListCursor - 2));
          this.missionListCursor = Math.min(missions.length - 1, start + Math.floor((pointer.y - 52) / 9));
          this.missionDetailsOpen = true;
          return;
        }
        if (this.missionDetailsOpen && pointer.y >= 109 && pointer.y <= 122) {
          this.selectedMission = this.missionListTab === 0 ? 0 : this.missionListCursor + 1;
          return;
        }
        if (pointer.y >= 123) { this.missionDetailsOpen = false; return; }
      }
      if (pointer.y >= 101) { this.activeApp = -1; return; }
      return;
    }
    if (this.phoneOpen) {
      if (this.activeApp >= 0) {
        if (Input.justPressed("back")) { if(this.activeApp===2&&this.missionDetailsOpen)this.missionDetailsOpen=false;else this.activeApp = -1; }
        else if (this.activeApp === 1 && (Input.justPressed("up") || Input.justPressed("left"))) this.selectedContact=(this.selectedContact+Math.max(1,Math.min(5,this.state.contacts.length))-1)%Math.max(1,Math.min(5,this.state.contacts.length));
        else if (this.activeApp === 1 && (Input.justPressed("down") || Input.justPressed("right"))) this.selectedContact=(this.selectedContact+1)%Math.max(1,Math.min(5,this.state.contacts.length));
        else if (this.activeApp === 1 && Input.justPressed("start")) { const contact=this.state.contacts[this.selectedContact]; this.callMessage="Chamando "+(contact??"contato")+"..."; if(contact)this.state.messages.unshift("Ligação iniciada para "+contact+"."); this.persist(); }
        else if (this.activeApp === 2 && !this.missionDetailsOpen && Input.justPressed("up")) this.missionListCursor=Math.max(0,this.missionListCursor-1);
        else if (this.activeApp === 2 && !this.missionDetailsOpen && Input.justPressed("down")) this.missionListCursor=Math.min((this.missionListTab===0?MAIN_MISSIONS:SIDE_MISSIONS).length-1,this.missionListCursor+1);
        else if (this.activeApp === 2 && !this.missionDetailsOpen && (Input.justPressed("left")||Input.justPressed("right"))) { this.missionListTab=1-this.missionListTab; this.missionListCursor=0; }
        else if (this.activeApp === 2 && Input.justPressed("start")) { if(this.missionDetailsOpen)this.selectedMission=this.missionListTab===0?0:this.missionListCursor+1;else this.missionDetailsOpen=true; }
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
    if (this.ending) { if (Input.justPressed("start") || Input.justPressed("back")) this.ending=null; return; }
    if (this.talking) {
      const responseOptions=this.currentMission()?.responseOptions??[]; if(responseOptions.length>1&&(Input.justPressed("left")||Input.justPressed("right"))) this.choice=(this.choice+1)%responseOptions.length;
      if (Input.justPressed("back")) this.talking=false;
      else if (Input.justPressed("start") || Input.justPressed("interact")) this.resolveTalk();
      return;
    }
    if (this.pauseOpen) {
      if (Input.justPressed("back")) { this.pauseOpen=false; return; }
      if (Input.justPressed("up") || Input.justPressed("down")) this.pauseSelection=1-this.pauseSelection;
      if (Input.justPressed("start")) {
        if (this.pauseSelection===0) this.pauseOpen=false;
        else { this.persist(); game.setScene(new MainMenuScene()); }
      }
      return;
    }
    if (Input.justPressed("back")) { this.pauseOpen=true; this.pauseSelection=0; this.persist(); return; }
    const mission=this.currentMission();
    const confirm=Input.justPressed("interact")||Input.justPressed("start");
    this.player.update(dt,this.state.map);
    const near=(x:number)=>Math.abs(this.player.x-x)<24&&this.player.y>=96;
    const encounters=[
      {map:"bom-jesus",x:190,unlock:this.state.introDone,name:"CABO RANGEL",sprite:"policial",boss:false,phases:1,mark:"Cabo Rangel: tutorial concluído.",question:"Cabo Rangel: Pode explicar estas entregas?",responses:["MOSTRAR DOCUMENTOS","PEDIR MAIS PRAZO","OBSERVAR"]},
      {map:"fundao",x:410,unlock:this.state.mainIndex>=2,name:"TCHACO",sprite:"tchaco",boss:false,phases:1,mark:"Tchaco: negociação concluída.",question:"Tchaco: Vai confirmar o pedido da seita?",responses:["CONFIRMAR PEDIDO","NEGOCIAR VOLUME","OBSERVAR"]},
      {map:"cenac",x:410,unlock:this.state.mainIndex>=6,name:"WENDELL",sprite:"wendell",boss:true,phases:2,mark:"Wendell: chefe derrotado.",question:"Wendell: Ainda confia no nosso acordo?",responses:["ACEITAR PARCERIA","EXIGIR GARANTIAS","QUESTIONAR WENDELL"]},
      {map:"fundao",x:690,unlock:this.state.mainIndex>=8,name:"IRMÃO BENÍCIO",sprite:"benicio",boss:true,phases:3,mark:"Irmão Benício: chefe derrotado.",question:"Irmão Benício: Está pronto para selar o contrato?",responses:["FALAR DO CONTRATO","QUESTIONAR O PEDIDO","OBSERVAR O BENÍCIO"]},
    ] as const;
    const encounter=encounters.find(e=>this.state.map===e.map&&e.unlock&&!this.state.messages.includes(e.mark)&&near(e.x));
    if(encounter){
      game.setScene(new BattleScene(this.state,(save)=>{saveCampaign(save);return new PlayScene(save);},{name:encounter.name,spriteId:encounter.sprite,boss:encounter.boss,phases:encounter.phases,question:encounter.question,responses:[...encounter.responses],completionMark:encounter.mark}));
      return;
    }
    const spots:Record<string,{map:string;x:number}>={"Neide":{map:"santo-antonio",x:145},"Seu Osvaldo":{map:"bom-jesus",x:330},"Profª Sônia":{map:"ufv",x:285},"Tchaco":{map:"fundao",x:410},"Tião":{map:"onibus",x:145},"Dona Fia":{map:"santa-rita",x:155},"Bia":{map:"ufv",x:610},"Wendell":{map:"cenac",x:410},"Betão":{map:"santa-rita",x:410},"Sr. Medeiros":{map:"fundao",x:550},"Seu Zé":{map:"bom-jesus",x:210},"Marlene":{map:"ufv",x:450},"Delegada Helena":{map:"bom-jesus",x:610}};
    const talkSpot=mission?spots[mission.contact]:undefined;
    if(confirm&&mission&&talkSpot&&this.state.map===talkSpot.map&&near(talkSpot.x)){this.talking=true;this.talkSlide=0;this.choice=0;return;}
    const exits=MAP_EXITS[this.state.map];
    if(this.player.x>=WORLD_WIDTH-FRAME_W-1&&exits?.right){this.beginTransition(exits.right,"left",game);return;}
    if(this.player.x<=1&&exits?.left){this.beginTransition(exits.left,"right",game);return;}
    const localX=this.player.x%GAME_W;
    if(this.state.map==="santa-rita"&&localX>=140&&localX<=165&&this.player.y<=106&&(Input.held("up")||Input.justPressed("interact"))){this.beginTransition("fundao","left",game);return;}
    if(this.state.map==="santa-rita"&&localX>=205&&localX<=240&&this.player.y<=110&&Input.justPressed("interact")){this.beginTransition("centro","left",game);return;}
    if(this.state.map==="santa-rita"&&localX>=140&&localX<=165&&this.player.y>=GAME_H-FRAME_H&&Input.held("down")){this.beginTransition("onibus","left",game);return;}
    if(this.state.map==="ufv"&&localX>=168&&localX<=190&&this.player.y<=106&&(Input.held("up")||Input.justPressed("interact"))){this.beginTransition("cenac","left",game);return;}
    if(this.state.map==="ufv"&&localX>=22&&localX<=48&&this.player.y<=110&&Input.justPressed("interact")){this.beginTransition("quatro-pilastras","left",game);return;}
    this.state.x=this.player.x; this.state.y=this.player.y; this.updateCamera(dt);
  }

  private currentMission() { if(this.selectedMission===0)return missionNow(this.state);const side=SIDE_MISSIONS[this.selectedMission-1]??null;return side&&this.state.completedSide.includes(side.title)?null:side; }
  private updateCamera(dt:number){const left=this.cameraX+GAME_W*.38,right=this.cameraX+GAME_W*.62;let target=this.cameraX;if(this.player.x<left)target=this.player.x-GAME_W*.38;else if(this.player.x>right)target=this.player.x-GAME_W*.62;this.cameraX=Math.max(0,Math.min(WORLD_WIDTH-GAME_W,this.cameraX+(target-this.cameraX)*Math.min(1,dt*8)));}
  private beginTransition(map:CampaignSave["map"],side:"left"|"right",_game:Game){playSfx("transition");this.pendingMap=map;this.entrySide=side;this.fadeTimer=this.transitionDuration;this.persist();}
  private persist() { this.state.x=this.player.x; this.state.y=this.player.y; saveCampaign(this.state); }
  private resolveTalk() {
    const mission=this.currentMission(); if(!mission){this.talking=false;return;}
    if(this.selectedMission>0){const side=SIDE_MISSIONS[this.selectedMission-1]!;if(!this.state.completedSide.includes(side.title)){const answer=side.responseOptions?.[this.choice]??side.responseOptions?.[0]??"ACEITAR";this.state.choices[side.title]=answer;finishSideMission(this.state,side);this.state.contacts=Array.from(new Set([...this.state.contacts,mission.contact]));this.state.messages.unshift(mission.contact+": "+answer+".");}this.talking=false;this.persist();return;}
    if(!this.state.introDone){this.state.introDone=true;this.state.mainIndex=0;this.state.contacts=Array.from(new Set([...this.state.contacts,"Neide",MAIN_MISSIONS[0]!.contact]));this.state.messages.unshift("Neide: Eu conheço os seus livros.");this.talking=false;this.persist();return;}
    const answer=mission.responseOptions?.[this.choice]??mission.responseOptions?.[0]??"ACEITAR";finishMainMission(this.state,answer);this.state.contacts=Array.from(new Set([...this.state.contacts,mission.contact]));this.state.messages.unshift(mission.contact+": "+answer+".");
    if(this.state.completedMain.length>=10)this.ending=this.state.suspicion<55&&this.state.money>=18000?"IMPÉRIO":"A QUEDA";this.talking=false;this.persist();
  }

  private renderCamera(time: number) {
    const ctx=this.cameraCanvas.getContext("2d"); if(!ctx)return; ctx.imageSmoothingEnabled=false; this.drawWorld(ctx,time,true);
  }

  private takePhoto(time: number) {
    playSfx("camera");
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
    const map=MAPS[this.state.map];
    this.drawWorld(ctx,game.time,true);
    ctx.fillStyle=PAL.black;ctx.fillRect(2,2,Math.min(180,GAME_W-4),12);text(ctx,this.state.map==="santo-antonio"?"CANTINHO DO CÉU":this.state.map==="bom-jesus"?"BJ":map.name,6,5,3,"bone","left",null);
    if (this.phoneOpen) this.drawPhone(ctx, game.time);
    else {
      ctx.fillStyle = PAL.black; ctx.fillRect(177, 5, 77, 18);
      ctx.fillStyle = PAL.plum; ctx.fillRect(175, 3, 77, 18);
      ctx.fillStyle = PAL.gold; ctx.fillRect(175, 3, 77, 1); ctx.fillRect(175, 20, 77, 1);
      ctx.fillStyle = PAL.moss; ctx.fillRect(177, 5, 73, 14);
      text(ctx, "E  CELULAR", 213, 9, 6, "bone", "center", null);
      const mission=this.currentMission(); if(mission){ctx.fillStyle=PAL.black;ctx.fillRect(3,126,Math.min(220,GAME_W-6),15);text(ctx,this.state.map===mission.map?"F: CONVERSAR COM "+mission.contact.toUpperCase():"SIGA PARA: "+MAPS[mission.map].name.split(" • ")[0],7,130,3,"gold","left",null);}
      const localX=this.player.x%GAME_W;
      const route=this.state.map==="santa-rita"&&localX>=130&&localX<=170?"↑ / E: ESTRADA DO FUNDÃO":this.state.map==="santa-rita"&&localX>=205&&localX<=240?"E: PRAÇA SILVIANO BRANDÃO":this.state.map==="ufv"&&localX>=18&&localX<=52?"E: QUATRO PILASTRAS":null;
      if(route){ctx.fillStyle=PAL.black;ctx.fillRect(4,112,Math.min(200,GAME_W-8),10);text(ctx,route,8,115,2,"bone","left",null);}
    }
    if(this.talking)this.drawTalk(ctx); if(this.ending)this.drawEnding(ctx); if(this.pauseOpen)this.drawPause(ctx); if(this.bagOpen)this.drawBag(ctx);
    if(this.fadeTimer>0){const half=this.transitionDuration/2;const progress=this.fadeTimer>half?(this.transitionDuration-this.fadeTimer)/half:this.fadeTimer/half;const eased=progress*progress*(3-2*progress);ctx.fillStyle="rgba(5,4,11,"+Math.max(0,Math.min(1,eased))+")";ctx.fillRect(0,0,GAME_W,GAME_H);}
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
      text(ctx, "A: ABRIR   P: FECHAR", 128, 108, 4, "ghost");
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
      text(ctx, "A: FOTOGRAFAR   P: FECHAR", 128, 111, 4, "ghost");
    } else if (this.activeApp === 1) {
      text(ctx,"CONTATOS",128,43,5,"bone");this.state.contacts.slice(-5).forEach((name,i)=>text(ctx,(i===this.selectedContact?"▶ ":"• ")+name,86,53+i*8,3,i===this.selectedContact?"gold":"ash","left",null));text(ctx,this.callMessage||"↑ / ↓ ESCOLHER  A: LIGAR",128,101,2,"ghost");text(ctx,"E / P: VOLTAR",128,110,3,"ghost");
    } else if (this.activeApp === 2) {
      const missions=this.missionListTab===0?MAIN_MISSIONS:SIDE_MISSIONS,done=this.missionListTab===0?this.state.completedMain:this.state.completedSide,selected=missions[this.missionListCursor];
      if(this.missionDetailsOpen&&selected){
        text(ctx,this.missionListTab===0?"MISSÃO PRINCIPAL":"MISSÃO SECUNDÁRIA",128,42,8,"gold");
        text(ctx,selected.title.toUpperCase(),128,53,8,"bone");
        const lines:string[]=[];let line="";for(const word of selected.objective.split(" ")){if((line+" "+word).trim().length>21&&line){lines.push(line);line=word;}else line=(line+" "+word).trim();}if(line)lines.push(line);
        lines.slice(0,4).forEach((part,i)=>text(ctx,part,128,65+i*9,8,"bone"));
        text(ctx,"LOCAL: "+MAPS[selected.map].name.split(" • ")[0],128,103,8,"gold");
        text(ctx,done.includes(selected.title)?"CONCLUÍDA":"A: MARCAR MISSÃO",128,113,8,done.includes(selected.title)?"ghost":"ghost");
      }else{
        const start=Math.max(0,Math.min(missions.length-6,this.missionListCursor-2));
        text(ctx,this.missionListTab===0?"PRINCIPAIS  •  "+(this.missionListCursor+1)+"/10":"SECUNDÁRIAS  •  "+(this.missionListCursor+1)+"/6",128,42,8,"gold");
        missions.slice(start,start+6).forEach((mission,i)=>{const index=start+i,focus=index===this.missionListCursor,complete=done.includes(mission.title);ctx.fillStyle=focus?PAL.moss:PAL.night;ctx.fillRect(73,52+i*9,110,8);if(focus){ctx.fillStyle=PAL.gold;ctx.fillRect(73,52+i*9,2,8);}text(ctx,(complete?"✓ ":focus?"› ":"")+mission.title.toUpperCase().slice(0,21),78,52+i*9,8,complete?"ghost":focus?"bone":"ash","left",null);});
        text(ctx,"A: DETALHE  ESC: VOLTAR",128,112,8,"ghost");
      }
    } else {
      text(ctx, "SALDO DISPONÍVEL", 128, 48, 5, "bone");
      ctx.fillStyle = PAL.plum; ctx.fillRect(82, 66, 92, 24);
      ctx.fillStyle = PAL.gold; ctx.fillRect(82, 66, 2, 24);
      text(ctx,"R$ "+this.state.money.toLocaleString("pt-BR")+",00",128,73,5,"gold");text(ctx,"SUSPEITA "+this.state.suspicion+"% FAMÍLIA "+this.state.family+"%",128,96,2,"ash");
      text(ctx, "P: VOLTAR", 128, 108, 5, "ghost");
    }
  }

  private drawTalk(ctx:CanvasRenderingContext2D){
    const m=this.currentMission(), body=m?.dialogue??m?.objective??"A conversa terminou.";
    const x=GAME_W-(160*this.talkSlide), y=72;
    ctx.save();ctx.fillStyle="rgba(5,4,11,.98)";ctx.fillRect(x,y,154,68);ctx.fillStyle=PAL.ghost;ctx.fillRect(x,y,154,2);ctx.fillRect(x,y+66,154,2);
    text(ctx,(m?.contact??"CONTATO").toUpperCase(),x+146,y+8,5,"gold","right",null);
    ctx.font='700 5px Arial, "Segoe UI", sans-serif';
    const lines:string[]=[];let line="";
    for(const word of body.split(/\\s+/)){const candidate=(line+" "+word).trim();if(line&&ctx.measureText(candidate).width>136){lines.push(line);line=word;}else line=candidate;}
    if(line)lines.push(line);
    lines.slice(0,2).forEach((part,i)=>text(ctx,part,x+146,y+20+i*7,5,"bone","right",null));
    const options=m?.responseOptions??[];
    if(options.length){text(ctx,"RESPOSTA "+(this.choice+1)+"/"+options.length,x+146,y+38,4,"ash","right",null);text(ctx,options[this.choice]??options[0]!,x+146,y+48,4,"gold","right",null);text(ctx,"← / → TROCAR  E: CONFIRMAR",x+146,y+60,3,"ghost","right",null);}
    else text(ctx,"E: CONTINUAR  ESC: VOLTAR",x+146,y+58,4,"ghost","right",null);
    ctx.restore();
  }
  private drawWorld(ctx:CanvasRenderingContext2D,time:number,withPlayer:boolean){
    const map=MAPS[this.state.map],scene=SCENERIES.find(item=>item.id===map.sceneryId);ctx.save();ctx.translate(-(getSettings().pixelPerfectCamera?Math.round(this.cameraX):this.cameraX),0);
    const firstScreen=Math.max(0,Math.min(WORLD_SCREENS-1,Math.floor(this.cameraX/GAME_W))),lastScreen=Math.min(WORLD_SCREENS-1,firstScreen+1);
    for(let screen=firstScreen;screen<=lastScreen;screen++){ctx.save();ctx.translate(screen*GAME_W,0);if(this.state.map==="bom-jesus"&&!this.state.introDone){if(screen===0)drawDungeon(ctx,time);else drawDungeonContinuation(ctx,time);}else if(this.state.map==="bom-jesus"&&screen>0)drawBomJesusContinuation(ctx,screen,time);else scene?.draw(ctx,time);ctx.restore();}
    if(this.state.timeOfDay!=="dia"&&this.state.timeOfDay!=="manha"){const tint=this.state.timeOfDay==="fim-de-tarde"?"rgba(121,64,48,.18)":this.state.timeOfDay==="anoitecer"?"rgba(31,22,50,.24)":this.state.timeOfDay==="noite"?"rgba(10,14,36,.3)":"rgba(33,28,48,.22)";ctx.fillStyle=tint;ctx.fillRect(0,0,WORLD_WIDTH,GAME_H);}
    drawParallaxLayers(ctx,this.state.map,time,this.cameraX);
    for(let screen=firstScreen;screen<=lastScreen;screen++)drawZoneDetails(ctx,this.state.map,screen,time,this.state.timeOfDay==="noite"||this.state.timeOfDay==="madrugada");
    drawZoneCrossfade(ctx,this.state.map,this.player.x,this.cameraX);
    const residents:Record<string,{id:string;x:number}[]>={"ufv":[{id:"sonia",x:285},{id:"bia",x:610},{id:"marlene",x:450}],"santa-rita":[{id:"dona-fia",x:155},{id:"betao",x:410},{id:"policiala",x:610}],"fundao":[{id:"seita",x:150},{id:"tchaco",x:410},{id:"medeiros",x:550},{id:"benicio",x:690}],"santo-antonio":[{id:"vitima1",x:145},{id:"esposa",x:420},{id:"filho",x:600}],"cenac":[{id:"professora",x:150},{id:"wendell",x:410}],"onibus":[{id:"tiao",x:145},{id:"vitima2",x:430}],"bom-jesus":[{id:"seu-ze",x:210},{id:"dono",x:330},{id:"policiala",x:610}]};
    for(const resident of residents[this.state.map]??[]){const character=CHARACTERS.find(c=>c.id===resident.id);if(character){const pace=time*.7+resident.x*.05,drift=Math.sin(pace)*9,walking=Math.abs(Math.cos(pace))>.35;ctx.drawImage(chibiFrame(character,Math.cos(pace)>=0?"right":"left",walking?"walk":"idle",Math.floor(time*5)),resident.x+drift,101+Math.abs(Math.sin(pace*1.7))*2);}}
    if(this.state.map==="bom-jesus"&&this.state.introDone&&!this.caboBattleDone){const cabo=CHARACTERS.find(c=>c.id==="policial");if(cabo)ctx.drawImage(chibiFrame(cabo,"down","idle",Math.floor(time*2)),190,101);}
    if(withPlayer)this.player.draw(ctx,time);if(this.state.map==="bom-jesus"&&!this.state.introDone){ctx.save();drawDungeonForeground(ctx);ctx.restore();}ctx.restore();
  }
  private drawBag(ctx:CanvasRenderingContext2D){ctx.fillStyle="rgba(5,4,10,.86)";ctx.fillRect(0,0,GAME_W,GAME_H);ctx.fillStyle=PAL.ash;ctx.fillRect(31,28,194,88);ctx.fillStyle=PAL.black;ctx.fillRect(34,31,188,82);text(ctx,"MOCHILA",128,40,6,"gold");if(!this.state.inventory.length)text(ctx,"VAZIA",128,65,4,"bone");else this.state.inventory.slice(0,6).forEach((item,i)=>text(ctx,item,58,56+i*8,3,"bone","left",null));text(ctx,"I / U / ESC: FECHAR",128,101,3,"ghost");}
  private drawPause(ctx:CanvasRenderingContext2D) {
    ctx.fillStyle="rgba(4,4,10,.82)";ctx.fillRect(0,0,GAME_W,GAME_H);
    ctx.fillStyle=PAL.ash;ctx.fillRect(38,36,180,74);ctx.fillStyle=PAL.black;ctx.fillRect(41,39,174,68);
    ctx.fillStyle=PAL.gold;ctx.fillRect(41,39,174,2);
    text(ctx,"PAUSADO",128,48,7,"gold");
    const rows=["CONTINUAR","VOLTAR AO MENU"];
    rows.forEach((row,i)=>{const y=60+i*16,selected=i===this.pauseSelection;ctx.fillStyle=selected?PAL.moss:PAL.plum;ctx.fillRect(59,y,138,14);if(selected){ctx.fillStyle=PAL.gold;ctx.fillRect(59,y,2,14);}text(ctx,row,128,y+4,4,selected?"bone":"ash");});
    text(ctx,"↑ / ↓ ESCOLHER  ENTER OK",128,93,2,"ghost");
    text(ctx,"ESC: RETOMAR",128,102,2,"ghost");
  }
  private drawEnding(ctx:CanvasRenderingContext2D){ctx.fillStyle="rgba(8,7,16,.96)";ctx.fillRect(12,38,232,69);ctx.fillStyle=PAL.gold;ctx.fillRect(12,38,232,2);text(ctx,this.ending??"",128,52,7,"gold");text(ctx,this.ending==="IMPÉRIO"?"O negócio atravessa fronteiras.":"A investigação revela o esquema.",128,70,3,"bone");text(ctx,"Final definido pelas suas escolhas.",128,83,3,"ash");text(ctx,"ENTER: CONTINUAR",128,96,3,"ghost");}
}
