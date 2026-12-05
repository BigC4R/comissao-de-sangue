import { PAL, type PalKey } from "./palette";
export const FONT = '"Press Start 2P", monospace';

/** Pixel text with crisp edges, strong contrast, and no doubled drop shadow. */
export function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  size = 8,
  color: PalKey = "bone",
  align: CanvasTextAlign = "center",
  shadow: PalKey | null = "black",
) {
  // Tiny 3px labels become muddy when the canvas is enlarged on screen.
  const readableSize = Math.max(4, size);
  ctx.font = `${readableSize}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.imageSmoothingEnabled = false;

  const px = Math.round(x);
  const py = Math.round(y);
  if (shadow) {
    // A one-pixel outline keeps lettering legible without the old offset blur.
    ctx.lineWidth = 1;
    ctx.lineJoin = "miter";
    ctx.strokeStyle = PAL[shadow];
    ctx.strokeText(s, px, py);
  }
  ctx.fillStyle = PAL[color];
  ctx.fillText(s, px, py);
}
