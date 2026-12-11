import { GAME_H, GAME_W } from "../config";
import { disc, glow, rect, rng, sky, stars, type Scenery } from "./layers";

// Bom Jesus à noite: morro de terra vermelha com casas coloridas e o Cristo sobre pedestal octogonal grafitado.
const C = {
  sky1: "#0b0f2a", sky2: "#18204a", sky3: "#2c3566", star: "#f8f4e8", starD: "#5b6290", moon: "#f2ead3",
  earth: "#9c4a2a", earthL: "#c2643a", earthD: "#6e3020", cobble: "#7c7484", cobbleD: "#56505e",
  concrete: "#a7a2a8", concreteL: "#c9c4c8", concreteD: "#77727c", statue: "#ece8e0", statueD: "#b5b0ac",
  lit: "#ffd76a", dark: "#14121c", halo: "#fff6d8",
};
const HOUSES = ["#e06666", "#f6b26b", "#6fa8dc", "#93c47d", "#c27ba0", "#ffe599"];
const GRAFFITI = ["#3fbf8f", "#e06666", "#f6b26b", "#6fa8dc", "#c27ba0"];

export const bomJesus: Scenery = {
  id: "bom-jesus", name: "BOM JESUS",
  draw(ctx, t) {
    sky(ctx, [C.sky1, C.sky2, C.sky3], 90);
    stars(ctx, 33, 45, 70, C.star, C.starD, t);
    disc(ctx, 34, 20, 8, C.moon); disc(ctx, 37, 18, 7, C.sky1);
    // Morro de terra vermelha
    ctx.fillStyle = C.earth;
    for (let x = 0; x < GAME_W; x++) ctx.fillRect(x, Math.round(76 + Math.pow(Math.abs(x - 128) / 128, 1.6) * 30), 1, GAME_H);
    const r = rng(5);
    for (let i = 0; i < 70; i++) rect(ctx, r() * GAME_W, 82 + r() * 60, 2, 1, i % 2 ? C.earthL : C.earthD);
    // Casas coloridas nas encostas
    for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
      const x = 128 + side * (42 + i * 10) - (side < 0 ? 10 : 0);
      const base = 80 + Math.pow((42 + i * 10) / 128, 1.6) * 30 + (i % 2) * 8;
      const col = HOUSES[(i + (side > 0 ? 2 : 0)) % HOUSES.length] ?? HOUSES[0]!;
      rect(ctx, x, base, 10, 10, col); rect(ctx, x, base, 10, 1, C.dark);
      rect(ctx, x + 3, base + 3, 3, 3, (i * 3 + side) % 4 ? C.lit : C.dark);
    }
    // Rua de paralelepípedo em subida
    for (let i = 0; i < 26; i++) {
      const y = 142 - i * 2.4, x = 128 + Math.sin(i / 3) * 14 - 8 + i * 0;
      rect(ctx, x, y, 16 - i * 0.3, 3, i % 2 ? C.cobble : C.cobbleD);
    }
    // Halo de luz e pedestal octogonal de concreto grafitado
    glow(ctx, 128, 40, 46, C.halo, 0.1);
    rect(ctx, 104, 58, 10, 22, C.concreteD); rect(ctx, 142, 58, 10, 22, C.concreteD);
    rect(ctx, 114, 56, 28, 24, C.concrete); rect(ctx, 104, 56, 48, 2, C.concreteL);
    rect(ctx, 102, 78, 52, 4, C.concreteD);
    const g = rng(9);
    for (let i = 0; i < 14; i++) {
      const col = GRAFFITI[Math.floor(g() * GRAFFITI.length)] ?? GRAFFITI[0]!;
      const gx = 105 + g() * 42, gy = 60 + g() * 16;
      rect(ctx, gx, gy, 2 + g() * 5, 1 + g() * 2, col);
      rect(ctx, gx + 1, gy + 2, 1 + g() * 3, 1, col);
    }
    // Cristo de braços abertos
    rect(ctx, 122, 28, 12, 28, C.statue); rect(ctx, 131, 28, 3, 28, C.statueD);
    rect(ctx, 100, 28, 56, 5, C.statue); rect(ctx, 100, 32, 56, 1, C.statueD);
    rect(ctx, 120, 48, 16, 8, C.statue); rect(ctx, 124, 20, 8, 8, C.statue); rect(ctx, 130, 20, 2, 8, C.statueD);
    rect(ctx, 125, 18, 6, 2, C.statueD);
  },
};


// Completa o passeio pelo morro com camadas de casas, luzes e vegetação, sem outro Cristo.
export function drawBomJesusContinuation(ctx:CanvasRenderingContext2D,screen:number,time:number){
  sky(ctx,[C.sky1,C.sky2,C.sky3],88);
  stars(ctx,24+screen*11,64,68,C.star,C.starD,time);
  disc(ctx,36,20,8,C.moon);disc(ctx,39,18,7,C.sky1);
  // Morros distantes em três tons para dar profundidade ao horizonte.
  ctx.fillStyle="#202746";for(let x=0;x<GAME_W;x++){const y=58+Math.sin((x+screen*90)*.025)*9+Math.sin(x*.052)*4;ctx.fillRect(x,Math.floor(y),1,49);}
  ctx.fillStyle="#394466";for(let x=0;x<GAME_W;x++){const y=72+Math.sin((x+screen*43)*.032)*7+Math.sin(x*.07)*3;ctx.fillRect(x,Math.floor(y),1,42);}
  ctx.fillStyle=C.earth;for(let x=0;x<GAME_W;x++){const y=86+Math.pow(Math.abs(x-128)/128,1.4)*20+Math.sin((x+screen*31)*.04)*2;ctx.fillRect(x,Math.floor(y),1,GAME_H);}
  // Casas de encosta com telhados, janelas quentes e varandas.
  for(let i=0;i<13;i++){const x=(i*43+screen*23)%240,y=73+(i%4)*9-(i%3)*3,col=HOUSES[(i+screen*2)%HOUSES.length]??HOUSES[0]!;const w=11+i%3*3;rect(ctx,x,y,w,8,col);rect(ctx,x-1,y-2,w+2,2,C.earthD);rect(ctx,x+2,y+3,2,3,C.lit);rect(ctx,x+7,y+3,2,3,i%3?C.dark:C.lit);if(i%4===0)rect(ctx,x+3,y+8,w-4,1,C.concreteD);}
  // Rua sinuosa iluminada e pedras no primeiro plano.
  for(let i=0;i<23;i++){const y=145-i*2.3,x=112+Math.sin((i+screen*2)/3)*28+(screen%2?13:-8);rect(ctx,x,y,22-i*.35,3,i%2?C.cobble:C.cobbleD);if(i%5===0)rect(ctx,x+3,y-1,2,1,C.concreteL);}
  for(let i=0;i<17;i++){const x=(i*17+screen*9)%GAME_W,y=108+(i%5)*7;rect(ctx,x,y,2,2,i%3?C.earthD:C.earthL);}
  // Silhuetas de árvores e postes com pontos de luz ao longo da descida.
  for(let i=0;i<6;i++){const x=12+i*47+(screen%2?15:0),base=104+(i%2)*5;rect(ctx,x,base-13,2,14,C.dark);rect(ctx,x-4,base-11,10,5,"#27352f");rect(ctx,x-3,base-15,8,5,"#354a3b");}
  for(const x of [28,222]){rect(ctx,x,88,2,18,C.dark);rect(ctx,x-3,86,8,3,C.concreteD);glow(ctx,x,84,13,C.lit,.12);}
  for(let i=0;i<4;i++){const fx=(time*9+i*61+screen*37)%GAME_W,fy=66+(i%3)*13;rect(ctx,fx,fy,2,2,C.lit);}
}
