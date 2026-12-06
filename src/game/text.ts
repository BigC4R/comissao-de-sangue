import { PAL, type PalKey } from "./palette";
import { getSettings } from "./settings";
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
  const settings=getSettings();
  const readableSize = Math.max(6, Math.round(size*settings.fontScale/100));
  ctx.font = `700 ${readableSize}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = PAL.black;
  ctx.fillText(s, Math.round(x) + 1, Math.round(y) + 1);
  ctx.fillStyle = PAL[color];
  if(settings.highContrast){ctx.lineWidth=1.5;ctx.strokeStyle=PAL.black;ctx.strokeText(s,Math.round(x),Math.round(y));}
  ctx.fillText(s, Math.round(x), Math.round(y));
}
