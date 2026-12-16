export const REMATCH_SECONDS=1.5;
const quick=Object.freeze({stage:null,action:'quick',label:'Quick Match'});
const ranked=Object.freeze({stage:'ranked',action:'ranked',label:'Ranked Match'});
const unranked=Object.freeze({stage:'unranked',action:'unranked',label:'Unranked Match'});
export function rematchMode(stage){
 return stage===null?quick:stage==='ranked'?ranked:stage==='unranked'?unranked:null;
}


export function autoBattleEnabled(match){
 return Boolean(match&&rematchMode(match.stage)&&match.autoRematchStopped!==true);
}
export function stopAutoBattle(match){
 if(!autoBattleEnabled(match))return false;
 match.autoRematchStopped=true;return true;
}
// A single one-shot clock scoped to the completed battle. This is deliberately
// not saved: reloads, hidden tabs and exits do not queue a remote/background fight.
export function rematchClock({
 now=()=>performance.now(),later=setTimeout,cancel=clearTimeout,durationSeconds=REMATCH_SECONDS,allowed,paint,onReady
}){
 let active=null;
 const elapsed=()=>active?Math.min(active.duration,Math.max(0,now()-active.start)):0;
 function stop(){
  if(!active)return false;
  cancel(active.handle);active=null;return true;
 }
 function start(match){
  stop();
  if(!allowed(match))return false;
  const seconds=typeof durationSeconds==='function'?durationSeconds(match):durationSeconds;
  const duration=Number.isFinite(seconds)&&seconds>0?seconds*1000:REMATCH_SECONDS*1000;
  const entry={match,start:now(),duration,handle:null};
  active=entry;
  function tick(){
   if(active!==entry)return;
   if(!allowed(match)){stop();return;}
   const ms=elapsed();
   paint(ms/1000,duration/1000,match);
   if(active!==entry)return;
   if(ms>=duration){stop();onReady(match);return;}
   entry.handle=later(tick,Math.max(1,Math.min(16,duration-ms,1000-ms%1000)));
  }
  tick();
  return true;
 }
 return {start,stop,isFor:match=>active?.match===match,seconds:()=>Math.floor(elapsed()/1000),elapsedSeconds:()=>elapsed()/1000,totalSeconds:()=>(active?.duration??0)/1000};
}
