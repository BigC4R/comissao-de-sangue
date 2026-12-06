import { GAME_W, GAME_H } from "./config";
import { Input } from "./input";
import { Sprites } from "./sprites";
import { getSettings } from "./settings";
import type { Scene } from "./scenes/Scene";

// Loop principal + gerenciador de cenas
export class Game {
  ctx: CanvasRenderingContext2D;
  scene: Scene;
  time = 0;
  private raf = 0;
  private last = 0;
  private accumulator = 0;

  constructor(public canvas: HTMLCanvasElement, initial: Scene) {
    canvas.width = GAME_W * 2; canvas.height = GAME_H * 2;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Seu navegador não conseguiu abrir o jogo.");
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = getSettings().textureFilter === "suave";
    this.ctx.scale(2, 2);
    Sprites.load();
    this.scene = initial;
  }
  start() {
    Input.attach();
    this.scene.enter?.(this);
    const tick = (t: number) => {
      const frameDt = Math.min(0.25, (t - (this.last || t)) / 1000);
      this.last = t; this.accumulator += frameDt;
      const fixedDt = 1 / 60;
      let updated = false;
      while (this.accumulator >= fixedDt) {
        this.time += fixedDt;
        this.scene.update(fixedDt, this);
        this.accumulator -= fixedDt;
        if (!updated) { Input.endFrame(); updated = true; }
      }
      this.ctx.imageSmoothingEnabled = getSettings().textureFilter === "suave";
      this.scene.draw(this.ctx, this);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  setScene(s: Scene) { this.scene.exit?.(); this.scene = s; s.enter?.(this); }
  stop() { cancelAnimationFrame(this.raf); Input.detach(); }
}
