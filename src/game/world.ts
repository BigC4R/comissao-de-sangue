import { GAME_H, GAME_W } from "./config";
import type { MapId } from "./campaign";

export const WORLD_SCREENS = 3;
export const WORLD_WIDTH = GAME_W * WORLD_SCREENS;

export type WorldRect = { x:number; y:number; width:number; height:number };

// Obstáculos independentes da ilustração; as posições se repetem em cada trecho do mapa.
export const MAP_COLLISIONS: Record<MapId, WorldRect[]> = {
  "bom-jesus": [{x:102,y:96,width:52,height:12}],
  "ufv": [{x:78,y:99,width:2,height:9},{x:114,y:99,width:2,height:9},{x:150,y:99,width:2,height:9},{x:186,y:99,width:2,height:9}],
  "santa-rita": [{x:42,y:100,width:12,height:12},{x:116,y:100,width:12,height:12},{x:190,y:100,width:12,height:12}],
  "fundao": [{x:52,y:99,width:12,height:11},{x:166,y:99,width:6,height:11}],
  "santo-antonio": [{x:24,y:99,width:2,height:13},{x:98,y:99,width:2,height:13},{x:196,y:99,width:12,height:13}],
  "cenac": [{x:80,y:99,width:5,height:13},{x:144,y:99,width:5,height:13}],
  "onibus": [{x:48,y:101,width:26,height:11},{x:150,y:101,width:26,height:11}],
  "centro": [],
  "quatro-pilastras": [],
};

export const MAP_EXITS: Partial<Record<MapId,{left?:MapId;right?:MapId}>> = {
  "santo-antonio": {right:"bom-jesus"},
  "bom-jesus": {left:"santo-antonio",right:"santa-rita"},
  "santa-rita": {left:"bom-jesus",right:"ufv"},
  "ufv": {left:"santa-rita"},
  "fundao": {left:"santa-rita",right:"santa-rita"},
  "cenac": {left:"ufv",right:"ufv"},
  "onibus": {left:"santa-rita",right:"santa-rita"},
  "centro": {left:"santa-rita",right:"santa-rita"},
  "quatro-pilastras": {left:"ufv",right:"ufv"},
};

export function canOccupy(map:MapId,x:number,y:number,frameWidth:number,frameHeight:number) {
  if (x<0 || x>WORLD_WIDTH-frameWidth || y<98 || y>GAME_H-frameHeight) return false;
  const body={left:x+3,right:x+frameWidth-3,top:y+6,bottom:y+frameHeight-2};
  for(let screen=0;screen<WORLD_SCREENS;screen++) for(const r of MAP_COLLISIONS[map]){
    const left=screen*GAME_W+r.x,right=left+r.width,top=r.y,bottom=top+r.height;
    if(body.left<right&&body.right>left&&body.top<bottom&&body.bottom>top)return false;
  }
  return true;
}
