// Paleta limitada (16 cores, inspirada em PICO-8 com tom sobrenatural)
export const PAL = {
  black: "#0b0a12", night: "#1d1530", plum: "#3b2350", violet: "#5e3a6e",
  ghost: "#9ef0d0", ecto: "#3fbf8f", moss: "#1f5f4a", bone: "#f2ead3",
  sand: "#c9b48a", wood: "#7a4e34", rust: "#a8462f", gold: "#f2c14e",
  sky: "#2c3e6b", stone: "#5a5a6e", ash: "#8f8fa3", blood: "#c2303f",
} as const;
export type PalKey = keyof typeof PAL;

// Paleta dos personagens (compartilhada por todas as variações da base chibi)
export const CHAR_PAL = {
  outline: "#140f18", skinLight: "#f1c8a0", skinMid: "#c98e62", skinDark: "#8a5a3c",
  hairBlack: "#231a1e", hairBrown: "#5a3825", hairBlond: "#d8b45a", hairGray: "#a8a4a0", hairRed: "#9c3d26",
  white: "#f4f0e6", navy: "#26315a", blue: "#3c5c9c", red: "#b8433a", green: "#3f7a4c",
  robe: "#3d2350", robeDark: "#24142f", pink: "#d77a9a", yellow: "#e8c040", jeans: "#3a4f7a",
  brown: "#6b4a32", gray: "#6c6c78", blade: "#c8d0d8", gold: "#f2c14e", blush: "#e8907a", shadow: "#2a1c28",
} as const;
