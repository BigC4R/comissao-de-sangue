// Teclado: setas + WASD
const keys = new Set<string>();
const pressed = new Set<string>();
const MAP: Record<string, string> = {
  ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down",
  ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
  Enter: "start", Space: "start", Escape: "back",
};
function down(e: KeyboardEvent) {
  const a = MAP[e.code]; if (!a) return;
  e.preventDefault();
  if (!keys.has(a)) pressed.add(a);
  keys.add(a);
}
function up(e: KeyboardEvent) { const a = MAP[e.code]; if (a) keys.delete(a); }
export const Input = {
  attach() { addEventListener("keydown", down); addEventListener("keyup", up); },
  detach() { removeEventListener("keydown", down); removeEventListener("keyup", up); keys.clear(); },
  held: (a: string) => keys.has(a),
  /** true apenas no quadro em que a tecla foi pressionada */
  justPressed: (a: string) => pressed.has(a),
  endFrame() { pressed.clear(); },
};
