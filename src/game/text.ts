import { PAL, type PalKey } from "./palette";
export const FONT = '"Press Start 2P", monospace';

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
  // Three and four pixel glyphs lose their counters and accents when enlarged on screen.
  const readableSize = Math.max(5, size);
  ctx.font = `${readableSize}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = PAL[color];
  ctx.fillText(s, Math.round(x), Math.round(y));
}
