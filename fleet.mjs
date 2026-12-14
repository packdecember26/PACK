import {GALAXIES} from './charter.mjs?v=0.0.34';
export const CHARTER_PACK_COST=400;
export const SHIPS=Object.freeze([['vesper','Vesper Skiff'],['wake','Silver Wake'],['reliquary','Reliquary Frigate']]);
export const CREW=Object.freeze([
 ['vela','Vela','Pilot'],['maeve','Maeve','Pilot'],
 ['lumen','Lumen','Medic'],['sable','Sable','Engineer'],['astra','Astra','Warfighter']
]);
export const ROLES=Object.freeze(['Pilot','Medic','Engineer','Warfighter']);
const hullByKey=new Map(SHIPS.map(([key,name])=>[key,{name,role:'Starship',icon:'◇',kind:'ship'}]));
const crewByKey=new Map(CREW.map(([key,name,role])=>[key,{name,role,icon:{Pilot:'✧',Medic:'✚',Engineer:'⚙',Warfighter:'✦'}[role],kind:'crew'}]));
export const fleetItem=(key,id)=>{const item=hullByKey.get(key)??crewByKey.get(key);return item?{...item,key,id}:null;};
export const newFleet=()=>({seq:0,opened:0,items:[],ships:[],activeHull:null,orders:{},shipExplored:{},passiveExplored:{}});
export function normalizeFleet(raw){
 const f=newFleet(),seen=new Set();
 for(const x of Array.isArray(raw?.items)?raw.items:[]){
  if(!Number.isSafeInteger(x?.id)||x.id<1||seen.has(x.id))continue;
  const item=fleetItem(x.key,x.id);if(!item)continue;seen.add(item.id);f.items.push({id:item.id,key:item.key});f.seq=Math.max(f.seq,item.id);
 }
 if(Number.isSafeInteger(raw?.seq)&&raw.seq>=f.seq)f.seq=raw.seq;
 if(Number.isSafeInteger(raw?.opened)&&raw.opened>=0)f.opened=raw.opened;
 const items=new Map(f.items.map(({key,id})=>[id,fleetItem(key,id)]));
 const used=new Set();
 for(const x of Array.isArray(raw?.ships)?raw.ships:[]){
  if(!x||items.get(x.hull)?.kind!=='ship'||used.has(x.hull)||!Array.isArray(x.crew)||x.crew.length>ROLES.length)continue;
  const members=x.crew.map(id=>items.get(id));
  if(members.some(c=>c?.kind!=='crew'||used.has(c.id))||members.filter(c=>c.role==='Pilot').length!==1||new Set(members.map(c=>c.role)).size!==members.length)continue;
  used.add(x.hull);for(const id of x.crew)used.add(id);
  f.ships.push({hull:x.hull,crew:[...x.crew]});
 }
 const hulls=new Set(f.ships.map(ship=>ship.hull));
 if(hulls.has(raw?.activeHull))f.activeHull=raw.activeHull;
 for(const hull of hulls){
  const order=raw?.orders?.[hull];
  if(hull!==f.activeHull&&Object.hasOwn(GALAXIES,order?.galaxy)&&Number.isSafeInteger(order?.at)&&order.at>=0)
   f.orders[hull]={galaxy:order.galaxy,at:order.at};
  const history=readCounts(raw?.shipExplored?.[hull]);
  if(Object.keys(history).length)f.shipExplored[hull]=history;
 }
 f.passiveExplored=readCounts(raw?.passiveExplored);
 return f;
}
export function fleetView(f){
 const items=new Map(f.items.map(({key,id})=>[id,fleetItem(key,id)])),used=new Set(f.ships.flatMap(ship=>[ship.hull,...ship.crew]));
 return {available:[...items.values()].filter(item=>!used.has(item.id)),
  ships:f.ships.map(ship=>({hull:items.get(ship.hull),crew:ship.crew.map(id=>items.get(id))}))};
}
export function openCharterPack(s,rng=Math.random){
 const f=s.fleet;if(!f||s.units<CHARTER_PACK_COST||f.seq>Number.MAX_SAFE_INTEGER-2)return null;
 const pick=pool=>pool[Math.floor(rng()*pool.length)][0];
 const hull=pick(SHIPS),crew=pick(f.opened===0?CREW.filter(c=>c[2]==='Pilot'):CREW);
 const items=[fleetItem(hull,f.seq+1),fleetItem(crew,f.seq+2)];
 s.units-=CHARTER_PACK_COST;f.seq+=2;f.opened++;
 f.items.push(...items.map(({id,key})=>({id,key})));
 return items;
}
export function commissionShip(f,hull,ids){
 if(!Array.isArray(ids)||ids.length<1||ids.length>ROLES.length)return false;
 const available=new Map(fleetView(f).available.map(x=>[x.id,x]));
 if(available.get(hull)?.kind!=='ship')return false;
 const crew=ids.map(id=>available.get(id));
 if(crew.some(c=>c?.kind!=='crew')||crew.filter(c=>c.role==='Pilot').length!==1||new Set(crew.map(c=>c.role)).size!==crew.length)return false;
 f.ships.push({hull,crew:[...ids]});return true;
}

export const PASSIVE_EXPEDITION_MS=120_000;
export const PASSIVE_MAX_CYCLES=120; // Four hours of unattended catch-up per ship.
export const PASSIVE_REWARD=Object.freeze({units:15,xp:3});
const safeAdd=(n,count)=>Math.min(Number.MAX_SAFE_INTEGER,(n??0)+count);
function readCounts(raw){
 return Object.fromEntries(Object.keys(GALAXIES).filter(id=>Number.isSafeInteger(raw?.[id])&&raw[id]>0).map(id=>[id,raw[id]]));
}
const validTime=t=>Number.isSafeInteger(t)&&t>=0;
export function activeStarship(f){
 return f?.activeHull==null?null:fleetView(f).ships.find(ship=>ship.hull?.id===f.activeHull)??null;
}
export function equipStarship(f,hull){
 if(!f||hull===f.activeHull)return false;
 if(hull!==null&&(!f.ships.some(ship=>ship.hull===hull)||f.orders?.[hull]))return false;
 f.activeHull=hull;return true;
}
export function orderSpareShip(f,hull,galaxy,now){
 if(!f||f.activeHull===hull||!f.ships.some(ship=>ship.hull===hull)||!Object.hasOwn(GALAXIES,galaxy)||!validTime(now)||f.orders[hull]?.galaxy===galaxy)return false;
 f.orders[hull]={galaxy,at:now};return true;
}
export function releaseSpareShip(f,hull){
 if(!f?.orders?.[hull])return false;
 delete f.orders[hull];return true;
}
export function starshipStatus(f,hull,now=Date.now()){
 const idle={state:'idle',label:'Standing by',galaxy:null,explored:0,nextAt:null,progress:0};
 if(f?.activeHull===hull)return {...idle,state:'active',label:'Active starship'};
 const order=f?.orders?.[hull];if(!order)return idle;
 const progress=(Math.max(0,(validTime(now)?now:order.at)-order.at)%PASSIVE_EXPEDITION_MS)/PASSIVE_EXPEDITION_MS;
 const state=progress<.45?'exploring':progress<.80?'battling':'surveying';
 const label={exploring:'Exploring',battling:'Battling',surveying:'Charting the system'}[state];
 return {state,label,galaxy:order.galaxy,explored:f.shipExplored?.[hull]?.[order.galaxy]??0,nextAt:order.at+PASSIVE_EXPEDITION_MS,progress};
}
export function settleSpareShips(f,now,galaxyAllowed){
 let explored=0;if(!f||!validTime(now))return explored;
 for(const [hull,order] of Object.entries(f.orders??{})){
  if(Number(hull)===f.activeHull||!galaxyAllowed(order.galaxy))continue;
  const elapsed=Math.floor((now-order.at)/PASSIVE_EXPEDITION_MS);
  if(elapsed<1)continue;
  const count=Math.min(elapsed,PASSIVE_MAX_CYCLES);
  // Rebase past the capped window without throwing away the partial cycle.
  order.at+=elapsed*PASSIVE_EXPEDITION_MS;
  const perShip=(f.shipExplored[hull]??={});
  perShip[order.galaxy]=safeAdd(perShip[order.galaxy],count);
  f.passiveExplored[order.galaxy]=safeAdd(f.passiveExplored[order.galaxy],count);
  explored+=count;
 }
 return explored;
}
