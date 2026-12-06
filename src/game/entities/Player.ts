import { GAME_H } from "../config";
import { canOccupy, WORLD_WIDTH } from "../world";
import type { MapId } from "../campaign";
import { chibiFrame, FRAME_H, FRAME_W, type Dir } from "../characters/chibi";
import { JORDAN } from "../characters/roster";
import { Input } from "../input";
import { getSettings } from "../settings";

export class Player {
  speed = 60;
  moving = false;
  facing: Dir = "down";
  constructor(public x: number, public y: number) {}

  update(dt: number, map: MapId) {
    const startingX = this.x, startingY = this.y;
    if (!canOccupy(map, this.x, this.y, FRAME_W, FRAME_H)) {
      for (let radius = 1; radius <= FRAME_W + FRAME_H; radius++) {
        let found = false;
        for (let dy = -radius; dy <= radius && !found; dy++) {
          const dx = radius - Math.abs(dy);
          for (const offsetX of dx === 0 ? [0] : [-dx, dx]) {
            const x = Math.max(0, Math.min(WORLD_WIDTH - FRAME_W, this.x + offsetX));
            const y = Math.max(98, Math.min(GAME_H - FRAME_H, this.y + dy));
            if (canOccupy(map, x, y, FRAME_W, FRAME_H)) { this.x = x; this.y = y; found = true; break; }
          }
        }
        if (found) break;
      }
    }
    let dx = 0, dy = 0;
    if (Input.held("left")) dx -= 1;
    if (Input.held("right")) dx += 1;
    if (Input.held("up")) dy -= 1;
    if (Input.held("down")) dy += 1;
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
    if (dx) this.facing = dx < 0 ? "left" : "right";
    if (dy) this.facing = dy < 0 ? "up" : "down";

    const touchDirection=Input.virtualHeld("up")||Input.virtualHeld("down")||Input.virtualHeld("left")||Input.virtualHeld("right");
    const movementSpeed=this.speed*(touchDirection?getSettings().touchSensitivity/100:1);
    const nextX=Math.max(0,Math.min(WORLD_WIDTH-FRAME_W,this.x+dx*movementSpeed*dt));
    const nextY=Math.max(98,Math.min(GAME_H-FRAME_H,this.y+dy*movementSpeed*dt));
    if(canOccupy(map,nextX,this.y,FRAME_W,FRAME_H))this.x=nextX;
    if(canOccupy(map,this.x,nextY,FRAME_W,FRAME_H))this.y=nextY;
    this.moving = this.x !== startingX || this.y !== startingY;
  }

  draw(ctx: CanvasRenderingContext2D, t: number) {
    const anim = this.moving ? "walk" : "idle";
    const sprite = chibiFrame(JORDAN, this.facing, anim, Math.floor(t * 8));
    ctx.drawImage(sprite, Math.round(this.x), Math.round(this.y));
  }
}

export function drawJordan(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, dir: Dir = "down") {
  const sprite = chibiFrame(JORDAN, dir, "idle", Math.floor(t * 2));
  ctx.drawImage(sprite, Math.round(x), Math.round(y));
}

export function drawJordanCloseUp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  dir: Dir = "down",
  scale = 1,
) {
  const sprite = chibiFrame(JORDAN, dir, "idle", Math.floor(t * 2));
  ctx.drawImage(
    sprite,
    Math.round(x),
    Math.round(y),
    FRAME_W * scale,
    FRAME_H * scale,
  );
}
