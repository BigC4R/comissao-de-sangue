export type SettingAction = "up"|"down"|"left"|"right"|"start"|"back"|"phone"|"interact"|"inventory";
export type GameSettings = {
  integerScale:boolean; textureFilter:"pixelado"|"suave"; scanlines:boolean; screenShake:boolean; dynamicLighting:boolean;
  masterVolume:number; musicVolume:number; sfxVolume:number; muteOnBlur:boolean; muted:boolean;
  touchSensitivity:number; fontScale:number; highContrast:boolean; reduceFlashes:boolean; pixelPerfectCamera:boolean;
  bindings:Record<SettingAction,string>;
};
const KEY="comissao-settings-v1";
const actions:SettingAction[]=["up","down","left","right","start","back","phone","interact","inventory"];
const defaults:GameSettings={
  integerScale:false,textureFilter:"pixelado",scanlines:false,screenShake:true,dynamicLighting:true,
  masterVolume:100,musicVolume:55,sfxVolume:70,muteOnBlur:true,muted:false,
  touchSensitivity:100,fontScale:100,highContrast:false,reduceFlashes:false,pixelPerfectCamera:true,
  bindings:{up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight",start:"Enter",back:"Escape",phone:"KeyE",interact:"KeyF",inventory:"KeyI"},
};
const isRecord=(value:unknown):value is Record<string,unknown> => typeof value==="object"&&value!==null&&!Array.isArray(value);
const bounded=(value:unknown,fallback:number,min:number,max:number) => typeof value==="number"&&Number.isFinite(value)?Math.max(min,Math.min(max,Math.round(value))):fallback;
const bool=(value:unknown,fallback:boolean) => typeof value==="boolean"?value:fallback;
const safeCode=(value:unknown):value is string => typeof value==="string"&&/^(Arrow(Up|Down|Left|Right)|Key[A-Z]|Digit[0-9]|Numpad[0-9]|F([1-9]|1[0-2])|Enter|Escape|Space|Tab|Backspace|Delete|Home|End|PageUp|PageDown|Insert)$/.test(value);
function sanitizeSettings(value:unknown):GameSettings{
  const saved=isRecord(value)?value:{};
  const rawBindings=isRecord(saved.bindings)?saved.bindings:{};
  const bindings={} as Record<SettingAction,string>;
  const used=new Set<string>();
  for(const action of actions){
    const code=rawBindings[action];
    if(safeCode(code)&&!used.has(code)){bindings[action]=code;used.add(code);}
  }
  for(const action of actions){
    if(bindings[action])continue;
    const choices=[defaults.bindings[action],"KeyQ","KeyR","KeyT","KeyY","KeyU","KeyO","KeyP","Digit0","Digit1","Digit2","Numpad0","F11","F12"];
    const fallback=choices.find((code)=>!used.has(code))??"F12";
    bindings[action]=fallback;
    used.add(fallback);
  }
  return {
    integerScale:bool(saved.integerScale,defaults.integerScale),
    textureFilter:saved.textureFilter==="suave"?"suave":"pixelado",
    scanlines:bool(saved.scanlines,defaults.scanlines),
    screenShake:bool(saved.screenShake,defaults.screenShake),
    dynamicLighting:bool(saved.dynamicLighting,defaults.dynamicLighting),
    masterVolume:bounded(saved.masterVolume,defaults.masterVolume,0,100),
    musicVolume:bounded(saved.musicVolume,defaults.musicVolume,0,100),
    sfxVolume:bounded(saved.sfxVolume,defaults.sfxVolume,0,100),
    muteOnBlur:bool(saved.muteOnBlur,defaults.muteOnBlur),
    muted:bool(saved.muted,defaults.muted),
    touchSensitivity:bounded(saved.touchSensitivity,defaults.touchSensitivity,25,200),
    fontScale:bounded(saved.fontScale,defaults.fontScale,75,200),
    highContrast:bool(saved.highContrast,defaults.highContrast),
    reduceFlashes:bool(saved.reduceFlashes,defaults.reduceFlashes),
    pixelPerfectCamera:bool(saved.pixelPerfectCamera,defaults.pixelPerfectCamera),
    bindings,
  };
}
function read():GameSettings{
  try{
    const raw=localStorage.getItem(KEY);
    if(!raw||raw.length>10000)return sanitizeSettings(null);
    return sanitizeSettings(JSON.parse(raw) as unknown);
  }catch{return sanitizeSettings(null);}
}
let current:GameSettings=read();
export function getSettings(){return current;}
export function updateSettings(patch:Partial<GameSettings>){
  const changes=isRecord(patch)?patch:{};
  const patchBindings=isRecord(changes.bindings)?changes.bindings:{};
  current=sanitizeSettings({...current,...changes,bindings:{...current.bindings,...patchBindings}});
  try{localStorage.setItem(KEY,JSON.stringify(current));}catch{}
  if(typeof window!=="undefined")window.dispatchEvent(new Event("game-settings-changed"));
}
export function updateBinding(action:SettingAction,code:string){
  if(!actions.includes(action)||!safeCode(code))return;
  const other=Object.entries(current.bindings).find(([name,value])=>name!==action&&value===code);
  const bindings={...current.bindings,[action]:code};
  if(other)bindings[other[0] as SettingAction]=current.bindings[action];
  updateSettings({bindings});
}
export function keyName(code:string){
  return code.replace(/^Arrow/,"").replace(/^Key/,"").replace(/^Digit/,"").replace("Escape","ESC").replace("Enter","ENTER").replace("Space","ESPAÇO").toUpperCase();
}
