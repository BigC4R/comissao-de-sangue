import { GAME_H, GAME_W } from "./config";
import type { MapId } from "./campaign";
import { getSettings } from "./settings";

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
  "centro": [
    {name:"PRAÇA SILVIANO BRANDÃO",wash:"#8a7461"},
    {name:"MATRIZ DE SANTA RITA",wash:"#b08d72"},
    {name:"COMÉRCIO DO CENTRO",wash:"#9b6b63"},
  ],
  "quatro-pilastras": [
    {name:"QUATRO PILASTRAS",wash:"#4f9cba"},
    {name:"LAGOA DA UFV",wash:"#398b9a"},
    {name:"CAMPUS UNIVERSITÁRIO",wash:"#558d74"},
  ],
};
const GROUP: Record<MapId,string> = {
  "ufv":"ufv","santa-rita":"santa-rita","fundao":"fundao","santo-antonio":"santo-antonio","bom-jesus":"bom-jesus",
  "cenac":"ufv","onibus":"santa-rita","centro":"centro","quatro-pilastras":"quatro-pilastras",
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
function drawUniqueZone(ctx:CanvasRenderingContext2D,g:string,s:number,x:number,t:number,night:boolean){
  ctx.save();ctx.beginPath();ctx.rect(x,0,GAME_W,GAME_H);ctx.clip();
  const skies=["#79b8dc","#e9ad83","#55516a","#554a60","#292943"], grounds=["#5b914f","#aa9d8c","#393541","#59464a","#914a30"], idx=g==="ufv"||g==="quatro-pilastras"?0:g==="santa-rita"||g==="centro"?1:g==="fundao"?2:g==="santo-antonio"?3:4;
  pixel(ctx,x,0,GAME_W,101,skies[idx]!);pixel(ctx,x,74,GAME_W,28,"rgba(35,47,65,.28)");pixel(ctx,x,99,GAME_W,45,grounds[idx]!);pixel(ctx,x,98,GAME_W,3,"#b9a889");pixel(ctx,x,119,GAME_W,25,"#55535a");
  for(let i=0;i<11;i++)pixel(ctx,x+i*25,124,12,1,"rgba(236,218,177,.55)");
  if(g==="ufv"&&s===1){pixel(ctx,x+40,43,176,57,"#e5d28c");pixel(ctx,x+37,39,182,5,"#f1e6bf");pixel(ctx,x+86,31,86,12,"#d7c177");for(let i=0;i<8;i++){pixel(ctx,x+53+i*19,56,3,38,"#fff0c4");pixel(ctx,x+58+i*19,61,6,8,"#586f82");}pixel(ctx,x+70,99,120,5,"#d5c8a7");}
  else if(g==="ufv"){for(let i=0;i<5;i++)pixel(ctx,x+i*62,63-i%2*8,72,37,"#315d69");pixel(ctx,x,100,GAME_W,25,"#347c9e");for(let i=0;i<8;i++)pixel(ctx,x+12+i*31,108+i%2*5,18,1,"#b5e5ea");}
  else if(g==="santa-rita"&&s===1){pixel(ctx,x+62,94,132,7,"#738d4e");pixel(ctx,x+101,60,54,34,"#e7e2d8");pixel(ctx,x+95,91,66,6,"#cec7ba");pixel(ctx,x+121,35,14,55,"#eeebe3");pixel(ctx,x+115,31,26,5,"#fff4df");pixel(ctx,x+29,73,4,25,"#66503b");pixel(ctx,x+20,61,22,16,"#e9bc38");}
  else if(g==="santa-rita"){for(let i=0;i<4;i++){let a=x+15+i*62;pixel(ctx,a,48-i%2*7,54,52,"#e7d9cf");pixel(ctx,a+8,58,9,10,"#607b91");pixel(ctx,a+29,58,9,10,"#607b91");}pixel(ctx,x+32,72,208,7,"#47784c");pixel(ctx,x+36,79,200,22,"#d5a06c");pixel(ctx,x+98,83,50,18,"#2b2530");}
  else if(g==="fundao"&&s===1){pixel(ctx,x+52,48,152,52,"#bcb3a4");pixel(ctx,x+47,43,162,6,"#d7ccb1");pixel(ctx,x+86,30,86,14,"#a79c8d");for(let i=0;i<5;i++){pixel(ctx,x+66+i*27,59,13,14,"#46414f");pixel(ctx,x+69+i*27,63,7,8,"#dbb672");}}
  else if(g==="fundao"){for(let i=0;i<16;i++){pixel(ctx,x+32+i*13,65,3,39,"#17151d");pixel(ctx,x+30+i*13,64,6,2,"#8c8791");}pixel(ctx,x+26,63,210,4,"#655f69");}
  else if(g==="santo-antonio"&&s===1){pixel(ctx,x+24,46,63,54,"#c8755d");pixel(ctx,x+94,34,68,66,"#d4a45c");pixel(ctx,x+166,50,66,50,"#698b9e");for(let i=0;i<3;i++)pixel(ctx,x+40+i*72,62+i%2*15,6,6,"#f7d68b");}
  else if(g==="santo-antonio"){pixel(ctx,x+76,59,116,41,"#68433c");pixel(ctx,x+70,54,128,7,"#e3a35c");pixel(ctx,x+91,72,20,28,"#30252d");pixel(ctx,x+145,69,28,13,"#8bb5c7");pixel(ctx,x+110,62,4,38,"#ffd16b");}
  else if(g==="bom-jesus"&&s===1){pixel(ctx,x+31,48,193,53,"#70483d");pixel(ctx,x+27,43,201,7,"#b36a42");pixel(ctx,x+47,62,47,38,"#30252d");pixel(ctx,x+106,58,72,43,"#543b36");pixel(ctx,x+117,72,50,29,"#30252d");}
  else if(g==="bom-jesus"&&s===0){for(let i=0;i<13;i++)pixel(ctx,x+8+i*19,121-i*3,18,3,"#827a88");pixel(ctx,x+99,39,58,8,"#c8c4c6");pixel(ctx,x+107,47,42,35,"#d4d0d0");pixel(ctx,x+93,51,70,8,"#d4d0d0");pixel(ctx,x+123,47,10,40,"#8c8790");pixel(ctx,x+100,81,56,7,"#77727b");} else if(g==="bom-jesus"){for(let i=0;i<13;i++)pixel(ctx,x+8+i*19,121-i*3,18,3,"#827a88");pixel(ctx,x+26,76,204,4,"#524a59");pixel(ctx,x+46,68,165,3,"#776f80");}
  else if(g==="centro"&&s===0){pixel(ctx,x+42,74,172,27,"#6f8a50");pixel(ctx,x+50,80,156,15,"#a8b374");pixel(ctx,x+116,58,24,40,"#ded6c5");pixel(ctx,x+121,48,14,14,"#d1c8b5");pixel(ctx,x+65,66,3,25,"#574633");pixel(ctx,x+55,59,22,14,"#d9a833");pixel(ctx,x+181,64,3,28,"#574633");pixel(ctx,x+170,58,22,14,"#d9a833");}
  else if(g==="centro"&&s===1){pixel(ctx,x+58,43,140,58,"#eee7da");pixel(ctx,x+52,39,152,7,"#d0c4b2");pixel(ctx,x+111,24,26,20,"#e8e0d2");pixel(ctx,x+119,16,10,14,"#d3c8b8");pixel(ctx,x+120,64,18,37,"#8d5549");for(let i=0;i<4;i++)pixel(ctx,x+67+i*28,58,9,14,"#657f91");}
  else if(g==="centro"){for(let i=0;i<4;i++){pixel(ctx,x+12+i*62,55,56,46,["#b87861","#d2a365","#78909a","#ac7868"][i]!);pixel(ctx,x+20+i*62,67,10,11,"#f6d88e");pixel(ctx,x+44+i*62,67,10,11,"#f6d88e");}pixel(ctx,x+5,47,245,5,"#513e3b");}
  else if(g==="quatro-pilastras"&&s===0){pixel(ctx,x+53,54,7,45,"#eee9d9");pixel(ctx,x+82,54,7,45,"#eee9d9");pixel(ctx,x+111,54,7,45,"#eee9d9");pixel(ctx,x+140,54,7,45,"#eee9d9");pixel(ctx,x+45,48,112,7,"#d8d1c2");pixel(ctx,x+45,96,112,5,"#d8d1c2");pixel(ctx,x+30,101,142,4,"#41687a");}
  else if(g==="quatro-pilastras"&&s===1){pixel(ctx,x,63,GAME_W,39,"#368c9b");pixel(ctx,x,60,GAME_W,4,"#b4e3dc");pixel(ctx,x+18,102,220,4,"#cfbf9b");for(let i=0;i<8;i++)pixel(ctx,x+16+i*32,70+(i%3)*7,17,1,"rgba(213,244,237,.7)");pixel(ctx,x+110,43,20,17,"#eedb9a");}
  else if(g==="quatro-pilastras"){pixel(ctx,x+28,45,200,55,"#d9d1bd");pixel(ctx,x+24,40,208,7,"#ede4d0");for(let i=0;i<6;i++){pixel(ctx,x+48+i*31,58,5,39,"#f4eddd");pixel(ctx,x+55+i*31,64,12,12,"#607c8c");}pixel(ctx,x,100,GAME_W,4,"#688f57");}
  if(night){ctx.fillStyle="rgba(10,9,28,.23)";ctx.fillRect(x,0,GAME_W,GAME_H);for(let i=0;i<5;i++)pixel(ctx,x+25+i*48,57+i%2*12,4,4,"#ffd86e");}
  ctx.restore();
}
export function drawZoneDetails(ctx:CanvasRenderingContext2D,map:MapId,screen:number,time:number,night:boolean){
  const group=GROUP[map],x=screen*GAME_W;
  if(screen>0){drawUniqueZone(ctx,group,screen,x,time,night);return;}
  ctx.save();ctx.beginPath();ctx.rect(x,0,GAME_W,GAME_H);ctx.clip();
  const zone=zones(map)[screen]!;
  if(group==="centro"||group==="quatro-pilastras"){
    drawUniqueZone(ctx,group,screen,x,time,night);
  }else if(group==="ufv"){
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
  if(night&&getSettings().dynamicLighting){
    const lights=group==="fundao"||group==="santo-antonio"||group==="bom-jesus";
    if(lights)for(let i=0;i<5;i++){const lx=x+24+i*47,ly=54+(i%3)*11;const glow=getSettings().reduceFlashes ? 0.5 : 0.5+Math.sin(time*2+i)*0.12;pixel(ctx,lx,ly,4,4,"rgba(255,215,112,"+glow+")");}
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
  for(let screen=0;screen<3;screen++){const x=screen*GAME_W;ctx.fillStyle="rgba(12,12,22,.28)";ctx.fillRect(x+4,88,244,1);ctx.fillRect(x+16,92,1,11);ctx.fillRect(x+224,90,1,14);if(group==="santo-antonio"||group==="santa-rita"){pixel(ctx,x+18,88,220,1,"rgba(13,12,23,.42)");}}
  ctx.restore();
}
