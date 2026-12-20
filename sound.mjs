import {createStartupAmbience} from './startup-ambience.mjs?v=0.1.157';
import {CHARTER_NAMES} from './fleet.mjs?v=0.1.189';
import {ROSTER} from './roster.mjs?v=0.1.201';
// Use the exact local Bells voice, or leave the reveal unspoken.
export const MIX=Object.freeze({master:.80,effects:2.10,bellsRate:1.95,bellsVolume:1});
const spokenNames=new Set([...ROSTER.map(([name])=>name),...CHARTER_NAMES]);
const scale=[329.63,392,440,493.88,587.33,659.25,783.99,880];
const levelKey='pack-sfx-enabled',voiceKey='pack-announcer-enabled';
const appleBells=v=>/^com\.apple\.(?:speech\.synthesis\.voice|voice\.(?:compact|enhanced|premium)\.[a-z-]+)\.bells$/i.test(v.voiceURI??'');
export function findBells(voices){
 const local=voices.filter(v=>v.localService!==false);
 return local.find(appleBells)??local.find(v=>v.name?.trim().toLowerCase()==='bells')??null;
}
export function createSound(host=globalThis,voiceChanged=()=>{}){
 let ctx,bus,fx,noise,enabled=true,voiceEnabled=false,queued=0,nextCombat=0,nextMenu=0,nextHackStep=0,voiceRun=0,nativeActive=false,nativeFailed=false;
 const speech=host.speechSynthesis;
 const nativeVoice=()=>!nativeFailed&&host.SpeechSynthesisUtterance?findBells(speech?.getVoices?.()??[]):null;
 function clearSpeech(){
  if(nativeActive){speech?.cancel?.();nativeActive=false;}
 }
 try{enabled=host.localStorage.getItem(levelKey)!=='0';voiceEnabled=host.localStorage.getItem(voiceKey)==='1';}catch{}
 const ambience=createStartupAmbience(host,enabled);
 function stopVoice(){
  voiceRun++;clearSpeech();
 }
 function setVoice(value){
  voiceEnabled=!!value;try{host.localStorage.setItem(voiceKey,voiceEnabled?'1':'0');}catch{}
  if(!voiceEnabled)stopVoice();
 }
 function primeVoice(){
  const voice=nativeVoice();
  if(!enabled||!voiceEnabled||!voice||host.document?.hidden)return;
  try{
   const unlock=new host.SpeechSynthesisUtterance('Bells');
   unlock.voice=voice;unlock.volume=0;nativeActive=true;speech.speak(unlock);
  }catch{}
 }
 function announce(name,{sync=false}={}){
  if(!enabled||!voiceEnabled||host.document?.hidden||!spokenNames.has(name))return;
  const voice=nativeVoice();if(!voice)return;
  try{
   // Prevent animated Standard reveals from stacking stale announcements.
   if(sync)clearSpeech();
   const line=new host.SpeechSynthesisUtterance(name),run=voiceRun;
   line.voice=voice;line.rate=MIX.bellsRate;line.volume=MIX.bellsVolume;
   line.onerror=e=>{
    if(run!==voiceRun||['canceled','interrupted'].includes(e.error))return;
    nativeFailed=true;stopVoice();voiceChanged();
   };
   // Keep the effects bus steady whether this device has Bells or not.
   nativeActive=true;speech.speak(line);
  }catch{nativeFailed=true;stopVoice();voiceChanged();}
 }
 function set(value){
  enabled=!!value;
  try{host.localStorage.setItem(levelKey,enabled?'1':'0');}catch{}
  ambience.set(enabled);
  if(bus)bus.gain.setTargetAtTime(enabled ? MIX.master : 0,ctx.currentTime,.013);
  if(!enabled)stopVoice();
 }
 function make(){
  const Audio=host.AudioContext||host.webkitAudioContext;
  if(!Audio)return false;
  ctx=new Audio();
  bus=ctx.createGain();bus.gain.value=MIX.master;
  fx=ctx.createGain();fx.gain.value=MIX.effects;fx.connect(bus);
  const stop=ctx.createDynamicsCompressor();
  stop.threshold.value=-16;stop.knee.value=10;stop.ratio.value=5;stop.attack.value=.003;stop.release.value=.14;
  bus.connect(stop);
  if(ctx.createWaveShaper){
   const limit=ctx.createWaveShaper();
   const knee=.70,headroom=.24;
   limit.curve=Float32Array.from({length:2049},(_,i)=>{
    const x=i/1024-1,a=Math.abs(x);
    return a<=knee?x:Math.sign(x)*(knee+headroom*Math.tanh((a-knee)/headroom));
   });
   stop.connect(limit);limit.connect(ctx.destination);
  }else stop.connect(ctx.destination);
  noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.55),ctx.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  return true;
 }
 function ready(){return ctx?.state==='running'&&enabled&&!host.document?.hidden;}
 function envelope(t,d,v,attack=.009){
  const g=ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+attack);
  g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(fx);return g;
 }
 function tone(t,h,d,v,type='sine',end=h,attack=.009){
  const o=ctx.createOscillator(),g=envelope(t,d,v,attack);o.type=type;o.frequency.setValueAtTime(h,t);
  if(end!==h)o.frequency.exponentialRampToValueAtTime(end,t+d);
  o.connect(g);o.onended=()=>{o.disconnect();g.disconnect();};o.start(t);o.stop(t+d+.015);
 }
 function foil(t,d,v,start,end,attack=.008){
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=envelope(t,d,v,attack);
  src.buffer=noise;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(start,t);f.frequency.exponentialRampToValueAtTime(end,t+d);
  src.connect(f);f.connect(g);src.onended=()=>{src.disconnect();f.disconnect();g.disconnect();};src.start(t);src.stop(t+d+.012);
 }
 const bells=(t,notes,step,v,d=.28)=>notes.forEach((n,i)=>{
  const at=t+i*step;tone(at,n,d,v,'triangle');
  tone(at,n*2.01,d*.55,v*.30);
 });
 const soft=(t,notes,step,v,d)=>notes.forEach((n,i)=>{
  const at=t+i*step;tone(at,n,d,v,'sine',n,.019);
  tone(at,n*2.37,d*.66,v*.23,'sine',n*2.37,.020);
  tone(at,n*3.78,d*.38,v*.082,'sine',n*3.78,.027);
 });
 function play(event,tier=0){
  if(!ready())return;
  const t=ctx.currentTime+.006;
  if(['hit','heal','guard','ability','knockout'].includes(event)){
   // At faster arena speeds, mix one readable cue instead of machine-gun audio.
   if(t<nextCombat)return;nextCombat=t+.115;
  }
  if(event.startsWith('menu-')){
   if(t<nextMenu)return;
   nextMenu=t+.035;
  }
  switch(event){
   case 'seal':
    soft(t,[247,370],.071,.085,.38);foil(t,.29,.055,510,1670,.095);break;
   case 'rip':
    foil(t,.066,.20,1300,400,.003);foil(t+.021,.17,.27,4800,1200,.006);
    foil(t+.079,.093,.16,3050,690,.004);tone(t+.075,142,.10,.065,'triangle',67,.004);
    foil(t+.127,.15,.077,1220,670,.013);soft(t+.114,[557,833],.044,.066,.32);break;
   case 'therian-roar':
    // Metallic attack, then a broken throat growl with two resonant bands.
    foil(t,.095,.14,4100,740,.005);
    foil(t+.03,.53,.24,900,175,.12);foil(t+.060,.48,.16,1580,460,.09);
    tone(t+.055,73,.52,.075,'triangle',38,.12);
    for(let i=0;i<8;i++)foil(t+.076+i*.045,.12,.067*(1-i*.078),590-i*43,245-i*15,.012);
    break;
   case 'card-fly':
    foil(t,.26,.065,450,1500,.068);soft(t+.036,[329.63,493.88,659.25],.064,.079,.49);break;
   case 'card-land':
    soft(t,[499,741],.025,.062,.31);break;
   case 'card-flip':
    soft(t,[373,558],.070,.070,.38);break;
   case 'reveal': {
    const base=scale[tier]??scale[0];
    soft(t,[base,base*1.5,...(tier>=1?[base*2]:[]),...(tier>=3?[base*2.52]:[])],.047,.103+tier*.010,.57);
    if(tier>=2)tone(t+.035,base/2,.56,.037,'sine',base/2,.08);
    if(tier>=4)soft(t+.22,[base*3,base*4],.082,.036,.57);
    break;
   }
   case 'celebrate-discovery':
    soft(t+.047,[311.13,466.16],.076,.038,.57);break;
   case 'celebrate-milestone':
    soft(t+.082,[349.23,523.25,698.46],.069,.044,.63);break;
   case 'celebrate-record': {
    const root=scale[tier]??440;
    tone(t+.04,root/2,.7,.045,'sine',root/2,.067);
    soft(t+.087,[root,root*1.5,root*2,root*2.52,root*3],.071,.055,.70);break;
   }
   case 'carrier-open':
    tone(t,185,.09,.08,'triangle',116,.003);foil(t+.038,.12,.082,2300,420,.004);break;
   case 'carrier-install':
    foil(t,.18,.13,2100,530,.01);tone(t+.045,84,.38,.13,'sawtooth',126,.026);
    [0,.07,.14].forEach(at=>foil(t+.18+at,.075,.09,3300,770,.004));break;
   case 'carrier-ready':
    tone(t,128,.16,.115,'triangle',62,.004);foil(t+.014,.14,.105,2700,560,.004);
    bells(t+.09,[369,554],.052,.052,.26);break;
   case 'carrier-upgrade':
    foil(t,.14,.085,850,2900,.018);tone(t+.046,103,.21,.09,'triangle',212,.015);
    foil(t+.22,.119,.12,3400,520,.004);break;
   case 'carrier-salvage':
    foil(t,.31,.14,3600,280,.012);tone(t+.045,122,.27,.12,'triangle',51,.018);
    foil(t+.22,.11,.08,1550,390,.004);break;
   case 'blue-open':
    foil(t,.21,.052,410,2900,.032);soft(t,[196,293.66,392],.052,.058,.28);break;
   case 'blue-deal':
    tone(t,350,.072,.055,'triangle',190,.003);tone(t+.032,633,.055,.049,'sine',260,.003);
    for(let i=0;i<4;i++){const at=t+.065+i*.061;foil(at,.077,.064,3200,720,.005);tone(at+.037,127+i*17,.051,.041,'triangle',76,.003);}break;
   case 'blue-hit':
    foil(t,.115,.074,3950,660,.003);tone(t+.067,148,.093,.064,'triangle',74,.004);tone(t+.069,675,.042,.035,'sine',440,.004);break;
   case 'blue-stand':
    tone(t,780,.07,.035,'sine',420,.004);foil(t+.066,.12,.073,1100,3350,.015);
    tone(t+.157,142,.12,.066,'triangle',69,.004);foil(t+.163,.082,.045,2300,700,.004);break;
   case 'blue-fold':
    foil(t,.22,.070,2750,450,.018);tone(t+.065,225,.23,.055,'triangle',89,.008);
    soft(t+.20,[220,164.81],.075,.037,.21);break;
   case 'blue-win': {
    const at=t+(tier ? .33 : 0);foil(at,.25,.048,950,5500,.022);
    for(let i=0;i<4;i++)tone(at+.037*i,760+i*103,.063,.038,'triangle',410,.003);
    bells(at+.098,[392,523.25,659.25,783.99,1046.5],.071,.082,.43);
    soft(at+.36,[261.63,392],.04,.046,.44);break;
   }
   case 'blue-loss': {
    const at=t+(tier ? .31 : 0);tone(at,190,.36,.073,'triangle',71,.009);
    foil(at+.047,.165,.042,1750,320,.018);soft(at+.14,[246.94,196,130.81],.093,.053,.34);break;
   }
   case 'blue-push': {
    const at=t+(tier ? .31 : 0);tone(at,490,.077,.055,'triangle',370,.004);
    tone(at+.059,580,.092,.05,'triangle',420,.004);
    bells(at+.122,[349.23,440,349.23],.059,.049,.24);break;
   }
   case 'blue-close':foil(t,.135,.047,2400,470,.016);tone(t+.034,196,.18,.044,'sine',90,.012);break;
   case 'claim':bells(t,[392,523.25,659.25],.042,.074);break;
   case 'upgrade':bells(t,[329.63,440,659.25,880],.057,.083);break;
   case 'merge':foil(t,.24,.14,560,4400,.08);bells(t+.07,[220,329.63,440,659.25],.045,.09,.37);break;
   case 'deploy':bells(t,[293.66,440],.049,.059,.17);break;
   case 'remove':bells(t,[440,293.66],.04,.052,.14);break;
   case 'jump':foil(t,.49,.14,410,4400,.18);tone(t,65,.63,.109,'triangle',190,.14);bells(t+.18,[196,246.94,392],.13,.042,.27);break;
   case 'arrival':bells(t,[293.66,440,587.33],.075,.058,.34);break;
   case 'start':tone(t,98,.42,.135,'triangle',147,.075);bells(t+.045,[196,293.66,392],.067,.046);break;
   case 'rank-promotion':
    tone(t,70,.62,.14,'triangle',140,.038);foil(t,.30,.075,420,3900,.076);
    bells(t+.025,[220,330,440,660],.075,.11,.53);
    soft(t+.328,[880,1320],.09,.105,.46);
    tone(t+.333,220,.48,.12,'triangle',207,.016);break;
   case 'win':bells(t,[261.63,392,523.25,659.25,783.99],.075,.088,.4);break;
   case 'loss':bells(t,[293.66,246.94,196],.12,.069,.35);break;
   case 'hit':foil(t,.085,.125,2480,290);tone(t,134,.105,.068,'triangle',62);break;
   case 'heal':bells(t,[523.25,783.99],.032,.042,.18);break;
   case 'guard':foil(t,.13,.104,2800,520);tone(t,262,.11,.055,'triangle',188);break;
   case 'ability':bells(t,[293.66,440,587.33],.032,.052,.2);break;
   case 'knockout':tone(t,156,.25,.086,'triangle',55);break;
   case 'hack-open':
    foil(t,.13,.04,540,3150,.02);tone(t,139,.20,.077,'triangle',255,.013);
    bells(t+.08,[370,555,740],.046,.068,.19);break;
   case 'hack-pin':
    tone(t,scale[tier%5],.083,.072,'triangle',scale[tier%5]*1.44,.003);
    tone(t+.024,scale[tier%5]*2,.061,.046,'sine',scale[tier%5]*2.23,.004);break;
   case 'hack-zip': case 'hack-retract':
    if(t<nextHackStep)break;
    nextHackStep=t+.028;
    foil(t,.053,.04,event==='hack-zip'?1400:3100,event==='hack-zip'?3850:870,.003);
    tone(t,scale[tier%5]*1.4,.057,.041,'sine',scale[tier%5]*(event==='hack-zip'?2.7:1),.003);break;
   case 'hack-blocked':
    foil(t,.066,.036,3980,980,.004);tone(t,187,.077,.050,'square',122,.004);break;
   case 'hack-powered': {
    const f=scale[tier%5];foil(t,.082,.041,2900,620,.004);
    bells(t+.014,[f,f*1.5,f*2],.043,.074,.24);break;
   }
   case 'hack-solved':
    tone(t,92,.5,.092,'triangle',165,.028);
    bells(t+.04,[392,523.25,659.25,783.99,1046.5],.052,.094,.34);break;
   case 'hack-cache':
    foil(t,.23,.075,660,4790,.022);tone(t,117,.38,.076,'triangle',198,.021);
    soft(t+.074,[440,660,880,1320],.052,.09,.3);break;
   case 'hack-reset': case 'hack-close':
    foil(t,.106,.042,3600,730,.012);tone(t,460,.16,.055,'sine',151,.005);break;
   case 'menu-open': // Rising scanner sweep, then the holo panel locks on.
    tone(t,152,.158,.055,'triangle',289,.013);
    tone(t+.012,368,.138,.040,'sine',1010,.012);foil(t,.122,.018,620,3500,.030);
    tone(t+.071,824,.084,.034,'sine',1110,.005);tone(t+.092,1236,.079,.018,'sine',1164,.006);break;
   case 'menu-close': // Shorter, sinking power-down.
    tone(t,722,.097,.042,'sine',280,.005);
    tone(t+.009,248,.123,.047,'triangle',110,.009);foil(t,.091,.019,2520,510,.014);break;
   case 'menu-select': // Tight, two-stage terminal confirmation.
    tone(t,455,.065,.049,'triangle',621,.004);
    tone(t+.037,946,.073,.034,'sine',1180,.005);
    tone(t+.042,1440,.052,.013,'sine',1210,.005);break;
   case 'tick':tone(t,375,.064,.043,'sine',550);break;
  }
 }
 function cue(event,tier){
  if(!enabled||host.document?.hidden)return;
  try{
   if(!ctx&&!make())return;
   if(ready()){play(event,tier);return;}
   const ticket=++queued;
   ctx.resume()?.then(()=>{if(ticket===queued)play(event,tier);}).catch(()=>{});
  }catch{} // Quiet failure on browsers without Web Audio support.
 }
 host.document?.addEventListener?.('visibilitychange',()=>{if(host.document.hidden)stopVoice();else voiceChanged();});
 speech?.addEventListener?.('voiceschanged',()=>{nativeFailed=false;voiceChanged();});
 return {cue,set,play,primeVoice,announce,stopVoice,setVoice,get hasBells(){return !!nativeVoice();},get voiceEnabled(){return voiceEnabled;},get enabled(){return enabled;}};
}
