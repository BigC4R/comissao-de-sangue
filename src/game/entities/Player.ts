import { GAME_W, GAME_H } from "../config";
import { chibiFrame, FRAME_H, FRAME_W, type Dir } from "../characters/chibi";
import { JORDAN } from "../characters/roster";
import { Input } from "../input";

export class Player {
  speed = 60;
  moving = false;
  facing: Dir = "down";
  constructor(public x: number, public y: number) {}

  update(dt: number) {
    let dx = 0, dy = 0;
    if (Input.held("left")) dx -= 1;
    if (Input.held("right")) dx += 1;
    if (Input.held("up")) dy -= 1;
    if (Input.held("down")) dy += 1;
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
    if (dx) this.facing = dx < 0 ? "left" : "right";
    if (dy) this.facing = dy < 0 ? "up" : "down";
    this.moving = dx !== 0 || dy !== 0;
    this.x = Math.max(0, Math.min(GAME_W - FRAME_W, this.x + dx * this.speed * dt));
    this.y = Math.max(12, Math.min(GAME_H - FRAME_H, this.y + dy * this.speed * dt));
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
  scale = 3,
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
