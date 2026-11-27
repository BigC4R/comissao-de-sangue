import { GAME_W, GAME_H } from "../config";
import { Input } from "../input";
import { Sprites } from "../sprites";

export class Player {
  speed = 60; // pixels por segundo
  moving = false;
  facing = 1;
  constructor(public x: number, public y: number) {}

  update(dt: number) {
    let dx = 0, dy = 0;
    if (Input.held("left")) dx -= 1;
    if (Input.held("right")) dx += 1;
    if (Input.held("up")) dy -= 1;
    if (Input.held("down")) dy += 1;
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
    if (dx) this.facing = Math.sign(dx);
    this.moving = dx !== 0 || dy !== 0;
    this.x = Math.max(0, Math.min(GAME_W - 16, this.x + dx * this.speed * dt));
    this.y = Math.max(12, Math.min(GAME_H - 16, this.y + dy * this.speed * dt));
  }
  draw(ctx: CanvasRenderingContext2D, t: number) {
    const frame = this.moving && Math.floor(t * 8) % 2 ? Sprites.vendorB : Sprites.vendorA;
    if (!frame) return;
    const x = Math.round(this.x), y = Math.round(this.y);
    ctx.save();
    if (this.facing < 0) { ctx.translate(x + 16, y); ctx.scale(-1, 1); ctx.drawImage(frame, 0, 0); }
    else ctx.drawImage(frame, x, y);
    ctx.restore();
  }
}
