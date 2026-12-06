export type SettingAction = "up"|"down"|"left"|"right"|"start"|"back"|"phone"|"interact"|"inventory";
export type GameSettings = {
  integerScale:boolean; textureFilter:"pixelado"|"suave"; scanlines:boolean; screenShake:boolean; dynamicLighting:boolean;
  masterVolume:number; musicVolume:number; sfxVolume:number; muteOnBlur:boolean; muted:boolean;
  touchSensitivity:number; fontScale:number; highContrast:boolean; reduceFlashes:boolean; pixelPerfectCamera:boolean;
  bindings:Record<SettingAction,string>;
};
const KEY="comissao-settings-v1";
const defaults:GameSettings={
  integerScale:false,textureFilter:"pixelado",scanlines:false,screenShake:true,dynamicLighting:true,
  masterVolume:100,musicVolume:55,sfxVolume:70,muteOnBlur:true,muted:false,
  touchSensitivity:100,fontScale:100,highContrast:false,reduceFlashes:false,pixelPerfectCamera:true,
  bindings:{up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight",start:"Enter",back:"Escape",phone:"KeyE",interact:"KeyF",inventory:"KeyI"},
};
let current:GameSettings=read();
function read():GameSettings{
  if(typeof localStorage==="undefined")return {...defaults,bindings:{...defaults.bindings}};
  try{
    const saved=JSON.parse(localStorage.getItem(KEY)??"{}") as Partial<GameSettings>;
    return {...defaults,...saved,bindings:{...defaults.bindings,...saved.bindings}};
  }catch{return {...defaults,bindings:{...defaults.bindings}};}
}
export function getSettings(){return current;}
export function updateSettings(patch:Partial<GameSettings>){
  current={...current,...patch,bindings:patch.bindings?{...current.bindings,...patch.bindings}:current.bindings};
  try{localStorage.setItem(KEY,JSON.stringify(current));}catch{}
  if(typeof window!=="undefined")window.dispatchEvent(new Event("game-settings-changed"));
}
export function updateBinding(action:SettingAction,code:string){
  const other=Object.entries(current.bindings).find(([name,value])=>name!==action&&value===code);
  const bindings={...current.bindings,[action]:code};
  if(other)bindings[other[0] as SettingAction]=current.bindings[action];
  updateSettings({bindings});
}
export function keyName(code:string){
  return code.replace(/^Arrow/,"").replace(/^Key/,"").replace(/^Digit/,"").replace("Escape","ESC").replace("Enter","ENTER").replace("Space","ESPAÇO").toUpperCase();
}
