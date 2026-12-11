import type { Game } from "../engine";
import { GAME_H, GAME_W } from "../config";
import { Input } from "../input";
import { PAL } from "../palette";
import { text } from "../text";
import { CHARACTERS } from "../characters/roster";
import { chibiFrame } from "../characters/chibi";
import { saveCampaign, type CampaignSave } from "../campaign";
import { playMusic } from "../music";
import { getSettings } from "../settings";
import { playSfx } from "../sfx";
import type { Scene } from "./Scene";

type Mode="menu"|"persuadir"|"item"|"dodge"|"result";
export type BattleOpponent={name:string;spriteId:string;boss:boolean;phases:number;question?:string;responses?:string[];completionMark?:string};
const ACTIONS=["PERSUADIR","ITEM","ENROLAR","FUGIR"];
const DEFAULT_RESPONSES=["ELOGIAR","OFERECER DESCONTO","OBSERVAR"];
export class BattleScene implements Scene {
  private mode:Mode="menu"; private choice=0; private subChoice=0;
  private patience=82; private interest=18; private irritation=8; private observed=false;
  private dodgeTime=0; private px=128; private py=92; private hitFlash=0;
  private result=""; private enrolls=0; private nextFast=false; private transition=.45;
  private bullets:{x:number;y:number;vx:number;vy:number}[]=[];
  private phase=1; private phaseMessage="";
  constructor(private save:CampaignSave,private returnScene:(save:CampaignSave)=>Scene,private opponent:BattleOpponent={name:"CABO RANGEL",spriteId:"policial",boss:false,phases:1}){}
  update(dt:number,game:Game){
    playMusic("battle");
    if(this.transition>0){this.transition=Math.max(0,this.transition-dt);return;}
    const pointer=Input.takePointer();
    if(pointer){
      if(this.mode==="result"){saveCampaign(this.save);game.setScene(this.returnScene(this.save));return;}
      if(this.mode==="menu"&&pointer.y>=105&&pointer.y<=133&&pointer.x>=8&&pointer.x<=248){
        const count=this.opponent.boss?3:4,step=count===3?82:61;
        this.choice=Math.max(0,Math.min(count-1,Math.floor((pointer.x-8)/step)));
        this.activate(game);return;
      }
      if(this.mode==="persuadir"&&pointer.x>=14&&pointer.x<=242&&pointer.y>=107&&pointer.y<134){
        this.subChoice=Math.max(0,Math.min((this.opponent.responses??DEFAULT_RESPONSES).length-1,Math.floor((pointer.y-107)/9)));
        this.activate(game);return;
      }
      if(this.mode==="item"&&pointer.x>=14&&pointer.x<=242&&pointer.y>=107&&pointer.y<132&&this.save.inventory.length){
        this.subChoice=Math.max(0,Math.min(Math.min(3,this.save.inventory.length-1),Math.floor((pointer.y-107)/9)));
        this.activate(game);return;
      }
      return;
    }
    if(this.mode==="result"){if(Input.justPressed("start")||Input.justPressed("interact")||Input.justPressed("back")){saveCampaign(this.save);game.setScene(this.returnScene(this.save));}return;}
    if(this.mode==="dodge"){
      this.dodgeTime-=dt;const speed=this.nextFast?102:78;
      if(Input.held("left"))this.px-=speed*dt;if(Input.held("right"))this.px+=speed*dt;
      if(Input.held("up"))this.py-=speed*dt;if(Input.held("down"))this.py+=speed*dt;
      this.px=Math.max(88,Math.min(168,this.px));this.py=Math.max(75,Math.min(108,this.py));
      for(const b of this.bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.abs(b.x-this.px)<5&&Math.abs(b.y-this.py)<5){this.patience=Math.max(0,this.patience-9);b.x=-100;this.hitFlash=.18;playSfx("hit");}}
      this.bullets=this.bullets.filter(b=>b.x>78&&b.x<178&&b.y>68&&b.y<115);
      if(this.hitFlash>0)this.hitFlash-=dt;
      if(this.patience<=0){this.save.money=Math.max(0,this.save.money-250);this.save.suspicion=Math.min(100,this.save.suspicion+5);this.finish("VOCÊ PERDEU A VENDA");return;}
      if(this.dodgeTime<=0){this.mode="menu";this.choice=0;this.subChoice=0;this.bullets=[];this.nextFast=false;}
      return;
    }
    if(Input.justPressed("back")){if(this.opponent.boss)return;if(this.mode==="menu"){this.mode="result";this.result="NEGOCIAÇÃO ENCERRADA";}else{this.mode="menu";this.choice=0;this.subChoice=0;}return;}
    const previous=Input.justPressed("up")||Input.justPressed("left");
    const next=Input.justPressed("down")||Input.justPressed("right");
    if(previous||next)playSfx("navigate");
    if(this.mode==="menu"){
      const max=this.opponent.boss?2:3;
      if(previous)this.choice=Math.max(0,this.choice-1);
      if(next)this.choice=Math.min(max,this.choice+1);
      this.subChoice=this.choice;
    }else{
      if(previous)this.subChoice=Math.max(0,this.subChoice-1);
      if(next)this.subChoice=Math.min((this.mode==="persuadir"?(this.opponent.responses??DEFAULT_RESPONSES).length-1:Math.max(0,this.save.inventory.length-1)),this.subChoice+1);
    }
    if(Input.justPressed("start")||Input.justPressed("interact"))this.activate(game);

  }
  private activate(game:Game){
    this.phaseMessage="";
    if(this.mode==="menu"){
      if(this.choice===0){this.mode="persuadir";this.subChoice=0;}
      else if(this.choice===1){this.mode="item";this.subChoice=0;}
      else if(this.choice===2){if(this.enrolls>=3)return;this.enrolls++;this.patience=Math.min(100,this.patience+14);this.nextFast=true;this.enemyTurn(game,true);}
      else if(!this.opponent.boss){this.save.money=Math.max(0,this.save.money-100);this.save.suspicion=Math.min(100,this.save.suspicion+3);this.finish("VOCÊ SAIU DA NEGOCIAÇÃO");}
      return;
    }
    if(this.mode==="persuadir"){
      if(this.subChoice===0){this.interest=Math.min(100,this.interest+13);this.irritation=Math.max(0,this.irritation-5);}
      if(this.subChoice===1){this.interest=Math.min(100,this.interest+29);this.irritation=Math.min(100,this.irritation+10);}
      if(this.subChoice===2){this.observed=true;}
      if(this.interest>=100){this.closeDeal();return;}
      this.enemyTurn(game);return;
    }
    if(this.mode==="item"){
      const item=this.save.inventory[this.subChoice];if(!item)return;
      if(/amostra/i.test(item))this.interest=Math.min(100,this.interest+20);
      else if(/cartão/i.test(item)){this.interest=Math.min(100,this.interest+16);this.save.money+=50;}
      else if(/sabão|sanitária/i.test(item))this.save.suspicion=Math.max(0,this.save.suspicion-8);
      else if(/bolo|flores/i.test(item))this.save.family=Math.min(100,this.save.family+6);
      this.save.inventory.splice(this.subChoice,1);if(this.interest>=100){this.closeDeal();return;}this.enemyTurn(game);return;
    }
  }
  private enemyTurn(game:Game,fast=false){
    this.mode="dodge";this.dodgeTime=fast?4.2:3.4;this.px=128;this.py=91;this.bullets=[];
    const speed=fast?1.35:1,phase=this.phase-1,id=this.opponent.spriteId;
    if(id==="policial"){
      // Rangel varre a arena em linhas previsíveis; o tutorial ensina a ler o ritmo.
      for(let i=0;i<5+phase;i++){const side=i%2?174:82;this.bullets.push({x:side,y:74+(i%3)*15,vx:(side<128?1:-1)*(fast?54:42),vy:0});}
    }else if(id==="tchaco"){
      // Tchaco lança leques diagonais que deixam corredores seguros alternados.
      for(let i=0;i<7+phase*2;i++){const lane=i%3,side=i%2?174:82;this.bullets.push({x:side,y:74+lane*14,vx:(side<128?1:-1)*(42+lane*8)*speed,vy:(lane-1)*12*speed});}
    }else if(id==="wendell"){
      // Wendell mira onde Jordan está e muda o ângulo a cada fase.
      const dx=this.px-128,dy=this.py-91,base=Math.atan2(dy,dx)+phase*.55;
      for(let i=0;i<8+phase*3;i++){const a=base+i*.72,side=i%2?174:82;this.bullets.push({x:side,y:70+(i%4)*12,vx:Math.cos(a)*(fast?58:46),vy:Math.sin(a)*(fast?52:40)});}
    }else{
      // Benício cria anéis de projéteis; as fases aumentam o número e giram o padrão.
      const count=10+phase*4,angle=game.time*2+phase*.38;
      for(let i=0;i<count;i++){const a=angle+i*Math.PI*2/count;this.bullets.push({x:128,y:91,vx:Math.cos(a)*(fast?48:34),vy:Math.sin(a)*(fast?42:30)});}
    }
  }
  private closeDeal(){if(this.opponent.boss&&this.phase<this.opponent.phases){this.phase++;this.interest=18;this.irritation=14;this.observed=false;this.phaseMessage="FASE "+this.phase+" • "+this.opponent.name+" muda de estratégia";this.mode="menu";this.choice=0;this.subChoice=0;return;}this.save.money+=this.opponent.boss?500:150;if(this.opponent.completionMark&&!this.save.messages.includes(this.opponent.completionMark))this.save.messages.unshift(this.opponent.completionMark);this.finish("VENDA FECHADA!");}
  private finish(message:string){playSfx(message.includes("PERDEU")||message.includes("ENCERRADA")?"fail":"success");this.mode="result";this.result=message;saveCampaign(this.save);}
  draw(ctx:CanvasRenderingContext2D,game:Game){
    const settings=getSettings();ctx.save();if(settings.screenShake&&!settings.reduceFlashes&&this.hitFlash>0)ctx.translate(Math.sin(game.time*110)*1.5,0);
    ctx.fillStyle="#0b0912";ctx.fillRect(0,0,GAME_W,GAME_H);
    ctx.fillStyle="#211a2b";ctx.fillRect(0,0,GAME_W,70);ctx.fillStyle="#392b38";ctx.fillRect(0,67,GAME_W,3);
    for(let i=0;i<9;i++){ctx.fillStyle=i%2?"#30273a":"#271f30";ctx.fillRect(i*31,22+(i%3)*9,24,43);}
    const cabo=CHARACTERS.find(c=>c.id===this.opponent.spriteId)??CHARACTERS[0]!;
    ctx.fillStyle="#09080e";ctx.fillRect(93,12,70,50);ctx.fillStyle="#584951";ctx.fillRect(96,15,64,44);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(chibiFrame(cabo,"down","idle",Math.floor(game.time*2)),116,17,24,36);
    text(ctx,this.opponent.name,128,5,4,"gold");text(ctx,this.opponent.boss?"FASE "+this.phase+" / "+this.opponent.phases:"NEGOCIAÇÃO",128,61,2,"ash");
    if(this.mode==="dodge"){
      ctx.fillStyle="#d5c4a3";ctx.fillRect(80,66,96,52);ctx.fillStyle="#111019";ctx.fillRect(83,69,90,46);
      ctx.strokeStyle="#8d8995";ctx.lineWidth=1;ctx.strokeRect(83.5,69.5,89,45);
      for(const b of this.bullets){ctx.fillStyle="#d8d0e4";ctx.fillRect(Math.round(b.x-2),Math.round(b.y-2),5,5);ctx.fillStyle="#786b88";ctx.fillRect(Math.round(b.x-1),Math.round(b.y-1),2,2);}
      ctx.fillStyle=this.hitFlash>0&&!settings.reduceFlashes?"#f4b6a6":"#f4d678";ctx.fillRect(this.px-3,this.py-3,6,6);ctx.fillStyle="#322c39";ctx.fillRect(this.px-1,this.py-1,2,2);
      text(ctx,"DESVIE DAS OBJEÇÕES!  ← ↑ ↓ →",128,123,3,"bone");
    }else{
      ctx.fillStyle="#09080f";ctx.fillRect(8,67,240,37);ctx.fillStyle="#8d8995";ctx.fillRect(8,67,240,2);
      text(ctx,this.mode==="result"?this.result:this.mode==="persuadir"?"ESCOLHA COMO CONVERSAR":this.mode==="item"?"ESCOLHA UM ITEM":this.phaseMessage|| (this.interest>=50?this.opponent.name+" parece interessado.":(this.opponent.question??this.opponent.name+": Tem certeza que isso vale a pena?")),16,75,3,"bone","left",null);
      if(this.observed)text(ctx,"INTERESSE "+this.interest+"  IRRITAÇÃO "+this.irritation,16,86,2,"gold","left",null);
      else text(ctx,"OBSERVAR revela interesse e irritação.",16,86,2,"ash","left",null);
      if(this.mode==="menu"||this.mode==="persuadir"||this.mode==="item"){
        const rows=this.mode==="menu"?(this.opponent.boss?ACTIONS.slice(0,3):ACTIONS):this.mode==="persuadir"?(this.opponent.responses??DEFAULT_RESPONSES):this.save.inventory.slice(0,4);
        const y0=this.mode==="menu"?105:107;
        rows.forEach((row,i)=>{const menuWidth=rows.length===3?76:58;const gap=rows.length===3?6:3;const x=this.mode==="menu"?8+i*(menuWidth+gap):14, w=this.mode==="menu"?menuWidth:228;
          const selected=this.mode==="menu"?i===this.choice:i===this.subChoice;
          ctx.fillStyle=selected?"#315c4d":"#271f32";ctx.fillRect(x,y0+(this.mode==="menu"?0:i*9),w,this.mode==="menu"?28:8);
          ctx.fillStyle=selected?PAL.gold:"#766b80";ctx.fillRect(x,y0+(this.mode==="menu"?0:i*9),w,1);
          text(ctx,row,x+w/2,y0+(this.mode==="menu"?9:i*9+2),this.mode==="menu"?2:2,selected?"bone":"ash");});
        if(this.mode==="item"&&!this.save.inventory.length)text(ctx,"MOCHILA VAZIA  •  ESC VOLTA",128,116,3,"ash");
      }
      if(this.mode==="result")text(ctx,"ENTER: CONTINUAR",128,119,3,"gold");
    }
    ctx.fillStyle="#777280";ctx.fillRect(14,132,78,4);ctx.fillStyle="#27232c";ctx.fillRect(15,133,76,2);ctx.fillStyle="#e9c45e";ctx.fillRect(15,133,Math.floor(76*this.patience/100),2);
    text(ctx,"PACIÊNCIA "+this.patience+"/100",103,131,3,"bone","left",null);
    if(this.transition>0){ctx.fillStyle="rgba(5,4,12,"+Math.min(1,this.transition*2.3)+")";ctx.fillRect(0,0,GAME_W,GAME_H);}
    ctx.restore();
  }
}
