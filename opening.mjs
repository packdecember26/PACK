// Timings are presentation only: the caller grants and saves all cards before any cue.
export const PACK_RIP_MS=360;
export const PACK_REVEAL_MS=590;
export function openingSteps(pulls){
 return [{at:PACK_RIP_MS,sound:'rip',shown:0},...pulls.map((f,i)=>({
  at:PACK_REVEAL_MS+i*305,sound:'reveal',shown:i+1,tier:f.r
 }))];
}
