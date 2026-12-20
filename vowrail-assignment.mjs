const grid=[[.18,.28],[.42,.25],[.68,.27],[.83,.39],[.26,.53],[.52,.48],[.74,.59],[.35,.75],[.63,.78]];
const seedOf=n=>Number(n)>>>0;
const limit=n=>Math.max(0,Math.min(1,n));
export const VOWRAIL_ASSIGNMENT_CHANCE=.1;
export function createVowrailAssignment(seed){return {seed:seedOf(seed),misses:0,hit:false};}
export function restoreVowrailAssignment(record,seed){
 const state=createVowrailAssignment(seed??record?.seed);
 if(!record||seedOf(record.seed)!==state.seed)return state;
 state.misses=Number.isSafeInteger(record.misses)?Math.max(0,record.misses):0;
 state.hit=record.hit===true;return state;
}
export function vowrailCity(state,elapsed=0,{reduced=false}={}){
 let v=seedOf(state.seed)^0xb7910bd9;
 const next=()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296;};
 const index=Math.floor(next()*grid.length);
 const seconds=reduced||!Number.isFinite(elapsed)?0:Math.max(0,elapsed);
 return grid.map(([x,y],i)=>{
  const phase=(seedOf(state.seed)%73)*.34+i*2.43;
  const stroll=2*Math.PI*seconds/(24000+i*1900);
  // Under two screen pixels per second on a typical phone; each figure follows a different loop.
  const dx=.019*(Math.sin(phase+stroll)-Math.sin(phase));
  const dy=.008*(Math.sin(phase*.61+stroll)-Math.sin(phase*.61));
  return {x:x+(next()-.5)*.056+dx,y:y+(next()-.5)*.052+dy,target:i===index};
 });
}
const aligned=(p,x,y)=>((p.x-x)/.033)**2+((p.y-y)/.044)**2<=1;
export function fireVowrailAssignment(state,x,y,{elapsed=0,reduced=false}={}){
 if(state.hit||!Number.isFinite(x)||!Number.isFinite(y))return {kind:'ignored',state};
 const p=vowrailCity(state,elapsed,{reduced}).find(p=>p.target);
 const hit=aligned(p,x,y);
 return {kind:hit?'hit':'miss',state:{...state,hit,misses:hit?state.misses:Math.min(Number.MAX_SAFE_INTEGER,state.misses+1)}};
}
const esc=value=>String(value??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const portrait=src=>src?'<img src="'+esc(src)+'" alt="" decoding="async" draggable="false">':'<i class="vowrail-silhouette"></i>';
const targetHint=(p,x,y)=>{const h=p.x-x,v=p.y-y;return aligned(p,x,y)?'Target aligned':[(Math.abs(h)>.009?(h>0?'right':'left'):''),(Math.abs(v)>.009?(v>0?'down':'up'):'')].filter(Boolean).join(' and ');};
const STEER={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
export function vowrailScopeSample(x,y,elapsed,{reduced=false,seed=0}={}){
 const time=Math.max(0,Number.isFinite(elapsed)?elapsed:0);
 const period=reduced?1420:2300;
 const phase=(time+(seedOf(seed)%13)*77)%period;
 if(reduced)return {x:limit(x),y:limit(y),ready:phase>=350&&phase<=1080};
 const t=phase*Math.PI*2/period;
 return {x:limit(x+.048*Math.sin(t)),y:limit(y+.030*Math.sin(t*2-.48)),ready:true};
}
const CUES={
 aim:[[0,220,420,'triangle',.026,.055]],
 fire:[[0,290,82,'triangle',.14,.13],[.014,720,240,'sawtooth',.045,.075]],
 miss:[[.08,196,111,'triangle',.087,.14],[.145,110,68,'sine',.062,.13]],
 hit:[[.045,392,490,'triangle',.12,.22],[.10,523,530,'sine',.09,.20],[.145,659,660,'triangle',.072,.24],[.18,1046,900,'sine',.06,.18]],
 claim:[[0,262,271,'triangle',.096,.30],[.065,392,405,'triangle',.087,.30],[.13,523,529,'sine',.087,.30],[.21,659,664,'triangle',.082,.28],[.275,1046,1050,'sine',.065,.23]]
};
function vowrailAudio(enabled,external){
 let ctx=null,cancelled=false,lastAim=-Infinity;
 const voices=new Set();
 const quiet=()=>{for(const oscillator of voices){try{oscillator.stop();}catch{}}voices.clear();};
 return {quiet,prime(){
  if(cancelled||document.hidden||!enabled()||external)return;
  try{
   const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;
   ctx??=new Audio();if(ctx.state==='suspended'||ctx.state==='interrupted')void ctx.resume().catch(()=>{});
  }catch{}
 },cue(kind){
  if(cancelled||document.hidden||!enabled()||!CUES[kind])return;
  if(kind==='aim'){const time=performance.now();if(time-lastAim<105)return;lastAim=time;}
  if(typeof external==='function'){try{external(kind);}catch{}return;}
  try{
   const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;
   ctx??=new Audio();const audio=ctx;
   const draw=()=>{
    if(cancelled||document.hidden||!enabled()||audio.state==='closed')return;
    for(const [delay,start,end,wave,level,duration] of CUES[kind]){
     const note=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+delay;
     voices.add(note);note.type=wave;note.frequency.setValueAtTime(start,at);note.frequency.exponentialRampToValueAtTime(end,at+duration);
     gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(level,at+.012);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
     note.connect(gain);gain.connect(audio.destination);note.onended=()=>{voices.delete(note);note.disconnect();gain.disconnect();};note.start(at);note.stop(at+duration+.01);
    }
   };
   if(audio.state==='suspended'||audio.state==='interrupted')void audio.resume().then(draw,()=>{});else draw();
  }catch{}
 },dispose(){cancelled=true;quiet();if(ctx&&ctx.state!=='closed')try{void ctx.close().catch(()=>{});}catch{}ctx=null;}};
}
export function mountVowrailAssignment(host,{state,onChange=()=>{},onClaim=()=>false,onDone=()=>{},soundEnabled=()=>false,playCue,portraits=[],targetPortrait='',rewardText='Units and items'}={}){
 let current=restoreVowrailAssignment(state),x=.50,y=.48,drag=null,busy=false,closed=false,claimed=false,held=null,timer=0,raf=0,celebrateTimer=0,shownReady=null,done=false;
 const scopeId='vowrail-hint-'+current.seed;
 const people=vowrailCity(current),decoys=portraits.filter(src=>src&&src!==targetPortrait);
 let target=people.find(p=>p.target);
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false,started=performance.now();
 const audio=vowrailAudio(()=>!closed&&host.isConnected&&(typeof soundEnabled==='function'?soundEnabled():soundEnabled),playCue);
 const abort=new AbortController(),opts={signal:abort.signal};
 const arrows=Object.keys(STEER).map((key,i)=>'<button type="button" data-steer="'+key+'" aria-label="Aim '+key.slice(5).toLowerCase()+'">'+['←','→','↑','↓'][i]+'</button>').join('');
 host.innerHTML='<section class="vowrail"><header><p>VOWRAIL · BOUNTY DESK</p><h2 id="vowrail-title">Night city assignment</h2></header>'+
  '<div class="vowrail-dossier">'+portrait(targetPortrait)+'<div><strong>Find this target</strong><small>Match the portrait and time the shot as the crosshair passes over it.</small></div></div>'+
  '<div class="vowrail-city" tabindex="0" role="group" aria-label="Night city aiming area" aria-describedby="'+scopeId+'">'+
  people.map((p,i)=>'<span class="vowrail-person tone-'+i+(p.target?' is-target':'')+'" style="--x:'+p.x*100+'%;--y:'+p.y*100+'%" aria-hidden="true">'+portrait(p.target?targetPortrait:decoys[(people.slice(0,i).filter(q=>!q.target).length)%decoys.length])+'</span>').join('')+
  '<span class="vowrail-scope" aria-hidden="true"></span><strong class="vowrail-stamp" hidden aria-hidden="true">BOUNTY PAID</strong></div>'+
  '<small id="'+scopeId+'" class="vowrail-controls-hint">Aim with the arrows or drag. Keyboard: arrows, then Enter.'+(reduced?' Fire when the timing window says Ready.':'')+'</small>'+
  '<p class="vowrail-status" role="status" aria-live="polite"></p>'+
  '<footer><div class="vowrail-aim-controls"><div class="vowrail-dpad" role="group" aria-label="Scope direction">'+arrows+'</div><button type="button" class="vowrail-fire">Fire</button></div>'+
  '<small class="vowrail-ready"'+(reduced?'':' hidden')+'></small><button type="button" class="vowrail-claim" hidden>Claim bounty</button><button type="button" class="vowrail-continue" hidden>See rewards</button><small>'+esc(rewardText)+'</small></footer></section>';
 const root=host.querySelector('.vowrail'),field=root.querySelector('.vowrail-city'),scope=root.querySelector('.vowrail-scope'),status=root.querySelector('.vowrail-status');
 const fireButton=root.querySelector('.vowrail-fire'),claimButton=root.querySelector('.vowrail-claim'),doneButton=root.querySelector('.vowrail-continue');
 const controls=root.querySelector('.vowrail-aim-controls'),ready=root.querySelector('.vowrail-ready'),stamp=root.querySelector('.vowrail-stamp');
 const sprites=[...field.querySelectorAll('.vowrail-person')];
 const say=t=>{status.textContent=t;};
 const sample=(time=performance.now())=>current.hit?{x,y,ready:true}:vowrailScopeSample(x,y,time-started,{reduced,seed:current.seed});
 function paintAim(time=performance.now()){
  if(!current.hit&&!reduced){
   const positions=vowrailCity(current,time-started);
   positions.forEach((person,i)=>{
    const sprite=sprites[i];
    sprite.style.setProperty('--x',(person.x*100).toFixed(3)+'%');
    sprite.style.setProperty('--y',(person.y*100).toFixed(3)+'%');
    if(person.target)target=person;
   });
  }
  const p=sample(time);scope.style.setProperty('--aim-x',p.x*100+'%');scope.style.setProperty('--aim-y',p.y*100+'%');
  if(reduced&&p.ready!==shownReady){shownReady=p.ready;ready.textContent=p.ready?'Timing: Ready':'Timing: Wait';ready.classList.toggle('is-ready',p.ready);}
 }
 function paint(){
  paintAim();root.classList.toggle('is-hit',current.hit);root.classList.toggle('is-claimed',claimed);
  controls.hidden=current.hit;ready.hidden=!reduced||current.hit;claimButton.hidden=!current.hit||claimed;stamp.hidden=!claimed;doneButton.hidden=!claimed;
 }
 function loop(time){raf=0;if(closed||current.hit||document.hidden||!root.isConnected)return;paintAim(time);raf=requestAnimationFrame(loop);}
 const stopHold=()=>{held=null;clearTimeout(timer);timer=0;};
 const point=event=>{const r=field.getBoundingClientRect();if(!r.width||!r.height)return;x=limit((event.clientX-r.left)/r.width);y=limit((event.clientY-r.top)/r.height);paintAim();};
 const end=event=>{if(event.pointerId===drag)drag=null;};
 const nudge=(key,fine=false)=>{
  const d=STEER[key];if(current.hit||!d)return;
  const step=fine ? .013 : .026;x=limit(x+d[0]*step);y=limit(y+d[1]*step);paintAim();audio.cue('aim');
  const hint=targetHint(target,x,y);say(hint==='Target aligned'?'Centered: time your shot.':'Target: '+hint+'.');
 };
 field.addEventListener('pointerdown',event=>{if(current.hit||drag!==null||event.isPrimary===false||event.button>0)return;drag=event.pointerId;field.setPointerCapture?.(drag);point(event);audio.cue('aim');},opts);
 field.addEventListener('pointermove',event=>{if(event.pointerId===drag&&!current.hit)point(event);},opts);
 for(const name of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(name,end,opts);
 for(const button of controls.querySelectorAll('[data-steer]')){
  const key=button.dataset.steer;
  button.addEventListener('pointerdown',event=>{
   if(current.hit||held!==null||event.isPrimary===false||event.button>0)return;
   held=event.pointerId;button.setPointerCapture?.(held);nudge(key);
   const repeat=()=>{if(held===null||closed||!root.isConnected||document.hidden||current.hit){stopHold();return;}nudge(key,true);timer=setTimeout(repeat,78);};
   timer=setTimeout(repeat,210);
  },opts);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,event=>{if(event.pointerId===held)stopHold();},opts);
  button.addEventListener('click',event=>{if(event.detail===0)nudge(key);},opts);
 }
 function fire(){
  if(closed||current.hit)return;
  const time=performance.now(),p=sample(time);paintAim(time);audio.cue('fire');
  if(!p.ready){audio.cue('miss');say('Wait for the green Ready window.');return;}
  const result=fireVowrailAssignment(current,p.x,p.y,{elapsed:time-started,reduced});if(result.kind==='ignored')return;
  current=result.state;
  if(current.hit){x=p.x;y=p.y;stopHold();if(raf)cancelAnimationFrame(raf);raf=0;}
  paint();audio.cue(result.kind);onChange({...current});
  if(current.hit){root.classList.add('vowrail-impact');say('Target hit. Bounty ready to claim.');claimButton.focus({preventScroll:true});}
  else{say('Miss. Follow the sway and time your shot.');field.focus({preventScroll:true});}
 }
 field.addEventListener('focus',()=>{if(!current.hit&&!status.textContent)say('Target: '+targetHint(target,x,y)+'.');},opts);
 root.addEventListener('keydown',event=>{
  if(current.hit)return;
  if((event.key==='Enter'||event.code==='Space')&&event.target===field){event.preventDefault();if(!event.repeat)fire();return;}
  if(Object.hasOwn(STEER,event.key)){event.preventDefault();nudge(event.key,event.shiftKey||event.repeat);}
 },opts);
 fireButton.addEventListener('click',fire,opts);
 claimButton.addEventListener('click',async()=>{
  if(busy||claimed||!current.hit||closed)return;
  busy=true;claimButton.disabled=true;audio.prime();
  try{
   if(await onClaim({...current})!==true){if(!closed)say('Could not claim. Try again.');return;}
   if(closed)return;
   claimed=true;doneButton.disabled=true;paint();audio.cue('claim');say('Bounty claimed.');
   celebrateTimer=setTimeout(()=>{if(!closed){doneButton.disabled=false;doneButton.focus({preventScroll:true});}},reduced?150:540);
  }catch{if(!closed)say('Could not claim. Try again.');}
  finally{busy=false;if(!closed)claimButton.disabled=false;}
 },opts);
 doneButton.addEventListener('click',()=>{if(!closed&&claimed&&!doneButton.disabled&&!done){done=true;onDone();}},opts);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.quiet();stopHold();drag=null;if(raf)cancelAnimationFrame(raf);raf=0;}else if(!raf&&!closed&&!current.hit)raf=requestAnimationFrame(loop);},opts);
 if(current.hit){x=target.x;y=target.y;say('Target hit. Bounty ready to claim.');}else raf=requestAnimationFrame(loop);
 paint();
 return ()=>{closed=true;abort.abort();stopHold();clearTimeout(celebrateTimer);if(raf)cancelAnimationFrame(raf);audio.dispose();};
}
