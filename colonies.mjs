import {GALAXIES,galaxyUnlocked,seedOf,voyageOf} from './charter.mjs?v=0.0.34';

export const COLONY_SLOTS=9,VACANT_PLANET_CHANCE=.01;
const minute=60000,maxMinutes=12*60;
const structures=[
 ['refinery','Ore Refinery',500,'+8% Units from your expeditions.',{salvage:8}],
 ['archive','Survey Archive',450,'+8% XP from your expeditions.',{survey:8}],
 ['reclamation','Reclamation Yard',650,'+12% Units from your side objectives.',{sideSalvage:12}],
 ['array','Longwave Array',700,'+5 percentage points to your side-objective discovery chance.',{recon:5}],
 ['relay','Slipstream Beacon',700,'+10% travel speed on your expeditions.',{navigation:10}],
 ['clinic','Trauma Clinic',750,'+8% maximum health for your Charter crew in battle.',{health:8}],
 ['foundry','Hullplate Foundry',850,'+4 defense for your Charter crew in battle.',{armor:4}],
 ['range','Range Station',850,'+8% attack for your Charter crew in battle.',{attack:8}],
 ['dome','Habitat Dome',550,'Produces 2 Units per minute.',{},2,0],
 ['lab','Xenology Lab',650,'Produces 1 XP per minute.',{},0,1],
 ['port','Freeport Exchange',800,'Produces 1 Unit and 1 XP per minute.',{},1,1],
];
export const PLANET_STRUCTURES=Object.freeze(structures.map(([key,name,cost,description,bonus,units=0,xp=0])=>Object.freeze({key,name,cost,description,bonus:Object.freeze(bonus),units,xp})));
export const planetStructure=key=>PLANET_STRUCTURES.find(x=>x.key===key);
export function discoveryName(commander,index){
 const prefix=(String(commander??'').normalize('NFC').toUpperCase().match(/\p{L}/gu)??[]).slice(0,3).join('')||'COM';
 return prefix+String(index).padStart(2,'0');
}
const safeInt=n=>Number.isSafeInteger(n)&&n>=0;
const key=(galaxy,leg)=>galaxy+':'+leg;
const planetHash=(galaxy,leg,seed)=>seedOf(seedOf(leg)^(seed>>>0)^(galaxy==='veil'?0x829cee04:0x27ce05a3));
export function colonyState(raw,commander){
 const found=new Set(),result=[];
 for(const p of Array.isArray(raw)?raw:[]){
  if(!Object.hasOwn(GALAXIES,p?.galaxy)||!safeInt(p.leg)||typeof p.colonized!=='boolean')continue;
  const id=key(p.galaxy,p.leg);if(found.has(id))continue;found.add(id);
  const used=new Set();
  const plots=Array.from({length:COLONY_SLOTS},(_,i)=>{
   const plot=p.colonized?p.plots?.[i]:null;
   if(!planetStructure(plot?.key)||!safeInt(plot.since)||used.has(plot.key))return null;
   used.add(plot.key);return {key:plot.key,since:plot.since};
  });
  const name=typeof p.name==='string'&&/^\p{L}{1,3}\d{2,16}$/u.test(p.name)?p.name:discoveryName(commander,result.length);
  result.push({id,name,galaxy:p.galaxy,leg:p.leg,colonized:p.colonized,plots});
 }
 return result;
}
export function vacantPlanet(galaxy,leg,seed){
 return Object.hasOwn(GALAXIES,galaxy)&&safeInt(leg)&&planetHash(galaxy,leg,seed)/2**32<VACANT_PLANET_CHANCE;
}
export function discoverPlanet(s,galaxy,leg){
 if(!galaxyUnlocked(s,galaxy)||!vacantPlanet(galaxy,leg,voyageOf(s,galaxy).seed))return null;
 const colonies=s.colonies??=[],id=key(galaxy,leg);
 if(colonies.some(p=>p.id===id))return null;
 const p={id,name:discoveryName(s.accountName,colonies.length),galaxy,leg,colonized:false,plots:Array(COLONY_SLOTS).fill(null)};
 colonies.push(p);return p;
}
export function colonizePlanet(s,id){
 const p=s.colonies?.find(p=>p.id===id);
 if(!p||p.colonized)return false;
 p.colonized=true;return true;
}
export function installPlanetStructure(s,id,slot,structure,now=Date.now()){
 const p=s.colonies?.find(p=>p.id===id),card=planetStructure(structure);
 if(!p?.colonized||!card||!safeInt(slot)||slot>=COLONY_SLOTS||p.plots[slot]||
  p.plots.some(x=>x?.key===structure)||!safeInt(now)||s.units<card.cost)return false;
 s.units-=card.cost;p.plots[slot]={key:structure,since:now};return true;
}
export function colonyBonuses(s){
 const caps={salvage:32,survey:32,sideSalvage:36,recon:20,navigation:30,health:32,armor:16,attack:32};
 const bonus=Object.fromEntries(Object.keys(caps).map(k=>[k,0]));
 for(const p of s.colonies??[]){
  if(!p.colonized)continue;
  for(const plot of p.plots){
   const card=planetStructure(plot?.key);if(!card)continue;
   for(const [k,v] of Object.entries(card.bonus))bonus[k]=Math.min(caps[k],bonus[k]+v);
  }
 }
 return bonus;
}
function colonyProduction(s,now,claim){
 const total={units:0,xp:0};if(!safeInt(now))return total;
 for(const p of s.colonies??[]){
  if(!p.colonized)continue;
  for(const plot of p.plots){
   const card=planetStructure(plot?.key);if(!card||!(card.units||card.xp))continue;
   const elapsed=Math.floor((now-plot.since)/minute),ticks=Math.max(0,Math.min(maxMinutes,elapsed));
   if(!ticks)continue;
   total.units+=card.units*ticks;total.xp+=card.xp*ticks;
   if(claim)plot.since+=elapsed*minute;
  }
 }
 return total;
}
export const colonyYield=(s,now=Date.now())=>colonyProduction(s,now,false);
export const collectColonyYield=(s,now=Date.now())=>colonyProduction(s,now,true);
