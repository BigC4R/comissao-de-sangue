import { GAME_W, GAME_H } from "./config";
import { Input } from "./input";
import { Sprites } from "./sprites";
import type { Scene } from "./scenes/Scene";

// Loop principal + gerenciador de cenas
export class Game {
  ctx: CanvasRenderingContext2D;
  scene: Scene;
  time = 0;
  private raf = 0;
  private last = 0;

  constructor(public canvas: HTMLCanvasElement, initial: Scene) {
    canvas.width = GAME_W; canvas.height = GAME_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Seu navegador não conseguiu abrir o jogo.");
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    Sprites.load();
    this.scene = initial;
  }
  start() {
    Input.attach();
    this.scene.enter?.(this);
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - (this.last || t)) / 1000);
      this.last = t; this.time += dt;
      this.scene.update(dt, this);
      this.scene.draw(this.ctx, this);
      Input.endFrame();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  setScene(s: Scene) { this.scene.exit?.(); this.scene = s; s.enter?.(this); }
  stop() { cancelAnimationFrame(this.raf); Input.detach(); }
}
