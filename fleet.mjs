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
export const VOYAGE_STAT_LABELS=Object.freeze({navigation:'Jump speed',salvage:'Units',survey:'Voyage XP',recon:'Extra scan chance',sideChance:'Side objective chance',sideSalvage:'Side objective Units'});
const definitions=new Map([
 ...SHIPS.map(([key,name])=>[key,{name,role:'Starship',icon:'◇',kind:'ship'}]),
 ...CREW.map(([key,name,role,stats])=>[key,{name,role,icon:{Pilot:'✧',Medic:'✚',Engineer:'⚙',Warfighter:'✦'}[role],kind:'crew',stats}]),
 ...STRUCTURES.map(([key,name,stats])=>[key,{name,role:'Structure',icon:'⬡',kind:'structure',stats}]),
 ...PARTS.map(([key,name,stats])=>[key,{name,role:'Ship Part',icon:'✣',kind:'part',stats}]),
 ...CREW_GEAR.map(([key,name,stats])=>[key,{name,role:'Crew Gear',icon:'✦',kind:'gear',stats}])
]);
// Legacy cards remain resolvable for existing saves, but only the Common pool drops.
const COMMONS=[
 ['relic-starship','Relic Starship','Starship','ship',null,'An old-model workhorse. The minimum hull specification for a charterable ship.',{integrity:100,travel:100,scanner:30,reliability:92}],
 ['pilotlight','Pilotlight','Pilot','crew',null,'The whole team is immune to burn damage during expedition battles.',{health:64,attack:5}],
 ['healthneedle','Healthneedle','Medic','crew',null,'Once per battle, prevents a lethal hit on another ally and restores them to full health.',{health:62,attack:4}],
 ['wrenchhand','Wrenchhand','Engineer','crew',null,'Automatically repairs mechanical failures in five seconds.',{health:68,attack:5}],
 ['shipserpent','Shipserpent','Warfighter','crew',null,'Takes point between allies and enemies and fires repeatedly from range.',{health:80,attack:9}],
 ['starship-dock','Starship Dock','Structure','structure',null,'Install on an empty Carrier plot to berth one more starship.'],
 ['refinery','Salvage Refinery','Structure','structure',{salvage:10},'Gain 10% more Units from expeditions.'],
 ['observatory','Signal Observatory','Structure','structure',{survey:10},'Gain 10% more XP from expeditions.'],
 ['phase-drive','Phase Drive','Ship Part','part',{navigation:20},'Travel 20% faster.'],
 ['survey-drones','Survey Drones','Ship Part','part',{sideChance:10},'Adds 10 percentage points to the chance of finding a side objective.'],
 ['cargo-deck','Cargo Deck','Ship Part','part',{sideSalvage:40},'Gain 40% more Units from side objectives.'],
 ['shield-spike','Shield Spike','Crew Gear','gear',null,'Once per battle, deploys a fixed field at the wearer. Allies inside take no damage for 10 seconds.'],
 ['signal-journal','Signal Journal','Crew Gear','gear',null,'After a victory, the next two expeditions have 10 percentage points more chance to find a side objective.'],
 ['medkit','Medkit','Crew Gear','gear',null,'Once per battle, when the wearer drops to half health or lower and survives, she recovers 25% of her maximum health.'],
 ['relic-handgun','Relic Handgun','Crew Gear','gear',null,'The wearer periodically fires a bonus ranged shot at an enemy.'],
 ['supply-backpack','Supply Backpack','Crew Gear','gear',null,'Allies start with bonus health equal to 10% of maximum health. The wearer starts with 15% instead.']
];
for(const [key,name,role,kind,stats,description,base] of COMMONS){
 const icon={ship:'◇',Pilot:'✧',Medic:'✚',Engineer:'⚙',Warfighter:'✦',structure:'⬡',part:'✣',gear:'✦'}[kind==='crew'?role:kind];
 definitions.set(key,{name,role,kind,icon,stats,description,base,rarity:'Common',art:key+'.webp'});
}
export const CHARTER_COMMON_KEYS=Object.freeze(COMMONS.map(([key])=>key));
export const CHARTER_NAMES=Object.freeze([...definitions.values()].map(x=>x.name));
export const fleetItem=(key,id)=>{const item=definitions.get(key);return item?{...item,key,id}:null;};
const common=(kind,filter=()=>true)=>COMMONS.filter(x=>x[3]===kind&&filter(x));
const pilots=common('crew',x=>x[2]==='Pilot'),hulls=common('ship');
const drops=[
 ['Starship',12,hulls],['Pilot',8,pilots],['Other crew',25,common('crew',x=>x[2]!=='Pilot')],
 ['Structure',15,common('structure')],['Ship part',22,common('part')],['Crew gear',18,common('gear')]
];
export const CHARTER_ODDS=Object.freeze(drops.map(([label,chance])=>Object.freeze({label,chance})));
export const CARRIER_PLOTS=6,CARRIER_MAX_LEVEL=5;
const newCarrier=(starter=true)=>({level:1,docks:Array.from({length:CARRIER_PLOTS},(_,i)=>starter&&i===0?{hullId:null}:null),structures:{}});
export const newFleet=()=>({seq:0,opened:0,items:[],ships:[],activeHull:null,orders:{},shipExplored:{},passiveExplored:{},jumpStatus:{},passiveCarry:{},carrier:newCarrier()});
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
  const carry=raw?.passiveCarry?.[hull];
  if(carry&&[carry.units,carry.xp].every(n=>Number.isInteger(n)&&n>=0&&n<100))
   f.passiveCarry[hull]={units:carry.units,xp:carry.xp};
  const trip=raw?.jumpStatus?.[hull];
  if(trip&&validTime(trip.failedAt)&&Number.isInteger(trip.journal)&&trip.journal>=0&&trip.journal<=2)
   f.jumpStatus[hull]={failedAt:trip.failedAt,journal:trip.journal};
 }
 f.passiveExplored=readCounts(raw?.passiveExplored);
 f.carrier=normalizeCarrier(raw?.carrier,f.ships);
 for(let i=0;i<CARRIER_PLOTS;i++){
  const card=items.get(raw?.carrier?.structures?.[i]);
  if(card?.kind==='structure'&&card.key!=='starship-dock'&&!used.has(card.id)&&!f.carrier.docks[i]){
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
export const FLEET_PAGE_SIZE=3;
export function fleetPage(ships,requested=0){
 const total=ships.length,pages=Math.max(1,Math.ceil(total/FLEET_PAGE_SIZE));
 const index=Number.isSafeInteger(requested)?Math.max(0,Math.min(pages-1,requested)):0;
 const start=index*FLEET_PAGE_SIZE;
 return {index,pages,total,start,end:Math.min(total,start+FLEET_PAGE_SIZE),ships:ships.slice(start,start+FLEET_PAGE_SIZE)};
}
export function openCharterPack(s,rng=Math.random){
 const f=s.fleet;if(!f||f.seq>Number.MAX_SAFE_INTEGER-2)return null;
 const cost=charterPackCost(f);if(s.units<cost)return null;
 const random=()=>Math.max(0,Math.min(1-Number.EPSILON,Number(rng())||0));
 const pick=pool=>pool[Math.floor(random()*pool.length)][0];
 const draw=()=>{let roll=random()*100;for(const [,chance,pool] of drops){if(roll<chance)return pick(pool);roll-=chance;}return pick(drops.at(-1)[2]);};
 const keys=f.opened===0?[pick(hulls),pick(pilots)]:[draw(),draw()];
 const items=keys.map((key,i)=>fleetItem(key,f.seq+i+1));
 s.units-=cost;f.seq+=2;f.opened++;
 f.items.push(...items.map(({id,key})=>({id,key})));return items;
}
const FLEET_SELL_VALUES=Object.freeze({'relic-starship':150,vesper:150,wake:175,reliquary:200});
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
 const card=fleetView(f).available.find(x=>x.id===cardId&&x.kind==='structure');
 if(old||!card)return false;
 if(card.key==='starship-dock'){
  const assigned=new Set(f.carrier.docks.filter(Boolean).map(d=>d.hullId));
  f.carrier.docks[index]={hullId:f.ships.find(ship=>!assigned.has(ship.hull))?.hull??null};
  f.items=f.items.filter(x=>x.id!==cardId);
 }else f.carrier.structures[index]=cardId;
 return true;
}
export function voyageStats(f,hull=f.activeHull){
 const out={navigation:0,salvage:0,survey:0,recon:0},ship=fleetView(f).ships.find(x=>x.hull.id===hull);
 if(!ship)return out;
 const structures=Object.values(f.carrier.structures??{}).map(id=>fleetItem(f.items.find(x=>x.id===id)?.key,id));
 for(const card of [ship.part,...ship.crew.flatMap(c=>[c,c.gear]),...structures]){
  for(const [key,val] of Object.entries(card?.stats??{}))out[key]=(out[key]??0)+val;
 }
 for(const k of Object.keys(out))out[k]=Math.min(out[k],k==='recon'?25:k==='sideSalvage'?100:60);
 return out;
}
function normalizeCarrier(value,ships){
 const carrier=newCarrier(false),hulls=new Set(ships.map(ship=>ship.hull)),assigned=new Set();
 if(Number.isSafeInteger(value?.level))carrier.level=Math.max(1,Math.min(CARRIER_MAX_LEVEL,value.level));
 // Older saves did not have a grid. Give their existing ships complimentary
 // berths where possible; additional ships remain usable in overflow.
 if(!value||!Array.isArray(value.docks)){
  for(let i=0;i<Math.min(CARRIER_PLOTS,ships.length);i++)carrier.docks[i]={hullId:ships[i].hull};
  if(!carrier.docks.some(Boolean))carrier.docks[0]={hullId:null};
  return carrier;
 }
 for(let i=0;i<CARRIER_PLOTS;i++){
  const d=value.docks[i];if(!d||typeof d!=='object'||Array.isArray(d))continue;
  const hullId=hulls.has(d.hullId)&&!assigned.has(d.hullId)?d.hullId:null;
  if(hullId!==null)assigned.add(hullId);
  carrier.docks[i]={hullId};
 }
 if(!carrier.docks.some(Boolean)){
  // Older players with an unbuilt carrier get their starter dock, without
  // displacing any valid structure if there's room on another plot.
  const open=carrier.docks.findIndex((_,i)=>!value.structures?.[i]);
  carrier.docks[Math.max(0,open)]={hullId:ships[0]?.hull??null};
 }
 return carrier;
}
const CURRENT_CHARTER_EQUIVALENTS=Object.freeze({
 vesper:'relic-starship',wake:'relic-starship',reliquary:'relic-starship',
 vela:'pilotlight',maeve:'pilotlight',lyra:'pilotlight',
 lumen:'healthneedle',mira:'healthneedle',sable:'wrenchhand',iona:'wrenchhand',
 astra:'shipserpent',rowan:'shipserpent',
 'survey-array':'survey-drones','cargo-cradle':'cargo-deck',
 'jump-astrolabe':'signal-journal','salvage-kit':'supply-backpack','deep-scope':'signal-journal'
});
export const hasLegacyCharter=f=>f.items.some(card=>Object.hasOwn(CURRENT_CHARTER_EQUIVALENTS,card.key));
export function updateLegacyCharter(f){
 let changed=0;
 for(const card of f.items){
  if(!Object.hasOwn(CURRENT_CHARTER_EQUIVALENTS,card.key))continue;
  card.key=CURRENT_CHARTER_EQUIVALENTS[card.key];changed++;
 }
 return changed;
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
 return {level:f.carrier.level,plots,overflow};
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

const tripOf=(f,hull)=>f.jumpStatus[hull]??={failedAt:0,journal:0};
export const ENGINEER_REPAIR_MS=5000;
export function charterJumpStatus(f,now=Date.now()){
 const ship=activeStarship(f);
 if(!ship)return {fault:false,navigation:0,sideChance:0,journal:0,scanner:30};
 const trip=f.jumpStatus[ship.hull.id],stats=voyageStats(f),hasEngineer=ship.crew.some(c=>c.key==='wrenchhand');
 const fault=Boolean(trip?.failedAt&&(!hasEngineer||now-trip.failedAt<ENGINEER_REPAIR_MS));
 const hasJournal=ship.crew.some(c=>c.gear?.key==='signal-journal'),journal=hasJournal?(trip?.journal??0):0;
 const integrity=ship.hull.base?.integrity??100;
 return {fault,journal,scanner:ship.hull.base?.scanner??30,
  navigation:(ship.hull.base?.travel??100)-100+stats.navigation-(fault?25*100/integrity:0),
  sideChance:(stats.sideChance??0)+(journal?10:0)};
}
export function recordCharterArrival(f,roll=Math.random(),now=Date.now()){
 const ship=activeStarship(f);if(!ship)return;
 const trip=tripOf(f,ship.hull.id),{fault}=charterJumpStatus(f,now);
 if(trip.journal)trip.journal--;
 const reliability=ship.hull.base?.reliability??100;
 trip.failedAt=!fault&&roll>=(reliability/100)?Math.max(1,now):0;
}
export function recordCharterVictory(f){
 const ship=activeStarship(f);
 if(ship?.crew.some(c=>c.gear?.key==='signal-journal'))tripOf(f,ship.hull.id).journal=2;
}
