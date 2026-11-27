// Paleta limitada (16 cores, inspirada em PICO-8 com tom sobrenatural)
export const PAL = {
  black: "#0b0a12", night: "#1d1530", plum: "#3b2350", violet: "#5e3a6e",
  ghost: "#9ef0d0", ecto: "#3fbf8f", moss: "#1f5f4a", bone: "#f2ead3",
  sand: "#c9b48a", wood: "#7a4e34", rust: "#a8462f", gold: "#f2c14e",
  sky: "#2c3e6b", stone: "#5a5a6e", ash: "#8f8fa3", blood: "#c2303f",
} as const;
export type PalKey = keyof typeof PAL;
