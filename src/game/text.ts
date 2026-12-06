import { PAL, type PalKey } from "./palette";
export const FONT = 'Arial, "Segoe UI", sans-serif';

/** Render pixel text at a readable size without offset shadows that blur the glyphs. */
export function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  size = 8,
  color: PalKey = "bone",
  align: CanvasTextAlign = "center",
  _shadow: PalKey | null = null,
) {
  // A clean screen font keeps small Portuguese labels readable at game scale.
  const readableSize = Math.max(6, size);
  ctx.font = `700 ${readableSize}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = PAL.black;
  ctx.fillText(s, Math.round(x) + 1, Math.round(y) + 1);
  ctx.fillStyle = PAL[color];
  ctx.fillText(s, Math.round(x), Math.round(y));
}
