export type MusicId = "haunted" | "dungeon" | "chase" | "creepy" | "battle";
import { getSettings, updateSettings } from "./settings";
export const MUSIC_TRACKS = [
  { id: "haunted", name: "8-bit Haunted House Theme", author: "Wolfgang_", url: "https://opengameart.org/sites/default/files/hauntedcastle.mp3", source: "https://opengameart.org/content/8-bit-haunted-house-theme" },
  { id: "dungeon", name: "Lost in a bad place", author: "congusbongus", url: "https://opengameart.org/sites/default/files/lost.ogg", source: "https://opengameart.org/content/lost-in-a-bad-place-horror-ambience-loop" },
  { id: "chase", name: "Chase!", author: "Ted Kerr (Wolfgang_)", url: "https://opengameart.org/sites/default/files/Chase.ogg", source: "https://opengameart.org/content/chase" },
  { id: "creepy", name: "Creepy", author: "TokyoGeisha", url: "https://opengameart.org/sites/default/files/CrEEP.ogg", source: "https://opengameart.org/content/creepy" },
  { id: "battle", name: "Chiptune Battle Music", author: "pmiller", url: "https://opengameart.org/sites/default/files/battle_music_01-loop.ogg", source: "https://opengameart.org/content/chiptune-battle-music" },
] as const;

let audio: HTMLAudioElement | null = null;
let current: MusicId | null = null;
let listenersAttached = false;
function effectiveVolume(){const s=getSettings();return s.muted||(s.muteOnBlur&&typeof document!=="undefined"&&document.hidden)?0:(s.masterVolume*s.musicVolume)/10000;}
function refreshVolume(){if(audio)audio.volume=effectiveVolume();}
function ensureAudioListeners(){if(listenersAttached||typeof window==="undefined")return;listenersAttached=true;window.addEventListener("game-settings-changed",refreshVolume);document.addEventListener("visibilitychange",refreshVolume);}
let playbackListenersAttached = false;
function clearPlaybackListeners() {
  if (!playbackListenersAttached || typeof window === "undefined") return;
  window.removeEventListener("pointerdown", resumeAudio);
  window.removeEventListener("keydown", resumeAudio);
  playbackListenersAttached = false;
}
function scheduleResume() {
  if (typeof window === "undefined" || playbackListenersAttached) return;
  window.addEventListener("pointerdown", resumeAudio);
  window.addEventListener("keydown", resumeAudio);
  playbackListenersAttached = true;
}
function resumeAudio() {
  if (!audio) return;
  const currentAudio = audio;
  void currentAudio.play().then(() => { if (audio === currentAudio) clearPlaybackListeners(); }).catch(() => {});
}
export function setMusicVolume(value: number) {
  updateSettings({musicVolume:Math.round(Math.max(0,Math.min(1,value))*100)});
  refreshVolume();
}
export function toggleMusicMute() {
  updateSettings({muted:!getSettings().muted});
  refreshVolume();
  return getSettings().muted;
}
export function isMusicMuted() { return getSettings().muted; }
export function getMusicVolume() { return getSettings().musicVolume/100; }
export function playMusic(id: MusicId) {
  if (current === id) { if (audio?.paused) scheduleResume(); return; }
  const track = MUSIC_TRACKS.find((item) => item.id === id);
  if (!track) return;
  ensureAudioListeners();
  audio?.pause();
  audio = new Audio(track.url);
  audio.loop = true;
  audio.volume = effectiveVolume();
  current = id;
  const currentAudio = audio;
  void currentAudio.play().then(() => clearPlaybackListeners()).catch(() => scheduleResume());
}
export function stopMusic() { audio?.pause(); clearPlaybackListeners(); audio = null; current = null; }
