import type { Game } from "../engine";

// Contrato de toda cena do jogo
export interface Scene {
  enter?(game: Game): void;
  update(dt: number, game: Game): void;
  draw(ctx: CanvasRenderingContext2D, game: Game): void;
  exit?(): void;
}
