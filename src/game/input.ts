// Teclado: setas + WASD; os mesmos comandos aceitam os botões de toque.
export type GameAction = "up" | "down" | "left" | "right" | "start" | "back" | "phone" | "interact" | "inventory";

import { getSettings, updateBinding, type SettingAction } from "./settings";
import { playSfx } from "./sfx";

const keys = new Set<GameAction>();
const pressed = new Set<GameAction>();
const heldCodes = new Map<string, GameAction>();
let remapping: SettingAction | null = null;
const virtualKeys = new Set<GameAction>();
const virtualPressed = new Set<GameAction>();
let pointerPress: { x: number; y: number } | null = null;
const ALIASES: Record<string, GameAction> = { Escape:"back",Backspace:"back",KeyW:"up",KeyS:"down",KeyA:"left",KeyD:"right",Space:"start",KeyP:"phone",KeyU:"inventory" };
function down(e: KeyboardEvent) {
  if (remapping) { e.preventDefault(); if (e.code !== "Escape") updateBinding(remapping, e.code); remapping = null; return; }
  const custom = Object.entries(getSettings().bindings).find((entry) => entry[1] === e.code);
  const a = custom ? custom[0] as GameAction : ALIASES[e.code];
  if (!a) return;
  e.preventDefault();
  const firstPress=!keys.has(a);
  if (firstPress) pressed.add(a);
  keys.add(a); heldCodes.set(e.code, a);
  if(firstPress)playActionSound(a);
}
function up(e: KeyboardEvent) { const a = heldCodes.get(e.code); if (a) { keys.delete(a); heldCodes.delete(e.code); } }
function playActionSound(action:GameAction){if(action==="start"||action==="interact")playSfx("confirm");else if(action==="back")playSfx("back");else if(action==="phone"||action==="inventory")playSfx("open");}
function clearHeld() { keys.clear(); pressed.clear(); heldCodes.clear(); virtualKeys.clear(); virtualPressed.clear(); pointerPress = null; }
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
      if (!virtualKeys.has(action)) { virtualPressed.add(action); playActionSound(action); }
      virtualKeys.add(action);
    } else {
      virtualKeys.delete(action);
    }
  },
  clearVirtual() { virtualKeys.clear(); virtualPressed.clear(); },
  beginRemap(action: SettingAction) { remapping = action; clearHeld(); },
  isRemapping() { return remapping !== null; },
  virtualHeld(a: GameAction) { return virtualKeys.has(a); },
  held: (a: GameAction) => keys.has(a) || virtualKeys.has(a),
  /** true apenas no quadro em que a tecla foi pressionada */
  justPressed: (a: GameAction) => pressed.has(a) || virtualPressed.has(a),
  endFrame() { pressed.clear(); virtualPressed.clear(); pointerPress = null; },
};