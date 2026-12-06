import { GAME_H, GAME_W } from "./config";
import type { MapId } from "./campaign";

type Zone = { name: string; wash: string };
const ZONES: Record<string, [Zone,Zone,Zone]> = {
  ufv: [
    {name:"BLOCO DE VIDRO",wash:"#315e91"},
    {name:"PRÉDIO HISTÓRICO",wash:"#b78f4f"},
    {name:"LAGO E MORROS",wash:"#327b91"},
  ],
  "santa-rita": [
    {name:"RUA DOS IPÊS",wash:"#7b7461"},
    {name:"PRAÇA",wash:"#85818a"},
    {name:"COMÉRCIO",wash:"#985e62"},
  ],
  fundao: [
    {name:"RUA ESTREITA",wash:"#363451"},
    {name:"CENTRO COMUNITÁRIO",wash:"#695047"},
    {name:"PORTÕES DE FERRO",wash:"#282638"},
  ],
  "santo-antonio": [
    {name:"MORRO DE CASAS",wash:"#282b51"},
    {name:"RUAS E FIOS",wash:"#34334f"},
    {name:"COMÉRCIO DO MORRO",wash:"#59404e"},
  ],
  "bom-jesus": [
    {name:"LADO RESIDENCIAL",wash:"#423244"},
    {name:"AÇOUGUE E MATADOURO",wash:"#593234"},
    {name:"SUBIDA DO CRISTO",wash:"#30324f"},
  ],
};
const GROUP: Record<MapId,string> = {
  "ufv":"ufv","santa-rita":"santa-rita","fundao":"fundao","santo-antonio":"santo-antonio","bom-jesus":"bom-jesus",
  "cenac":"ufv","onibus":"santa-rita",
};
function zones(map:MapId){return ZONES[GROUP[map]]??ZONES.ufv;}
export function zoneName(map:MapId,x:number){const i=Math.max(0,Math.min(2,Math.floor(x/GAME_W)));return zones(map)[i]!.name;}

function rgb(hex:string){const v=hex.replace("#","");return [parseInt(v.slice(0,2),16),parseInt(v.slice(2,4),16),parseInt(v.slice(4,6),16)];}
export function drawZoneCrossfade(ctx:CanvasRenderingContext2D,map:MapId,worldX:number,cameraX:number){
  const list=zones(map),boundary=Math.round(worldX/GAME_W)*GAME_W;
  let a=Math.max(0,Math.min(2,Math.floor(worldX/GAME_W))),b=a,p=0;
  if(boundary>0&&boundary<WORLD_WIDTH_PLACEHOLDER&&Math.abs(worldX-boundary)<64){a=Math.round(boundary/GAME_W)-1;b=a+1;p=(worldX-(boundary-64))/128;}
  else if(worldX%GAME_W>GAME_W-64&&a<2){a=Math.floor(worldX/GAME_W);b=a+1;p=(worldX%GAME_W-(GAME_W-64))/128;}
  const ca=rgb(list[a]!.wash),cb=rgb(list[b]!.wash);
  const w=Math.max(0,Math.min(1,p));const c=ca.map((v,i)=>Math.round(v*(1-w)+cb[i]!*w));
  ctx.save();ctx.fillStyle="rgba("+c[0]+","+c[1]+","+c[2]+",.11)";ctx.fillRect(cameraX,0,GAME_W,GAME_H);ctx.restore();
}
const WORLD_WIDTH_PLACEHOLDER=GAME_W*3;

function pixel(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
export function drawZoneDetails(ctx:CanvasRenderingContext2D,map:MapId,screen:number,time:number,night:boolean){
  const group=GROUP[map],x=screen*GAME_W;
  ctx.save();ctx.beginPath();ctx.rect(x,0,GAME_W,GAME_H);ctx.clip();
  const zone=zones(map)[screen]!;
  if(group==="ufv"){
    if(screen===0){for(let i=0;i<5;i++)pixel(ctx,x+16+i*9,43+(i%2)*5,2,30,"rgba(193,235,255,.22)");}
    if(screen===1){for(let i=0;i<6;i++){pixel(ctx,x+95+i*12,62,2,38,"rgba(247,224,164,.22)");pixel(ctx,x+94+i*12,60,4,2,"#e9d89b");}}
    if(screen===2){for(let i=0;i<9;i++)pixel(ctx,x+24+i*25,121+Math.floor(Math.sin(time*2+i)*2),13,1,"rgba(181,226,235,.7)");}
  }else if(group==="santa-rita"){
    if(screen===0){pixel(ctx,x+35,70,3,34,"#59422e");for(const [dx,dy,w,h] of [[-11,58,15,12],[0,52,17,15],[10,61,13,11]] as number[][])pixel(ctx,x+35+dx,dy,w,h,"rgba(226,176,25,.65)");}
    if(screen===1){pixel(ctx,x+119,70,18,31,"#d7d3cc");pixel(ctx,x+116,67,24,4,"#f0ece3");pixel(ctx,x+123,74,10,24,"#aaa5a2");}
    if(screen===2){pixel(ctx,x+199,67,48,5,"#52794c");for(let i=0;i<6;i++)pixel(ctx,x+200+i*8,72,1,28,"rgba(242,216,166,.28)");}
  }else if(group==="fundao"){
    if(screen===0){for(let i=0;i<4;i++)pixel(ctx,x,75+i*7,256,2,"rgba(191,184,208,"+(.12+i*.025)+")");}
    if(screen===1){pixel(ctx,x+98,45,60,55,"rgba(46,42,54,.82)");pixel(ctx,x+92,41,72,6,"#3a3346");pixel(ctx,x+124,28,7,14,"#51475d");pixel(ctx,x+126,19,3,11,"#7a6e87");}
    if(screen===2){pixel(ctx,x+83,82,86,19,"#27232e");for(let i=0;i<12;i++)pixel(ctx,x+85+i*7,82,2,19,"#111018");pixel(ctx,x+82,81,88,2,"#747080");}
  }else if(group==="santo-antonio"){
    if(screen===0){for(let i=0;i<4;i++){const hx=22+i*46;pixel(ctx,x+hx,58-(i%2)*8,20,16,["#d96d53","#d6a35c","#5e96a6","#9871a1"][i]!);pixel(ctx,x+hx+4,62-(i%2)*8,4,4,"#f5d77a");}}
    if(screen===1){pixel(ctx,x+41,57,2,53,"#34303b");pixel(ctx,x+206,48,2,61,"#34303b");for(let i=0;i<5;i++)pixel(ctx,x+42,61+i*9,168,1,"rgba(15,13,23,.75)");}
    if(screen===2){pixel(ctx,x+72,76,112,26,"#593d3a");pixel(ctx,x+68,72,120,7,"#d59055");pixel(ctx,x+89,84,75,12,"#28202b");pixel(ctx,x+109,77,3,24,"#f0c568");}
  }else{
    if(screen===0){pixel(ctx,x+20,74,52,30,"#463b34");pixel(ctx,x+16,69,60,7,"#6a5444");pixel(ctx,x+27,82,8,6,"#ffd76a");pixel(ctx,x+57,82,8,6,"#ffd76a");}
    if(screen===1){pixel(ctx,x+44,69,169,25,"#5d3632");pixel(ctx,x+53,74,150,15,"#733d35");pixel(ctx,x+84,77,85,8,"#29202a");pixel(ctx,x+113,70,4,23,"#d6b48a");}
    if(screen===2){for(let i=0;i<12;i++)pixel(ctx,x+31+i*15,122-i*2,10,2,"#736c7c");pixel(ctx,x+210,69,2,34,"#4e4b59");pixel(ctx,x+198,69,26,2,"#4e4b59");}
  }
  if(night){
    const lights=group==="fundao"||group==="santo-antonio"||group==="bom-jesus";
    if(lights)for(let i=0;i<5;i++){const lx=x+24+i*47,ly=54+(i%3)*11;const glow=.5+Math.sin(time*2+i)*.12;pixel(ctx,lx,ly,4,4,"rgba(255,215,112,"+glow+")");}
  }
  ctx.restore();
}

export function drawParallaxLayers(ctx:CanvasRenderingContext2D,map:MapId,time:number,cameraX:number){
  const group=GROUP[map];
  // Nuvens/estrelas distantes: movem-se mais devagar que o cenário.
  ctx.save();ctx.translate(cameraX*.82,0);
  for(let screen=0;screen<3;screen++){const x=screen*GAME_W;ctx.fillStyle=group==="ufv"||group==="santa-rita"?"rgba(245,247,255,.36)":"rgba(230,224,255,.42)";const drift=(time*5+x)%320;for(const y of [20,39]){pixel(ctx,x+((drift+y)%270)-15,y,12,2,ctx.fillStyle);pixel(ctx,x+((drift+y)%270)-11,y-2,6,2,ctx.fillStyle);}}
  ctx.restore();
  // Morros distantes: camada média com deslocamento reduzido.
  ctx.save();ctx.translate(cameraX*.58,0);
  const hill=group==="ufv"?"rgba(33,81,72,.17)":group==="santa-rita"?"rgba(84,87,110,.16)":"rgba(17,24,45,.2)";
  for(let screen=0;screen<3;screen++){const x=screen*GAME_W;for(let i=0;i<8;i++){const hx=x+i*40;pixel(ctx,hx,78-(i%3)*4,38,2,hill);pixel(ctx,hx+5,74-(i%3)*4,28,5,hill);}}
  ctx.restore();
  // Fios e folhagens próximos acompanham o movimento quase por inteiro.
  ctx.save();ctx.translate(-cameraX*.12,0);
  for(let screen=0;screen<3;screen++){const x=screen*GAME_W;ctx.fillStyle="rgba(12,12,22,.28)";ctx.fillRect(x+4,88,x+248>0?244:0,1);ctx.fillRect(x+16,92,1,11);ctx.fillRect(x+224,90,1,14);if(group==="santo-antonio"||group==="santa-rita"){pixel(ctx,x+18,88,220,1,"rgba(13,12,23,.42)");}}
  ctx.restore();
}
