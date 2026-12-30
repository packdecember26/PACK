import {galaxyMeta,galaxyIndex,galaxyUnlocked,seedOf,voyageOf} from './charter.mjs?v=0.1.218';

export const COLONY_SLOTS=9,VACANT_PLANET_CHANCE=.0005,PLANET_BUILD_MS=600000;
const minute=60000,maxMinutes=12*60;
const structures=[
 ['refinery','Ore Refinery',500,'+8% Units from your expeditions.',{salvage:8}],
 ['archive','Survey Archive',450,'+8% XP from your expeditions.',{survey:8}],
 ['reclamation','Reclamation Yard',650,'+12% Units from your side objectives.',{sideSalvage:12}],
 ['array','Longwave Array',700,'5% higher chance to discover side objectives.',{recon:5}],
 ['relay','Slipstream Beacon',700,'+10% travel speed on your expeditions.',{navigation:10}],
 ['clinic','Trauma Clinic',750,'+8% maximum health for your Charter crew in battle.',{health:8}],
 ['foundry','Hullplate Foundry',850,'+4 defense for your Charter crew in battle.',{armor:4}],
 ['range','Range Station',850,'+8% attack for your Charter crew in battle.',{attack:8}],
 ['dome','Habitat Dome',550,'Produces 2 Units per minute.',{},2,0],
 ['lab','Xenology Lab',650,'Produces 1 XP per minute.',{},0,1],
 ['port','Freeport Exchange',800,'Produces 1 Unit and 1 XP per minute.',{},1,1],
 ['cathedral','Super Cathedral',1800,'Produces 1 Standard Pack every 3 hours.',{},0,0,180],
 ['great-archive','Great Archive',1250,'+40% XP from opening Standard and Charter Packs.'],
 ['scrapyard','Scrapyard Continent',1450,'5% chance to find a Charter Pack when you complete a side objective.'],
 ['citadel','Residential Citadel',1800,'New crew start at level 2 with permanently 10% higher stats. Existing crew stay unchanged.'],
 ['merchant-nation','Merchant Nation',2200,'Produces 10 Units per minute.',{},10,0],
 ['anchorwake-bastion','Anchorwake Bastion',1250,'+6% crew maximum HP and +3 crew defense in Charter battles.',{health:6,armor:3},0,0,0,'Uncommon'],
 ['vesperglass-gardens','Vesperglass Gardens',2000,'+10% expedition XP. Produces 3 Units per minute.',{survey:10},3,0,0,'Rare'],
 ['pale-meridian','Pale Meridian',3200,'+15% expedition travel speed and 7% higher chance to find side objectives.',{navigation:15,recon:7},0,0,0,'Epic'],
 ['cinder-crown','Cinder Crown',4800,'+18% Units from side objectives and +12% crew attack in Charter battles.',{sideSalvage:18,attack:12},0,0,0,'Legendary'],
];
export const PLANET_STRUCTURES=Object.freeze(structures.map(([key,name,cost,description,bonus={},units=0,xp=0,packMinutes=0,rarity='Common'])=>Object.freeze({key,name,cost,description,bonus:Object.freeze(bonus),units,xp,packMinutes,rarity})));
export const planetStructure=key=>PLANET_STRUCTURES.find(x=>x.key===key);
export const planetCardKey=key=>'planet-'+key;
export const planetStructureCopies=(s,key)=>(s.fleet?.items??[]).filter(row=>row.key===planetCardKey(key)).length;
export const planetStructureReady=(plot,now=Date.now())=>Boolean(plot&&!(plot.readyAt>now));
export const hasPlanetStructure=(s,key,now=Date.now())=>Boolean(s.colonies?.some(p=>p.colonized&&p.plots.some(plot=>plot?.key===key&&planetStructureReady(plot,now))));
export const packExperience=(s,base)=>hasPlanetStructure(s,'great-archive')?Math.round(base*1.4):base;
export function packStock(s,type){
 const n=s.packsOwned?.[type];return ['standard','charter'].includes(type)&&Number.isSafeInteger(n)&&n>0?n:0;
}
export function bankPacks(s,type,count){
 if(!['standard','charter'].includes(type)||!Number.isSafeInteger(count)||count<1)return 0;
 const have=packStock(s,type),added=Math.min(count,Number.MAX_SAFE_INTEGER-have);
 (s.packsOwned??={})[type]=have+added;return added;
}
export function takeBankedPack(s,type){
 const have=packStock(s,type);if(!have)return false;s.packsOwned[type]=have-1;return true;
}
export const SCRAPYARD_PACK_CHANCE=.05;
export function findSideCharterPack(s,rng=Math.random,multiplier=1){
 return hasPlanetStructure(s,'scrapyard')&&rng()<SCRAPYARD_PACK_CHANCE?bankPacks(s,'charter',multiplier===2?2:1):0;
}
export function discoveryName(commander,index){
 const prefix=(String(commander??'').normalize('NFC').toUpperCase().match(/\p{L}/gu)??[]).slice(0,3).join('')||'COM';
 return prefix+String(index).padStart(2,'0');
}
const safeInt=n=>Number.isSafeInteger(n)&&n>=0;
const key=(galaxy,leg)=>galaxy+':'+leg;
const planetHash=(galaxy,leg,seed)=>seedOf(seedOf(leg)^(seed>>>0)^(galaxy==='origin'?0x27ce05a3:galaxy==='veil'?0x829cee04:seedOf(galaxyIndex(galaxy)+788139)));
export function colonyState(raw,commander){
 const found=new Set(),result=[];
 for(const p of Array.isArray(raw)?raw:[]){
  if(!galaxyMeta(p?.galaxy)||!safeInt(p.leg)||typeof p.colonized!=='boolean')continue;
  const id=key(p.galaxy,p.leg);if(found.has(id))continue;found.add(id);
  const used=new Set();
  const plots=Array.from({length:COLONY_SLOTS},(_,i)=>{
   const plot=p.colonized?p.plots?.[i]:null;
   if(!planetStructure(plot?.key)||!safeInt(plot.since)||used.has(plot.key))return null;
   used.add(plot.key);
   const readyAt=safeInt(plot.readyAt)?plot.readyAt:null;
   return {key:plot.key,since:readyAt===null?plot.since:Math.max(plot.since,readyAt),...(readyAt===null?{}:{readyAt})};
  });
  const name=typeof p.name==='string'&&/^\p{L}{1,3}\d{2,16}$/u.test(p.name)?p.name:discoveryName(commander,result.length);
  result.push({id,name,galaxy:p.galaxy,leg:p.leg,colonized:p.colonized,plots});
 }
 return result;
}
export function vacantPlanet(galaxy,leg,seed,boost=0){
 return galaxyMeta(galaxy)&&safeInt(leg)&&planetHash(galaxy,leg,seed)/2**32<VACANT_PLANET_CHANCE*(1+boost/100);
}
export function discoverPlanet(s,galaxy,leg,boost=0){
 if(!galaxyUnlocked(s,galaxy)||!vacantPlanet(galaxy,leg,voyageOf(s,galaxy).seed,boost))return null;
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
  p.plots.some(x=>x?.key===structure)||!safeInt(now)||!safeInt(now+PLANET_BUILD_MS)||s.units<card.cost)return false;
 const inventory=s.fleet?.items,blueprint=inventory?.findIndex(row=>row.key===planetCardKey(structure));
 if(!Number.isInteger(blueprint)||blueprint<0)return false;
 const readyAt=now+PLANET_BUILD_MS;
 inventory.splice(blueprint,1);
 s.units-=card.cost;p.plots[slot]={key:structure,since:readyAt,readyAt};return true;
}
export function colonyBonuses(s,now=Date.now()){
 const caps={salvage:32,survey:32,sideSalvage:36,recon:20,navigation:30,health:32,armor:16,attack:32};
 const bonus=Object.fromEntries(Object.keys(caps).map(k=>[k,0]));
 for(const p of s.colonies??[]){
  if(!p.colonized)continue;
  for(const plot of p.plots){
   const card=planetStructure(plot?.key);if(!card||!planetStructureReady(plot,now))continue;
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
   const card=planetStructure(plot?.key);if(!card||!(card.units||card.xp||card.packMinutes))continue;
   const cycle=card.packMinutes||1;
   const elapsed=Math.floor((now-plot.since)/(minute*cycle)),ticks=Math.max(0,Math.min(Math.floor(maxMinutes/cycle),elapsed));
   if(!ticks)continue;
   total.units+=card.units*ticks;total.xp+=card.xp*ticks;
   if(card.packMinutes)total.standard=(total.standard??0)+ticks;
   if(claim)plot.since+=elapsed*minute*cycle;
  }
 }
 return total;
}
export const colonyYield=(s,now=Date.now())=>colonyProduction(s,now,false);
export function collectColonyYield(s,now=Date.now()){
 const total=colonyProduction(s,now,true);
 if(total.standard)total.standard=bankPacks(s,'standard',total.standard);
 return total;
}
