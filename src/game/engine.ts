import { GAME_W, GAME_H } from "./config";
import { Input } from "./input";
import { Sprites } from "./sprites";
import type { Scene } from "./scenes/Scene";
import { GalleryScene } from "./scenes/GalleryScene";
import { PAL } from "./palette";
import { text } from "./text";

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
      const pointer = Input.takePointer();
      const openGallery = pointer !== null && pointer.x <= 78 && pointer.y <= 16;
      if (pointer && !openGallery) Input.setPointer(pointer.x, pointer.y);
      if (!(this.scene instanceof GalleryScene) && (openGallery || Input.justPressed("gallery"))) {
        this.setScene(new GalleryScene(this.scene));
      }
      this.scene.update(dt, this);
      this.scene.draw(this.ctx, this);
      if (!(this.scene instanceof GalleryScene)) {
        this.ctx.fillStyle = PAL.black;
        this.ctx.fillRect(2, 2, 74, 12);
        this.ctx.fillStyle = PAL.ghost;
        this.ctx.fillRect(2, 2, 74, 1);
        text(this.ctx, "G: GALERIA", 6, 5, 4, "bone", "left", null);
      }
      Input.endFrame();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  setScene(s: Scene) { this.scene.exit?.(); this.scene = s; s.enter?.(this); }
  stop() { cancelAnimationFrame(this.raf); Input.detach(); }
}
