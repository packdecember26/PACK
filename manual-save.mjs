export const MANUAL_SAVE_COOLDOWN_MS=60000;
export function manualSaveGate({clock=Date.now,read=()=>0,write=()=>{}}={}){
 let latest=0;
 const remaining=()=>Math.max(0,Math.min(60000,Math.max(latest,Number(read())||0)+MANUAL_SAVE_COOLDOWN_MS-clock()));
 return {
  remaining,
  use(){
   if(remaining())return false;
   latest=clock();write(latest);return true;
  }
 };
}
