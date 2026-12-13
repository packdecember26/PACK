export const REMATCH_SECONDS=5;

// A single one-shot clock scoped to the completed battle. This is deliberately
// not saved: reloads, hidden tabs and exits do not queue a remote/background fight.
export function rematchClock({
 now=()=>performance.now(),later=setTimeout,cancel=clearTimeout,allowed,paint,onReady
}){
 let active=null;
 function stop(){
  if(!active)return false;
  cancel(active.handle);active=null;return true;
 }
 function start(match){
  stop();
  if(!allowed(match))return false;
  const entry={match,start:now(),handle:null};
  active=entry;
  function tick(){
   if(active!==entry)return;
   if(!allowed(match)){stop();return;}
   const elapsed=Math.max(0,now()-entry.start);
   const seconds=Math.min(REMATCH_SECONDS,Math.floor(elapsed/1000));
   paint(seconds);
   if(active!==entry)return;
   if(seconds===REMATCH_SECONDS){stop();onReady(match);return;}
   entry.handle=later(tick,Math.max(1,(seconds+1)*1000-elapsed));
  }
  tick();
  return true;
 }
 return {start,stop,isFor:match=>active?.match===match,seconds:()=>active?Math.min(REMATCH_SECONDS,Math.max(0,Math.floor((now()-active.start)/1000))):0};
}
