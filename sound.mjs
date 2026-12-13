// All sounds are synthesized locally. No downloads, music loops, or autoplay.
const scale=[329.63,392,440,493.88,587.33];
const levelKey='pack-sfx-enabled';
export function createSound(host=globalThis){
 let ctx,bus,noise,enabled=true,queued=0,nextCombat=0;
 try{enabled=host.localStorage.getItem(levelKey)!=='0';}catch{}
 function set(value){
  enabled=!!value;
  try{host.localStorage.setItem(levelKey,enabled?'1':'0');}catch{}
  if(bus)bus.gain.setTargetAtTime(enabled ? .62 : 0,ctx.currentTime,.013);
 }
 function make(){
  const Audio=host.AudioContext||host.webkitAudioContext;
  if(!Audio)return false;
  ctx=new Audio();
  bus=ctx.createGain();bus.gain.value=.62;
  const stop=ctx.createDynamicsCompressor();
  stop.threshold.value=-16;stop.knee.value=10;stop.ratio.value=5;stop.attack.value=.003;stop.release.value=.14;
  bus.connect(stop);stop.connect(ctx.destination);
  noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.55),ctx.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  return true;
 }
 function ready(){return ctx?.state==='running'&&enabled&&!host.document?.hidden;}
 function envelope(t,d,v,attack=.009){
  const g=ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+attack);
  g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(bus);return g;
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
 function play(event,tier=0){
  if(!ready())return;
  const t=ctx.currentTime+.006;
  if(['hit','heal','guard','ability','knockout'].includes(event)){
   // At faster arena speeds, mix one readable cue instead of machine-gun audio.
   if(t<nextCombat)return;nextCombat=t+.115;
  }
  switch(event){
   case 'seal':
    tone(t,138,.38,.096,'triangle',231,.073);foil(t,.32,.14,420,3800,.13);
    bells(t+.05,[165,247,330],.074,.038,.14);break;
   case 'rip':
    foil(t,.22,.35,4300,430);foil(t+.031,.11,.22,6900,1050);
    tone(t+.024,145,.21,.16,'sine',53);bells(t+.063,[659,988],.028,.043,.19);break;
   case 'card-fly':
    foil(t,.20,.16,1700,6100,.024);tone(t+.009,238,.18,.051,'sine',435,.025);break;
   case 'card-land':
    foil(t,.11,.18,2450,780);tone(t+.004,152,.11,.088,'triangle',71);
    tone(t+.018,523,.09,.037,'sine',390);break;
   case 'card-flip':
    foil(t,.15,.18,960,4850,.022);tone(t+.045,471,.13,.061,'triangle',724);break;
   case 'reveal': {
    const base=scale[tier]??scale[0];
    tone(t,125+tier*14,.15,.09+tier*.018,'sine',63);
    foil(t,.13,.07+tier*.018,3100+tier*520,940);
    bells(t+.025,[base,base*1.5,...(tier>=1?[base*2]:[]),...(tier>=3?[base*2.52]:[])],tier>=3?.049:.039,.095+tier*.013,tier>=3?.46:.26);
    if(tier>=2)tone(t+.04,base/2,.47,.08,'triangle',base/2,.11);
    if(tier===4)bells(t+.20,[base*3,base*4],.078,.049,.48);
    break;
   }
   case 'claim':bells(t,[392,523.25,659.25],.042,.074);break;
   case 'upgrade':bells(t,[329.63,440,659.25,880],.057,.083);break;
   case 'merge':foil(t,.24,.14,560,4400,.08);bells(t+.07,[220,329.63,440,659.25],.045,.09,.37);break;
   case 'deploy':bells(t,[293.66,440],.049,.059,.17);break;
   case 'remove':bells(t,[440,293.66],.04,.052,.14);break;
   case 'jump':foil(t,.49,.14,410,4400,.18);tone(t,65,.63,.109,'triangle',190,.14);bells(t+.18,[196,246.94,392],.13,.042,.27);break;
   case 'arrival':bells(t,[293.66,440,587.33],.075,.058,.34);break;
   case 'start':tone(t,98,.42,.135,'triangle',147,.075);bells(t+.045,[196,293.66,392],.067,.046);break;
   case 'win':bells(t,[261.63,392,523.25,659.25,783.99],.075,.088,.4);break;
   case 'loss':bells(t,[293.66,246.94,196],.12,.069,.35);break;
   case 'hit':foil(t,.085,.125,2480,290);tone(t,134,.105,.068,'triangle',62);break;
   case 'heal':bells(t,[523.25,783.99],.032,.042,.18);break;
   case 'guard':foil(t,.13,.104,2800,520);tone(t,262,.11,.055,'triangle',188);break;
   case 'ability':bells(t,[293.66,440,587.33],.032,.052,.2);break;
   case 'knockout':tone(t,156,.25,.086,'triangle',55);break;
   case 'menu':tone(t,556,.073,.052,'triangle',369);break;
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
 return {cue,set,play,get enabled(){return enabled;}};
}
