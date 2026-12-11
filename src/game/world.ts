import { GAME_H, GAME_W } from "./config";
import type { MapId } from "./campaign";

export const WORLD_SCREENS = 3;
export const WORLD_WIDTH = GAME_W * WORLD_SCREENS;

export type WorldRect = { x:number; y:number; width:number; height:number };

// Os retângulos antigos não correspondiam às artes e criavam barreiras invisíveis.
export const MAP_COLLISIONS: Record<MapId, WorldRect[]> = {
  "bom-jesus": [], "ufv": [], "santa-rita": [], "fundao": [], "santo-antonio": [],
  "cenac": [], "onibus": [], "centro": [], "quatro-pilastras": [],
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
