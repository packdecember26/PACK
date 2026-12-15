import {newSave,catalogFates,createBattle} from './engine.mjs?v=0.1.50';
import {stepSpatial,MAX_FIGHT_MS} from './spatial.mjs?v=0.1.49';
import {normalizeRanked,settleRanked} from './ranked.mjs?v=0.1.10';

const candidates=catalogFates().filter(f=>f.r===0);
export const ONLINE_GODS=Object.freeze(candidates.map(f=>Object.freeze({name:f.name,klass:f.klass})));
const valid=new Set(ONLINE_GODS.map(f=>f.name));
const fallback=['Greyblade','Chapel','Ivory'];
export function rankedGods(names){
 const parts=Array.isArray(names)?names.slice(0,3).filter(n=>valid.has(n)):[];
 for(const name of fallback)if(parts.length<3&&!parts.includes(name))parts.push(name);
 return parts;
}
export const exactRankedGods=names=>Array.isArray(names)&&names.length===3&&names.every(n=>valid.has(n));
export function matchRng(seed){
 let key=seed>>>0;
 return ()=>((key=(Math.imul(key,1664525)+1013904223)>>>0)/4294967296);
}
export function createOnlineBattle(elo,names,seed){
 const s=newSave();
 const gods=rankedGods(names);
 s.ranked=normalizeRanked({elo});
 s.owned=gods.map((name,index)=>({...candidates.find(f=>f.name===name),id:index+1}));
 s.team=[2,1,3];s.formation=s.team.slice();
 return createBattle(s,'ranked',matchRng(seed));
}
export const ONLINE_TICK=40;
export function stepOnline(b,ms){
 b.onlineDebt=(b.onlineDebt??0)+ms;
 b.actions=[];
 const history=[];
 while(b.onlineDebt>=ONLINE_TICK){
  b.onlineDebt-=ONLINE_TICK;
  const status=stepSpatial(b,ONLINE_TICK);
  history.push(...b.actions);
  if(status){b.actions=history;return status;}
 }
 b.actions=history;return null;
}
export function scoreOnlineBattle(data){
 const record=normalizeRanked(data),b=createOnlineBattle(record.elo,data.gods,data.seed);
 let status=null;
 for(let ms=0;ms<=MAX_FIGHT_MS&&!status;ms+=ONLINE_TICK)status=stepOnline(b,ONLINE_TICK);
 if(!status)throw Error('Ranked match did not finish');
 const won=status==='win',change=settleRanked(record,b.ranked,won);
 return {won,record:change.record,ranked:change.result};
}
