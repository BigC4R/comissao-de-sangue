import { getSettings } from "./settings";

export type SfxId="navigate"|"confirm"|"back"|"open"|"camera"|"transition"|"hit"|"success"|"fail";
type Note={frequency:number;endFrequency?:number;duration:number;wave:OscillatorType;level:number;delay?:number};
const sounds:Record<SfxId,Note[]>={
  navigate:[{frequency:340,endFrequency:400,duration:.045,wave:"square",level:.08}],
  confirm:[{frequency:520,duration:.055,wave:"square",level:.12},{frequency:780,duration:.07,wave:"triangle",level:.09,delay:.045}],
  back:[{frequency:420,endFrequency:280,duration:.09,wave:"triangle",level:.11}],
  open:[{frequency:260,endFrequency:520,duration:.12,wave:"square",level:.1}],
  camera:[{frequency:1150,endFrequency:720,duration:.035,wave:"square",level:.12},{frequency:260,duration:.07,wave:"triangle",level:.09,delay:.025}],
  transition:[{frequency:180,endFrequency:72,duration:.24,wave:"sine",level:.13}],
  hit:[{frequency:150,endFrequency:55,duration:.11,wave:"sawtooth",level:.16}],
  success:[{frequency:523,duration:.1,wave:"triangle",level:.12},{frequency:659,duration:.1,wave:"triangle",level:.12,delay:.08},{frequency:784,duration:.16,wave:"triangle",level:.13,delay:.16}],
  fail:[{frequency:260,endFrequency:140,duration:.2,wave:"triangle",level:.13}],
};
let audioContext:AudioContext|null=null;
function getAudioContext(){
  if(typeof window==="undefined")return null;
  const browser=window as Window & {webkitAudioContext?:typeof AudioContext};
  const AudioContextClass=browser.AudioContext||browser.webkitAudioContext;
  if(!AudioContextClass)return null;
  audioContext??=new AudioContextClass();
  if(audioContext.state==="suspended")void audioContext.resume().catch(()=>{});
  return audioContext;
}
export function playSfx(id:SfxId){
  const settings=getSettings();
  if(settings.muted||(settings.muteOnBlur&&typeof document!=="undefined"&&document.hidden)||settings.sfxVolume<=0||settings.masterVolume<=0)return;
  const ctx=getAudioContext();
  if(!ctx)return;
  const volume=(settings.masterVolume*settings.sfxVolume)/10000;
  for(const note of sounds[id]){
    const start=ctx.currentTime+(note.delay??0),osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=note.wave;
    osc.frequency.setValueAtTime(note.frequency,start);
    if(note.endFrequency)osc.frequency.exponentialRampToValueAtTime(note.endFrequency,start+note.duration);
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume*note.level),start+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,start+note.duration);
    osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+note.duration+.01);
  }
}
