import {GALAXIES} from './charter.mjs?v=0.0.34';
export const FIRST_CHARTER_PACK_COST=900,CHARTER_PACK_COST=2400;
export const charterPackCost=f=>f.opened===0?FIRST_CHARTER_PACK_COST:CHARTER_PACK_COST;
export const SHIPS=Object.freeze([['vesper','Vesper Skiff'],['wake','Silver Wake'],['reliquary','Reliquary Frigate']]);
export const CREW=Object.freeze([
 ['vela','Vela','Pilot',{navigation:12}],['maeve','Maeve','Pilot',{survey:12}],['lyra','Lyra','Pilot',{navigation:8,recon:5}],
 ['lumen','Lumen','Medic',{survey:10,recon:5}],['mira','Mira','Medic',{survey:18}],
 ['sable','Sable','Engineer',{salvage:18}],['iona','Iona','Engineer',{navigation:10,salvage:8}],
 ['astra','Astra','Warfighter',{recon:10}],['rowan','Rowan','Warfighter',{recon:6,salvage:10}]
]);
export const STRUCTURES=Object.freeze([
 ['refinery','Salvage Refinery',{salvage:10}],['observatory','Signal Observatory',{survey:12,recon:3}]
]);
export const PARTS=Object.freeze([
 ['phase-drive','Phase Drive',{navigation:18}],['survey-array','Survey Array',{survey:20,recon:5}],['cargo-cradle','Cargo Cradle',{salvage:22}]
]);
export const CREW_GEAR=Object.freeze([
 ['jump-astrolabe','Jump Astrolabe',{navigation:10}],['signal-journal','Signal Journal',{survey:12}],['salvage-kit','Salvage Kit',{salvage:12}],['deep-scope','Deep Scope',{recon:5}]
]);
export const ROLES=Object.freeze(['Pilot','Medic','Engineer','Warfighter']);
export const VOYAGE_STAT_LABELS=Object.freeze({navigation:'Jump speed',salvage:'Units',survey:'Voyage XP',recon:'Extra scan chance'});
const definitions=new Map([
 ...SHIPS.map(([key,name])=>[key,{name,role:'Starship',icon:'◇',kind:'ship'}]),
 ...CREW.map(([key,name,role,stats])=>[key,{name,role,icon:{Pilot:'✧',Medic:'✚',Engineer:'⚙',Warfighter:'✦'}[role],kind:'crew',stats}]),
 ...STRUCTURES.map(([key,name,stats])=>[key,{name,role:'Structure',icon:'⬡',kind:'structure',stats}]),
 ...PARTS.map(([key,name,stats])=>[key,{name,role:'Ship Part',icon:'✣',kind:'part',stats}]),
 ...CREW_GEAR.map(([key,name,stats])=>[key,{name,role:'Crew Gear',icon:'✦',kind:'gear',stats}])
]);
export const CHARTER_NAMES=Object.freeze([...definitions.values()].map(x=>x.name));
export const fleetItem=(key,id)=>{const item=definitions.get(key);return item?{...item,key,id}:null;};
const pilots=CREW.filter(c=>c[2]==='Pilot'),nonpilots=CREW.filter(c=>c[2]!=='Pilot');
const drops=[
 ['Starship',12,SHIPS],['Pilot',8,pilots],['Other crew',25,nonpilots],
 ['Structure',15,STRUCTURES],['Ship part',22,PARTS],['Crew gear',18,CREW_GEAR]
];
export const CHARTER_ODDS=Object.freeze(drops.map(([label,chance])=>Object.freeze({label,chance})));
export const CARRIER_PLOTS=6,CARRIER_MAX_LEVEL=5;
const newCarrier=()=>({level:1,docks:Array(CARRIER_PLOTS).fill(null),structures:{}});
export const newFleet=()=>({seq:0,opened:0,items:[],ships:[],activeHull:null,orders:{},shipExplored:{},passiveExplored:{},carrier:newCarrier()});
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
  const part=items.get(x.part);
  const ship={hull:x.hull,crew:[...x.crew],part:null,gear:{}};
  if(part?.kind==='part'&&!used.has(part.id)){ship.part=part.id;used.add(part.id);}
  for(const id of ship.crew){
   const gear=items.get(x.gear?.[id]);
   if(gear?.kind==='gear'&&!used.has(gear.id)){ship.gear[id]=gear.id;used.add(gear.id);}
  }
  f.ships.push(ship);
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
 f.carrier=normalizeCarrier(raw?.carrier,f.ships);
 for(let i=0;i<CARRIER_PLOTS;i++){
  const card=items.get(raw?.carrier?.structures?.[i]);
  if(card?.kind==='structure'&&!used.has(card.id)&&!f.carrier.docks[i]){
   f.carrier.structures[i]=card.id;used.add(card.id);
  }
 }
 return f;
}
export function fleetView(f){
 const items=new Map(f.items.map(({key,id})=>[id,fleetItem(key,id)])),used=new Set([...f.ships.flatMap(ship=>[ship.hull,...ship.crew,ship.part,...Object.values(ship.gear??{})]),...Object.values(f.carrier.structures??{})]);
 return {available:[...items.values()].filter(item=>!used.has(item.id)),
  ships:f.ships.map(ship=>({hull:items.get(ship.hull),crew:ship.crew.map(id=>({...items.get(id),gear:items.get(ship.gear?.[id])??null})),part:items.get(ship.part)??null}))};
}
export function openCharterPack(s,rng=Math.random){
 const f=s.fleet;if(!f||f.seq>Number.MAX_SAFE_INTEGER-2)return null;
 const cost=charterPackCost(f);if(s.units<cost)return null;
 const random=()=>Math.max(0,Math.min(1-Number.EPSILON,Number(rng())||0));
 const pick=pool=>pool[Math.floor(random()*pool.length)][0];
 const draw=()=>{let roll=random()*100;for(const [,chance,pool] of drops){if(roll<chance)return pick(pool);roll-=chance;}return pick(CREW_GEAR);};
 const keys=f.opened===0?[pick(SHIPS),pick(pilots)]:[draw(),draw()];
 const items=keys.map((key,i)=>fleetItem(key,f.seq+i+1));
 s.units-=cost;f.seq+=2;f.opened++;
 f.items.push(...items.map(({id,key})=>({id,key})));return items;
}
const FLEET_SELL_VALUES=Object.freeze({vesper:150,wake:175,reliquary:200});
const FLEET_TYPE_SELL=Object.freeze({crew:75,structure:250,part:200,gear:150});
export function fleetSaleValue(f,id){
 const card=fleetView(f).available.find(x=>x.id===id);
 return card?(FLEET_SELL_VALUES[card.key]??(card.role==='Pilot'?100:FLEET_TYPE_SELL[card.kind]??0)):0;
}
export function sellFleetCard(s,id,expected){
 const f=s.fleet,worth=fleetSaleValue(f,id);
 if(!worth||worth!==expected||!Number.isSafeInteger(s.units+worth))return 0;
 const index=f.items.findIndex(x=>x.id===id);if(index<0)return 0;
 f.items.splice(index,1);s.units+=worth;return worth;
}
export function commissionShip(f,hull,ids){
 const berth=f?.carrier?.docks.find(d=>d&&d.hullId===null);if(!berth)return false;
 if(!Array.isArray(ids)||ids.length<1||ids.length>ROLES.length)return false;
 const available=new Map(fleetView(f).available.map(x=>[x.id,x]));
 if(available.get(hull)?.kind!=='ship')return false;
 const crew=ids.map(id=>available.get(id));
 if(crew.some(c=>c?.kind!=='crew')||crew.filter(c=>c.role==='Pilot').length!==1||new Set(crew.map(c=>c.role)).size!==crew.length)return false;
 f.ships.push({hull,crew:[...ids],part:null,gear:{}});berth.hullId=hull;return true;
}

export function addShipCrew(f,hull,cardId){
 const ship=f.ships.find(x=>x.hull===hull),card=fleetView(f).available.find(x=>x.id===cardId);
 if(!ship||f.orders[hull]||card?.kind!=='crew'||card.role==='Pilot'||ship.crew.some(id=>fleetItem(f.items.find(x=>x.id===id)?.key,id)?.role===card.role))return false;
 ship.crew.push(card.id);return true;
}
export function fitShipCard(f,hull,memberId,cardId){
 const ship=f.ships.find(x=>x.hull===hull);
 if(!ship||f.orders[hull]||memberId!==null&&!ship.crew.includes(memberId))return false;
 const previous=memberId===null?ship.part:ship.gear?.[memberId];
 if((previous??null)===cardId)return false;
 const kind=memberId===null?'part':'gear';
 if(cardId!==null&&!fleetView(f).available.some(x=>x.id===cardId&&x.kind===kind))return false;
 if(memberId===null)ship.part=cardId;
 else if(cardId===null)delete ship.gear[memberId];
 else (ship.gear??={})[memberId]=cardId;
 return true;
}
export function setCarrierStructure(f,index,cardId){
 if(!Number.isInteger(index)||index<0||index>=CARRIER_PLOTS||f.carrier.docks[index])return false;
 const old=f.carrier.structures[index];
 if(cardId===null){if(!old)return false;delete f.carrier.structures[index];return true;}
 if(old||!fleetView(f).available.some(x=>x.id===cardId&&x.kind==='structure'))return false;
 f.carrier.structures[index]=cardId;return true;
}
export function voyageStats(f,hull=f.activeHull){
 const out={navigation:0,salvage:0,survey:0,recon:0},ship=fleetView(f).ships.find(x=>x.hull.id===hull);
 if(!ship)return out;
 const structures=Object.values(f.carrier.structures??{}).map(id=>fleetItem(f.items.find(x=>x.id===id)?.key,id));
 for(const card of [ship.part,...ship.crew.flatMap(c=>[c,c.gear]),...structures]){
  for(const [key,val] of Object.entries(card?.stats??{}))out[key]+=val;
 }
 for(const k of Object.keys(out))out[k]=Math.min(out[k],k==='recon'?25:60);
 return out;
}
function normalizeCarrier(value,ships){
 const carrier=newCarrier(),hulls=new Set(ships.map(ship=>ship.hull)),assigned=new Set();
 if(Number.isSafeInteger(value?.level))carrier.level=Math.max(1,Math.min(CARRIER_MAX_LEVEL,value.level));
 // Older saves did not have a grid. Give their existing ships complimentary
 // berths where possible; additional ships remain usable in overflow.
 if(!value||!Array.isArray(value.docks)){
  for(let i=0;i<Math.min(CARRIER_PLOTS,ships.length);i++)carrier.docks[i]={hullId:ships[i].hull};
  return carrier;
 }
 for(let i=0;i<CARRIER_PLOTS;i++){
  const d=value.docks[i];if(!d||typeof d!=='object'||Array.isArray(d))continue;
  const hullId=hulls.has(d.hullId)&&!assigned.has(d.hullId)?d.hullId:null;
  if(hullId!==null)assigned.add(hullId);
  carrier.docks[i]={hullId};
 }
 return carrier;
}
export function dockBuildCost(f){
 const built=f.carrier.docks.filter(Boolean).length;
 return built?Math.max(100,200+80*built-35*(f.carrier.level-1)):0;
}
export function carrierUpgradeCost(f){
 const lv=f.carrier.level;
 return lv<CARRIER_MAX_LEVEL?350*lv:null;
}
export function buildDock(s,index){
 const f=s.fleet;
 if(!Number.isInteger(index)||index<0||index>=CARRIER_PLOTS||!f?.carrier||f.carrier.docks[index]||f.carrier.structures[index])return false;
 const cost=dockBuildCost(f);if(s.units<cost)return false;
 s.units-=cost;
 const assigned=new Set(f.carrier.docks.filter(Boolean).map(d=>d.hullId));
 const overflow=f.ships.find(ship=>!assigned.has(ship.hull));
 f.carrier.docks[index]={hullId:overflow?.hull??null};
 return true;
}
export function upgradeCarrier(s){
 const f=s.fleet;if(!f?.carrier)return false;
 const cost=carrierUpgradeCost(f);if(cost===null||s.units<cost)return false;
 s.units-=cost;f.carrier.level++;return true;
}
export function carrierView(f){
 const ships=fleetView(f).ships,byHull=new Map(ships.map(ship=>[ship.hull.id,ship])),assigned=new Set();
 const stateOf=ship=>f.orders?.[ship.hull.id]?'reserved':'docked';
 const plots=f.carrier.docks.map((dock,index)=>{
  const id=f.carrier.structures[index];
  if(id)return {index,dock:null,ship:null,structure:fleetItem(f.items.find(x=>x.id===id)?.key,id),state:'structure'};
  const ship=byHull.get(dock?.hullId)??null;
  if(ship)assigned.add(ship.hull.id);
  return {index,dock:dock?{...dock}:null,ship,state:!dock?'empty':!ship?'open':stateOf(ship)};
 });
 const overflow=ships.filter(ship=>!assigned.has(ship.hull.id)).map(ship=>({ship,state:stateOf(ship)}));
 return {level:f.carrier.level,plots,overflow,nextUpgradeCost:carrierUpgradeCost(f),nextDockCost:dockBuildCost(f)};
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
 const idle={state:'idle',label:'At carrier',galaxy:null,explored:0,nextAt:null,progress:0};
 if(f?.activeHull===hull)return {...idle,state:'active',label:'Active starship'};
 const order=f?.orders?.[hull];if(!order)return idle;
 const progress=(Math.max(0,(validTime(now)?now:order.at)-order.at)%PASSIVE_EXPEDITION_MS)/PASSIVE_EXPEDITION_MS;
 const state=progress<.45?'exploring':progress<.80?'battling':'surveying';
 const label={exploring:'Exploring',battling:'Battling',surveying:'Charting the system'}[state];
 return {state,label,galaxy:order.galaxy,explored:f.shipExplored?.[hull]?.[order.galaxy]??0,nextAt:order.at+PASSIVE_EXPEDITION_MS,progress};
}
export function settleSpareShips(f,now,galaxyAllowed,onSettlement){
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
  explored+=count;onSettlement?.(count,Number(hull));
 }
 return explored;
}
