import {newSave,normalizeSave,team,itemSlots,catalogFates,createBattle} from './engine.mjs?v=0.1.105';
import {itemById,canEquipItem} from './items.mjs?v=0.1.105';
import {stepSpatial,MAX_FIGHT_MS} from './spatial.mjs?v=0.1.105';
import {normalizeRanked,settleRanked} from './ranked.mjs?v=0.1.10';

import {itemRarity} from './ascension.mjs?v=0.1.95';

const LEGACY_ITEMS=new Set([
 'magic-twin-chalice','yellow-funeral-flowers','barbed-silver-jewelry',
 'kept-promise-ring','templar-crossbow','ritual-shield-scroll',
 'white-war-banner','bloodied-iron-mask','tattered-black-cloak'
]);
const candidates=catalogFates().filter(f=>f.r===0);
export const ONLINE_GODS=Object.freeze(candidates.map(f=>Object.freeze({name:f.name,klass:f.klass})));
const valid=new Set(ONLINE_GODS.map(f=>f.name));
// Never fill an empty slot. Rank still uses its normalized Common roster.
export function rankedGods(names){
 return Array.isArray(names)?names.slice(0,3).filter(n=>valid.has(n)):[];
}
export const exactRankedGods=names=>Array.isArray(names)&&names.length>=1&&names.length<=3&&names.every(n=>valid.has(n));
export function rankedLineup(deployed,preferred){
 const actual=rankedGods(deployed);
 return exactRankedGods(preferred)&&preferred.length===actual.length?preferred.slice():actual;
}
export function matchRng(seed){
 let key=seed>>>0;
 return ()=>((key=(Math.imul(key,1664525)+1013904223)>>>0)/4294967296);
}
export function onlineLoadoutFromSave(raw,version=1){
 const state=normalizeSave(raw);
 const deployed=team(state);
 return {gods:deployed.map(f=>ONLINE_GODS.find(g=>g.klass===f.klass)?.name),
  gear:deployed.map(f=>itemSlots(state,f.id).filter(Boolean).map(copy=>({
   slug:copy.slug,lv:copy.lv,r:version>=2?itemRarity(copy):copy.r??0
  })))};
}
export function onlineGearSnapshot(names,gear,version=1){
 return names.map((name,i)=>{
  const klass=ONLINE_GODS.find(g=>g.name===name)?.klass;
  const seen=new Set();
  const valid=(Array.isArray(gear?.[i])?gear[i]:[]).slice(0,4).flatMap((c,j)=>{
   if(!c||!itemById.has(c.slug)||(version<2&&!LEGACY_ITEMS.has(c.slug))||seen.has(c.slug)||!Number.isInteger(c.lv)||c.lv<1||c.lv>99||!Number.isInteger(c.r)||c.r<0||c.r>7)return [];
   seen.add(c.slug);
   return [{id:-(50+i*4+j),slug:c.slug,lv:c.lv,r:c.r}];
  });
  const book=version>=2&&valid.find(c=>c.slug==='subclassing-textbook'&&c.r>=2&&canEquipItem(c.slug,klass));
  let offClass=book?(book.lv===99?3:1):0;
  return valid.filter(c=>canEquipItem(c.slug,klass)||(offClass>0&&Boolean(offClass--)));
 });
}
export function createOnlineBattle(elo,names,seed,gear=null,version=1){
 const s=newSave();
 if(!exactRankedGods(names))throw Error('Choose one to three eligible Gods');
 const gods=names;
 s.ranked=normalizeRanked({elo});
 s.owned=gods.map((name,index)=>({...candidates.find(f=>f.name===name),id:index+1}));
 s.team=[2,1,3].filter(id=>id<=gods.length);s.formation=[gods.length>=2?2:null,1,gods.length>=3?3:null];
 const gearByFate=Object.fromEntries(onlineGearSnapshot(gods,gear,version).map((copies,i)=>[i+1,copies]));
 return createBattle(s,'ranked',matchRng(seed),undefined,{rankedGearByFate:gearByFate,itemAbilityScaling:version>=3});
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
 const record=normalizeRanked(data),b=createOnlineBattle(record.elo,data.gods,data.seed,data.gear,data.loadoutVersion);
 let status=null;
 for(let ms=0;ms<=MAX_FIGHT_MS+3040&&!status;ms+=ONLINE_TICK)status=stepOnline(b,ONLINE_TICK);
 if(!status)throw Error('Ranked match did not finish');
 const won=status==='win',change=settleRanked(record,b.ranked,won);
 return {won,record:change.record,ranked:change.result};
}
