// Travel animation is cosmetic: it and the wall clock can race to arrive,
// but only the current departure is allowed to commit a stop.
export function arrivalClock(onArrival,{after=setTimeout,cancel=clearTimeout}={}){
 let pending=null;
 const clear=()=>{
  if(!pending)return;
  cancel(pending.timer);pending=null;
 };
 function finish(token){
  if(!pending||token!==pending.token)return false;
  clear();onArrival(token);return true;
 }
 function start(token,ms){
  clear();
  const job={token,timer:null};pending=job;
  job.timer=after(()=>finish(token),Math.max(0,ms));
 }
 return {start,finish,clear};
}
