// Teclado: setas + WASD; os mesmos comandos aceitam os botões de toque.
export type GameAction = "up" | "down" | "left" | "right" | "start" | "back" | "phone" | "interact" | "inventory";

const keys = new Set<GameAction>();
const pressed = new Set<GameAction>();
const virtualKeys = new Set<GameAction>();
const virtualPressed = new Set<GameAction>();
let pointerPress: { x: number; y: number } | null = null;
const MAP: Record<string, GameAction> = {
  ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down",
  ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
  Enter: "start", Space: "start", Escape: "back", KeyE: "phone", KeyP: "phone", KeyF: "interact", KeyI: "inventory",
};
function down(e: KeyboardEvent) {
  const a = MAP[e.code]; if (!a) return;
  e.preventDefault();
  if (!keys.has(a)) pressed.add(a);
  keys.add(a);
}
function up(e: KeyboardEvent) { const a = MAP[e.code]; if (a) keys.delete(a); }
function clearHeld() { keys.clear(); pressed.clear(); virtualKeys.clear(); virtualPressed.clear(); pointerPress = null; }
function onVisibilityChange() { if (document.hidden) clearHeld(); }
export const Input = {
  attach() { addEventListener("keydown", down); addEventListener("keyup", up); addEventListener("blur", clearHeld); document.addEventListener("visibilitychange", onVisibilityChange); },
  detach() {
    removeEventListener("keydown", down); removeEventListener("keyup", up); removeEventListener("blur", clearHeld); document.removeEventListener("visibilitychange", onVisibilityChange);
    clearHeld();
  },
  setPointer(x: number, y: number) { pointerPress = { x, y }; },
  takePointer() { const point = pointerPress; pointerPress = null; return point; },
  setVirtual(action: GameAction, active: boolean) {
    if (active) {
      if (!virtualKeys.has(action)) virtualPressed.add(action);
      virtualKeys.add(action);
    } else {
      virtualKeys.delete(action);
    }
  },
  clearVirtual() { virtualKeys.clear(); virtualPressed.clear(); },
  held: (a: GameAction) => keys.has(a) || virtualKeys.has(a),
  /** true apenas no quadro em que a tecla foi pressionada */
  justPressed: (a: GameAction) => pressed.has(a) || virtualPressed.has(a),
  endFrame() { pressed.clear(); virtualPressed.clear(); pointerPress = null; },
};