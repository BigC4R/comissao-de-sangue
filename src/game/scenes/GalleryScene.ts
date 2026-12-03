import { GAME_W } from "../config";
import type { Game } from "../engine";
import { Input } from "../input";
import { PAL } from "../palette";
import { SCENERIES } from "../scenery";
import { text } from "../text";
import type { Scene } from "./Scene";

const DESCRIPTIONS: Record<string, string> = {
  ufv: "Campus e prédios da universidade.",
  "santa-rita": "Praça, ipês e comércio de Viçosa.",
  fundao: "Ruas do Fundão ao anoitecer.",
  "santo-antonio": "Casas no morro do Cantinho do Céu.",
  "bom-jesus": "Morro e estátua do Bom Jesus.",
};

export class GalleryScene implements Scene {
  private selected = 0;
  private justEntered = true;

  constructor(private readonly previous: Scene) {}

  update(_dt: number, game: Game) {
    if (this.justEntered) {
      this.justEntered = false;
      return;
    }

    const pointer = Input.takePointer();
    if (pointer && pointer.y >= 106) {
      if (pointer.x < 56) this.selected = (this.selected + SCENERIES.length - 1) % SCENERIES.length;
      else if (pointer.x > 200) game.setScene(this.previous);
      else this.next();
      return;
    }

    if (Input.justPressed("back") || Input.justPressed("gallery")) {
      game.setScene(this.previous);
      return;
    }
    if (Input.justPressed("left") || Input.justPressed("up")) {
      this.selected = (this.selected + SCENERIES.length - 1) % SCENERIES.length;
    }
    if (Input.justPressed("right") || Input.justPressed("down") || Input.justPressed("start")) this.next();
  }

  private next() {
    this.selected = (this.selected + 1) % SCENERIES.length;
  }

  draw(ctx: CanvasRenderingContext2D, game: Game) {
    const scenery = SCENERIES[this.selected];
    if (!scenery) return;
    scenery.draw(ctx, game.time);

    ctx.fillStyle = PAL.black;
    ctx.fillRect(0, 0, GAME_W, 15);
    ctx.fillStyle = PAL.ghost;
    ctx.fillRect(0, 14, GAME_W, 1);
    text(ctx, "GALERIA DE CENÁRIOS", 128, 4, 6, "bone");

    ctx.fillStyle = "rgba(11, 10, 18, 0.9)";
    ctx.fillRect(0, 106, GAME_W, 38);
    ctx.fillStyle = PAL.ghost;
    ctx.fillRect(0, 106, GAME_W, 1);
    text(ctx, scenery.name, 128, 109, 7, "gold");
    const description = DESCRIPTIONS[scenery.id] ?? "";
    text(ctx, description, 128, 119, 4, "bone");
    text(ctx, "← / → TROCAR   A: PRÓXIMO   G/ESC: SAIR", 128, 132, 3, "ghost");
    text(ctx, `${this.selected + 1}/${SCENERIES.length}`, 246, 4, 4, "gold", "right");
  }
}
