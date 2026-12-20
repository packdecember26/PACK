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
export function vowrailCity(state){
 let v=seedOf(state.seed)^0xb7910bd9;
 const next=()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296;};
 const index=Math.floor(next()*grid.length);
 return grid.map(([x,y],i)=>({x:x+(next()-.5)*.056,y:y+(next()-.5)*.052,target:i===index}));
}
const aligned=(p,x,y)=>((p.x-x)/.033)**2+((p.y-y)/.044)**2<=1;
export function fireVowrailAssignment(state,x,y){
 if(state.hit||!Number.isFinite(x)||!Number.isFinite(y))return {kind:'ignored',state};
 const p=vowrailCity(state).find(p=>p.target);
 const hit=aligned(p,x,y);
 return {kind:hit?'hit':'miss',state:{...state,hit,misses:hit?state.misses:Math.min(Number.MAX_SAFE_INTEGER,state.misses+1)}};
}
const esc=value=>String(value??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const portrait=src=>src?'<img src="'+esc(src)+'" alt="" decoding="async" draggable="false">':'<i class="vowrail-silhouette"></i>';
const targetHint=(p,x,y)=>{const h=p.x-x,v=p.y-y;return aligned(p,x,y)?'Target aligned':[(Math.abs(h)>.009?(h>0?'right':'left'):''),(Math.abs(v)>.009?(v>0?'down':'up'):'')].filter(Boolean).join(' and ');};
export function mountVowrailAssignment(host,{state,onChange=()=>{},onClaim=()=>false,portraits=[],targetPortrait='',rewardText='Units and items'}={}){
 let current=restoreVowrailAssignment(state),x=.50,y=.48,drag=null,busy=false,closed=false,claimed=false;
 const scopeId='vowrail-hint-'+current.seed;
 const people=vowrailCity(current),target=people.find(p=>p.target),decoys=portraits.filter(src=>src&&src!==targetPortrait);
 const abort=new AbortController(),opts={signal:abort.signal};
 host.innerHTML='<section class="vowrail"><header><p>VOWRAIL · BOUNTY DESK</p><h2 id="vowrail-title">Night city assignment</h2></header>'+
  '<div class="vowrail-dossier">'+portrait(targetPortrait)+'<div><strong>Find this target</strong><small>Match the portrait, then center your scope.</small></div></div>'+
  '<div class="vowrail-city" tabindex="0" role="group" aria-label="Night city aiming area" aria-describedby="'+scopeId+'">'+
  people.map((p,i)=>'<span class="vowrail-person tone-'+i+(p.target?' is-target':'')+'" style="--x:'+p.x*100+'%;--y:'+p.y*100+'%" aria-hidden="true">'+portrait(p.target?targetPortrait:decoys[(people.slice(0,i).filter(q=>!q.target).length)%decoys.length])+'</span>').join('')+
  '<span class="vowrail-scope" aria-hidden="true"></span></div>'+
  '<small id="'+scopeId+'" class="vowrail-controls-hint">Tap or drag to aim. Keyboard: arrow keys to aim, Enter to fire.</small>'+
  '<p class="vowrail-status" role="status" aria-live="polite"></p>'+
  '<footer><button type="button" class="vowrail-fire">Fire</button><button type="button" class="vowrail-claim" hidden>Claim bounty</button><small>'+esc(rewardText)+'</small></footer></section>';
 const root=host.querySelector('.vowrail'),field=root.querySelector('.vowrail-city'),scope=root.querySelector('.vowrail-scope'),status=root.querySelector('.vowrail-status');
 const fireButton=root.querySelector('.vowrail-fire'),claimButton=root.querySelector('.vowrail-claim');
 const say=t=>{status.textContent=t;};
 const paint=()=>{
  scope.style.setProperty('--aim-x',x*100+'%');scope.style.setProperty('--aim-y',y*100+'%');
  root.classList.toggle('is-hit',current.hit);root.classList.toggle('is-claimed',claimed);
  fireButton.hidden=current.hit;claimButton.hidden=!current.hit||claimed;
 };
 const point=event=>{const r=field.getBoundingClientRect();if(!r.width||!r.height)return;x=limit((event.clientX-r.left)/r.width);y=limit((event.clientY-r.top)/r.height);paint();};
 const end=event=>{if(event.pointerId===drag)drag=null;};
 field.addEventListener('pointerdown',event=>{if(current.hit||drag!==null||(!event.isPrimary&&event.isPrimary!==undefined)||event.button>0)return;drag=event.pointerId;field.setPointerCapture?.(drag);point(event);},opts);
 field.addEventListener('pointermove',event=>{if(event.pointerId===drag&&!current.hit)point(event);},opts);
 field.addEventListener('pointerup',end,opts);field.addEventListener('pointercancel',end,opts);field.addEventListener('lostpointercapture',end,opts);
 function fire(){
  const result=fireVowrailAssignment(current,x,y);
  if(result.kind==='ignored')return;
  current=result.state;onChange({...current});paint();
  if(current.hit){say('Target hit. Bounty ready to claim.');claimButton.focus({preventScroll:true});}
  else{say('Miss. Line up the target and try again.');field.focus({preventScroll:true});}
 }
 field.addEventListener('focus',()=>{if(!current.hit&&!status.textContent)say('Target: '+targetHint(target,x,y)+'.');},opts);
 field.addEventListener('keydown',event=>{
  if(current.hit)return;
  if(event.key==='Enter'||event.code==='Space'){event.preventDefault();fire();return;}
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
  if(!Array.isArray(dir))return;
  event.preventDefault();const step=event.shiftKey ? .012 : .027;
  x=limit(x+dir[0]*step);y=limit(y+dir[1]*step);paint();say('Target: '+targetHint(target,x,y)+'.');
 },opts);
 fireButton.addEventListener('click',fire,opts);
 claimButton.addEventListener('click',async()=>{
  if(busy||claimed||!current.hit)return;
  busy=true;claimButton.disabled=true;
  try{
   if(await onClaim({...current})!==true){if(!closed)say('Could not claim. Try again.');return;}
   if(closed)return;
   claimed=true;paint();say('Bounty claimed.');
  }catch{if(!closed)say('Could not claim. Try again.');}
  finally{busy=false;if(!closed)claimButton.disabled=false;}
 },opts);
 if(current.hit){x=target.x;y=target.y;say('Target hit. Bounty ready to claim.');}
 paint();
 return ()=>{closed=true;abort.abort();};
}
