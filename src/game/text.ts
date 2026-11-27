import { PAL, type PalKey } from "./palette";
export const FONT = '"Press Start 2P", monospace';
export function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number,
  size = 8, color: PalKey = "bone", align: CanvasTextAlign = "center", shadow: PalKey | null = "black") {
  ctx.font = `${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = "top";
  if (shadow) { ctx.fillStyle = PAL[shadow]; ctx.fillText(s, Math.round(x) + 1, Math.round(y) + 1); }
  ctx.fillStyle = PAL[color]; ctx.fillText(s, Math.round(x), Math.round(y));
}
