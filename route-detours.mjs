import {GALAXIES,galaxyUnlocked,voyageOf,seedOf} from './charter.mjs?v=0.0.34';
const STAGES=new Set(['fork','docked','mapped','bypassed','rejoined']);
const names=['Ghost Lantern','Mirror Anchorage','Quiet Meridian','Wishing Relay','Nacre Moon','Pale Signal'];
export const VOYAGE_MS=940;
export function routeLeg(s,id){
 const v=voyageOf(s,id);
 return id==='origin'?s.cleared+(s.cleared===GALAXIES.origin.prelude?v.legs:0):v?.legs??0;
}
export function detourState(raw){
 const r={};
 for(const id of Object.keys(GALAXIES)){
  const x=raw?.[id];
  if(Number.isSafeInteger(x?.leg)&&x.leg>=0&&STAGES.has(x.stage))r[id]={leg:x.leg,stage:x.stage};
 }
 return r;
}
export function currentDetour(s,id=s.galaxy){
 const leg=routeLeg(s,id),x=s.detours?.[id];
 if(x?.leg!==leg)return null;
 const h=seedOf(leg+Math.imul(voyageOf(s,id).seed,37)+17267);
 return {...x,name:names[h%names.length],units:65+(h%6)*10,xp:20};
}
export function detectDetour(s,id){
 if(!galaxyUnlocked(s,id)||currentDetour(s,id))return false;
 const leg=routeLeg(s,id),v=voyageOf(s,id),outer=id!=='origin'||s.cleared===GALAXIES.origin.prelude;
 if(outer?v.arrived:s.innerSeen===s.cleared)return false;
 // An early signal introduces the mechanic, then the route seed gives a stable 30% discovery chance.
 const first=(id==='origin'?leg===1:leg===0);
 if(!first&&seedOf(leg+Math.imul(v.seed,149)+18593)%10>=3)return false;
 (s.detours??={})[id]={leg,stage:'fork'};return true;
}
export function visitDetour(s,id,leg){
 if(!galaxyUnlocked(s,id)||currentDetour(s,id)?.stage!=='fork'||routeLeg(s,id)!==leg)return false;
 s.detours[id].stage='docked';return true;
}
export function surveyDetour(s,id){
 const x=currentDetour(s,id);
 if(!galaxyUnlocked(s,id)||x?.stage!=='docked')return null;
 s.detours[id].stage='mapped';return {units:x.units,xp:x.xp};
}
export function closeDetour(s,id,leg,kind){
 const x=currentDetour(s,id),expected=kind==='rejoin'?'mapped':'fork';
 if(x?.leg!==leg||x.stage!==expected)return false;
 s.detours[id].stage=kind==='rejoin'?'rejoined':'bypassed';return true;
}
