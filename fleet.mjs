import {isFavoriteItem,isFavoriteConsumable,normalizeItemFavorites} from './item-favorites.mjs?v=0.1.200';
import {NEW_CHARTER_GEAR,nativeGearValues,nativeGearCopy} from './charter-gear-release.mjs?v=0.1.184';
import {CHARTER_RELEASE_CREW,charterCrewCopy} from './charter-crew-release.mjs?v=0.1.217';
import {NEW_CHARTER_PARTS,charterPartOdds,nativePartCargo} from './charter-parts-release.mjs?v=0.1.182';
import {DERELICT_REWARD_MULTIPLIER} from './carrier-terminal.mjs?v=0.1.218';
import {equipmentSaleQuote,sameEquipmentSale,orderedEquipmentSales} from './equipment-sale.mjs?v=0.1.86';
import {charterMarketKey,consumableMarketKey,marketMultiplier,marketSellValue,recordMarketSale} from './item-market.mjs?v=0.1.222';
import {fusionValue,saleAdjustmentFields,adjustedSale,fusedSaleAdjustment,levelFusionPlan} from './fusion-value.mjs?v=0.1.219';
import {exactTenQuote,UPGRADE_BATCH} from './batch-upgrade.mjs?v=0.1.46';
import {itemById} from './items.mjs?v=0.1.189';
import {ASCENSION_COSTS,ASCENSION_RARITIES} from './ascension.mjs?v=0.1.188';
import {grantProgressXP} from './gem-progress.mjs?v=0.1.217';
import {PLANET_STRUCTURES,planetCardKey,hasPlanetStructure,packExperience,packStock,takeBankedPack} from './colonies.mjs?v=0.1.218';
import {BANDITS,banditByKey} from './bandits.mjs?v=0.1.218';
import {galaxyMeta} from './charter.mjs?v=0.1.218';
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
const SMUGGLER_STARDUST_CHANCE=.05;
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
 ['wrenchhand','Wrenchhand','Engineer','crew',null,'Automatically repairs mechanical failures on your active starship without stopping the voyage. Repairs on dispatched or docked ships take five seconds.',{health:68,attack:5}],
 ['shipserpent','Shipserpent','Warfighter','crew',null,'Takes point and fires up to four times per second at enemies in range.',{health:160,attack:18,defense:35}],
 ['starship-dock','Starship Dock','Structure','structure',null,'Install on an empty Carrier plot to berth one more starship.'],
 ['refinery','Salvage Refinery','Structure','structure',{salvage:10},'Gain 10% more Units from expeditions.'],
 ['observatory','Signal Observatory','Structure','structure',{survey:10},'Gain 10% more XP from expeditions.'],
 ['phase-drive','Phase Drive','Ship Part','part',{navigation:20},'Travel 20% faster.'],
 ['survey-drones','Survey Drones','Ship Part','part',{sideChance:10},'10% higher chance to find a side objective.'],
 ['cargo-deck','Cargo Deck','Ship Part','part',{sideSalvage:40},'Gain 40% more Units from side objectives at level 1. Adds 2 cargo slots at level 1, rising to 6 at level 99.'],
 ['shield-spike','Shield Spike','Crew Gear','gear',null,'Once per battle, deploys a fixed field at the wearer. Allies inside take no damage for 10 seconds.'],
 ['signal-journal','Signal Journal','Crew Gear','gear',null,'After a victory, the next two expeditions have a 10% higher chance to find a side objective.'],
 ['medkit','Medkit','Crew Gear','gear',null,'Every 10 seconds in battle, restores 20% of the wearer’s max HP and 10% of each other ally’s max HP.'],
 ['relic-handgun','Relic Handgun','Crew Gear','gear',null,'The wearer periodically fires a bonus ranged shot at an enemy.'],
 ['supply-backpack','Supply Backpack','Crew Gear','gear',null,'Allies start with bonus health equal to 10% of maximum health. The wearer starts with 15% instead.']
];
for(const [key,name,role,kind,stats,description,base] of COMMONS){
 const icon={ship:'◇',Pilot:'✧',Medic:'✚',Engineer:'⚙',Warfighter:'✦',structure:'⬡',part:'✣',gear:'✦'}[kind==='crew'?role:kind];
 definitions.set(key,{name,role,kind,icon,stats,description,base,rarity:'Common',art:key+'.webp'});
}
for(const part of NEW_CHARTER_PARTS)definitions.set(part.key,part);
for(const gear of NEW_CHARTER_GEAR)definitions.set(gear.key,gear);
// Native carrier blueprints. Their additive stats respect the existing voyage caps.
export const CHARTER_CARRIER_VARIANTS=Object.freeze([
 ['vector-chapel','Vector Chapel','Uncommon',{navigation:12,recon:4},'Travel 12% faster and gain 4% extra scan chance on expeditions.'],
 ['wreckglass-array','Wreckglass Array','Rare',{sideChance:8,sideSalvage:14},'Gain 8% more side-objective discovery chance and 14% more Units from side objectives.'],
 ['hourglass-foundry','Hourglass Foundry','Epic',{salvage:14,survey:12},'Gain 14% more Units and 12% more XP from expeditions.'],
 ['peregrine-loom','Peregrine Loom','Legendary',{navigation:20,survey:16,recon:6},'Travel 20% faster, gain 16% more expedition XP, and gain 6% extra scan chance.']
]);
for(const [key,name,rarity,stats,description] of CHARTER_CARRIER_VARIANTS){
 definitions.set(key,{name,role:'Structure',kind:'structure',icon:'⬡',stats,description,rarity,art:key+'.webp'});
}
const shipVariants=Object.freeze({
 'relic-starship':{chance:75},
 rat:{name:'Rat',rarity:'Uncommon',chance:17,surveyUnits:20,description:'A salvaged dark-grey hull with brown running lights. Earns 20% more Units on noncombat expeditions.'},
 omen:{name:'Omen',rarity:'Rare',chance:6,scale:3,jumpSpeed:40,description:'A glossy black sport starship. Travels between planets 40% faster.'},
 colonizer:{name:'Colonizer',rarity:'Epic',chance:1.7,scale:4,cargoScale:6,planetChance:50,description:'A large steel starship. Expanded cargo hold and 50% higher odds of discovering a colonizable planet.'},
 kingseeker:{name:'Kingseeker',rarity:'Legendary',chance:.3,scale:5,cargoScale:6,jumpSpeed:40,planetChance:50,surveyUnits:20,mainUnits:10,description:'A golden sport starship. Expanded cargo hold, 40% faster planet-to-planet travel, and 50% higher odds of discovering a colonizable planet. Earns 20% more Units on noncombat expeditions and 10% more Units from main-route planets.'}
});
for(const [key,variant] of Object.entries(shipVariants))if(key!=='relic-starship'){
 definitions.set(key,{name:variant.name,rarity:variant.rarity,description:variant.description,
  kind:'ship',role:'Starship',icon:'◇',art:key+'.webp'});
}
const crewVariants=[
 ['smuggler','Smuggler','Pilot','Uncommon','pilotlight',3,`${SMUGGLER_STARDUST_CHANCE*100}% chance to find Stardust on an expedition. Successful derelict hacks also have a 0.1% chance to yield 10 bonus Stardust.`],
 ['bracer','Bracer','Medic','Uncommon','healthneedle',3,'At battle start, everyone gains overhealth equal to 20% of maximum HP. Up to three times per encounter, heals an ally at or below 20% HP for half their maximum HP.'],
 ['haptic','Haptic','Engineer','Uncommon','wrenchhand',3,'Repairs mechanical failures and restores 5% of maximum hull health every second in starship combat.'],
 ['danger','Danger','Warfighter','Uncommon','shipserpent',3,'Deploys two large zones at battle start that damage enemies inside every second for 10 seconds.'],
 ['monkey','Monkey','Crew','Rare',null,1,'Adds 10% Units from side missions and has a 1% chance to find Treasure.']
];
for(const [key,name,role,rarity,source,,description] of crewVariants){
 const icon={Pilot:'✧',Medic:'✚',Engineer:'⚙',Warfighter:'✦',Crew:'◇'}[role];
 definitions.set(key,{name,role,rarity,kind:'crew',art:key+'.webp',icon,description,base:source?definitions.get(source).base:{health:56,attack:3},crewScale:source?2:1});
}
const releaseCrewSources={Pilot:'pilotlight',Medic:'healthneedle',Engineer:'wrenchhand',Warfighter:'shipserpent'};
for(const c of CHARTER_RELEASE_CREW){
 const source=definitions.get(releaseCrewSources[c.role]);
 definitions.set(c.key,{name:c.name,role:c.role,rarity:c.rarity,kind:'crew',art:c.art??(c.key+'.webp'),icon:source.icon,
  base:source.base,crewScale:c.scale,stats:c.stats,releaseCrew:true});
}
for(const b of BANDITS)definitions.set(b.key,{...b,bandit:true,description:b.ability+' · '+b.description});
definitions.set('hack',{kind:'crew',role:'Engineer',name:'Hack',icon:'⚙',art:'hack.webp',rarity:'Uncommon',base:{health:87,attack:7},
 description:'Automatically repairs your active starship without stopping the voyage. Other repairs take five seconds. Automatically solves derelict carrier terminals on active and dispatched expeditions. With Wireright aboard an active ship, solve it yourself for double rewards.'});
definitions.set('maraca',{kind:'consumable',role:'Charter consumable',name:'Maraca',icon:'♪',art:'maraca-teal.webp',rarity:'Common',
 description:'Raises a docked crew’s morale by 2. Each equipped, living crewmate gets 10% off upgrades until they ascend, and gains one level at the end of the 60-second party. Repeated uses stack.'});
export const CHARTER_CONSUMABLE_KEYS=Object.freeze(['maraca','decommissioned-starship-parts','bounty-poster','gun-parts','starship-coupon','nightclub-stamp','black-flag','supernova-six-pack']);
const SPECIAL_CHARTER_LOOT=Object.freeze(['stardust','treasure']);
const SPECIAL_CHARTER_SALE=Object.freeze({stardust:1000,treasure:10000});
const STARDUST_DOSE_MS=86400000;
export const TIMED_CHARTER_BOOSTS=Object.freeze(['starship-coupon','nightclub-stamp','black-flag']);
export const CHARTER_BOOST_MS=600000;
export const charterBoostExpiry=(f,key,now=Date.now())=>f?.charterBoosts?.[key]>now?f.charterBoosts[key]:0;
for(const [key,name,rarity,description] of [
 ['decommissioned-starship-parts','Decommissioned Starship Parts','Common','Reduces one starship’s remaining upgrade costs by 20% until it ascends. Repeated uses stack.'],
 ['bounty-poster','Bounty Poster','Rare','Gain 100% more Units from Bandit fights and eliminations for 10 minutes. Each copy adds another 100% with its own timer.'],
 ['gun-parts','Gun Parts','Rare','Raises one living Warfighter by 3 levels, up to level 99.'],
 ['starship-coupon','Starship Coupon','Uncommon','Doubles Starship drop weight in Charter Packs for 10 minutes. Starships pulled while active keep +10% stats. Reuse refreshes the timer.'],
 ['nightclub-stamp','Nightclub Stamp','Uncommon','Doubles crew drop weight in Charter Packs for 10 minutes. Crew pulled while active keep +10% stats. Reuse refreshes the timer.'],
 ['supernova-six-pack','Supernova Six Pack','Uncommon','Raise the selected crew’s morale by 2. All equipped living crewmates get 20% off upgrades until they ascend. Repeated uses stack.'],
 ['stardust','Stardust','Rare','Use on one Charter crew Fate to reduce their upgrade costs by 40%. Repeated uses stack. Base sale value: 1,000 Units. Adds 1,000 Units per Smuggler level above 1 when found.'],
 ['treasure','Treasure','Rare','Raises a crew item by 4 levels if Common, 3 if Uncommon, 2 if Rare or 1 if Epic, up to level 99. Base sale value: 10,000 Units. Adds 5,000 Units per Monkey level above 1 when found.'],
 ['black-flag','Black Flag','Rare','Doubles Bandit encounter chance and gives 50% more Units from Charter battle wins for 10 minutes. Reuse refreshes the timer.']
])definitions.set(key,{key,name,rarity,description,kind:'consumable',role:'Charter consumable',icon:'◇',art:key+'.webp'});
for(const card of PLANET_STRUCTURES)definitions.set(planetCardKey(card.key),{
 name:card.name,role:'Planetary Structure',kind:'planetary',icon:'⬡',rarity:card.rarity,colonyArt:card.key+'.webp',
 description:card.description+' Install on a vacant colony plot.'
});
export const CHARTER_COMMON_KEYS=Object.freeze(COMMONS.map(([key])=>key));
export const charterGlobalMarketKeys=Object.freeze([...definitions].flatMap(([key,card])=>card.kind==='consumable'?[consumableMarketKey(key)]:charterMarketKey({...card,key})?[charterMarketKey({...card,key})]:[]));
export const CHARTER_NAMES=Object.freeze([...definitions.values()].map(x=>x.name));
export const MAX_CHARTER_LEVEL=99;
const validLevel=lv=>Number.isInteger(lv)?Math.max(1,Math.min(MAX_CHARTER_LEVEL,lv)):1;
const precision=n=>Math.round(n*100)/100;
export const baseShipCargo=lv=>6+Math.round((validLevel(lv)-1)*54/(MAX_CHARTER_LEVEL-1));
const ascendableKind=kind=>['crew','ship','gear','part'].includes(kind);
export function fleetItem(key,id,lv=1,citadel=false,ascension=0,packBoost=false){
 const item=definitions.get(key);if(!item)return null;
 lv=['structure','planetary'].includes(item.kind)?1:validLevel(lv);
 const rarityBase=Math.max(0,ASCENSION_RARITIES.indexOf(item.rarity));
 ascension=ascendableKind(item.kind)&&lv===MAX_CHARTER_LEVEL&&Number.isInteger(ascension)?
  Math.max(0,Math.min(ASCENSION_RARITIES.length-1-rarityBase,ascension)):0;
 const n=lv-1,improve=Math.ceil(n/4);
 let stat=item.stats&&Object.fromEntries(Object.entries(item.stats).map(([k,v])=>[k,item.releaseGear?precision(v*(1+.30*n/98)):v+improve]));
 let base=item.base;
 if(item.kind==='ship'){
  const hull=item.base??{integrity:100,travel:100,scanner:30,reliability:92};
  // Combat grows independently of expedition navigation, scanner and cargo.
  const progress=n/98,curve=progress*progress;
  base={integrity:Math.round(hull.integrity*(1+4*progress+6*curve)),damage:Math.round((hull.damage??16)*(1+5*progress+6*curve)),travel:hull.travel+improve,handling:Math.round((hull.handling??100)*(1+.65*progress+.7*curve)),scanner:Math.min(50,hull.scanner+Math.floor(n/15)),reliability:Math.min(99,hull.reliability+Math.floor(n/12)),cargo:baseShipCargo(lv)};
  const variant=shipVariants[key];
  if(variant?.scale){
   for(const k of ['integrity','damage','travel','handling','scanner','reliability'])base[k]*=variant.scale;
   base.scanner=Math.min(100,base.scanner);base.reliability=Math.min(99,base.reliability);
   base.cargo*=variant.cargoScale??variant.scale;
  }
 }else if(item.kind==='crew'){
  const fighter=item.role==='Warfighter'||item.role==='Bandit';
  const crew=item.base??(fighter?{health:150,attack:16,defense:30}:{health:62,attack:4});
  base=item.base||n||fighter?{health:crew.health+n*(fighter?3:2),attack:crew.attack+Math.floor(n/(fighter?3:5)),...(fighter?{defense:Math.min(55,crew.defense+Math.floor(n/5))}:{})}:undefined;
  if(item.crewScale>1)base=Object.fromEntries(Object.entries(base).map(([k,v])=>[k,v*item.crewScale]));
 }
 if(item.releaseCrew)base=Object.fromEntries(Object.entries(base).map(([k,v])=>[k,Math.round(k==='defense'?Math.min(68,v):v)]));
 if(citadel&&item.kind==='crew'){
  const enhance=values=>Object.fromEntries(Object.entries(values).map(([key,n])=>[key,precision(n*1.10)]));
  base=enhance(base??{health:62,attack:4});
  if(stat)stat=enhance(stat);
 }
 let perks={
  'cargo-deck':{cargoSlots:2+Math.floor(n*4/98)},
  'cargo-cradle':{cargoSlots:2+Math.floor(n*4/98)},
  'shield-spike':{shieldMs:10000+n*50},
  'signal-journal':{journalChance:precision(10+n*.05)},
  medkit:{medkitWearerPercent:20+Math.round(n*5/98),medkitAllyPercent:10+Math.round(n*5/98),medkitIntervalMs:10000},
  'relic-handgun':{handgunDamage:7+Math.ceil(n/14)},
  'supply-backpack':{teamHealth:precision(10+n*.05),wearerHealth:precision(15+n*.075)}
 }[key]??nativePartCargo(item,n);
 if(ascension){
  const factor=1.25**ascension,scale=v=>precision(v*factor);
  if(base&&item.kind==='ship')base={...base,integrity:Math.round(scale(base.integrity)),damage:Math.round(scale(base.damage)),
   handling:Math.round(base.handling*(1+.10*ascension)),travel:base.travel+5*ascension};
  if(base&&item.kind==='crew')base=Object.fromEntries(Object.entries(base).map(([key,v])=>[key,key==='defense'?Math.min(80,scale(v)):scale(v)]));
  if(stat)stat=Object.fromEntries(Object.entries(stat).map(([key,v])=>[key,scale(v)]));
  if(perks)perks=Object.fromEntries(Object.entries(perks).map(([key,v])=>[key,key==='cargoSlots'||key.startsWith('medkit')?v:
   key==='shieldMs'?Math.min(22000,v+750*ascension):
   key==='journalChance'?Math.min(70,scale(v)):scale(v)]));
 }
 if(item.releaseGear&&item.gear)perks=nativeGearValues(item.gear,n/98,ascension);
 packBoost=packBoost===true&&['ship','crew'].includes(item.kind);
 if(packBoost){
  const scale=(values,limits={})=>Object.fromEntries(Object.entries(values).map(([k,v])=>[k,
   Math.min(limits[k]??Infinity,k==='cargo'?Math.round(v*1.10):precision(v*1.10))]));
  base=scale(base??{health:62,attack:4},{reliability:99,scanner:100,defense:80});
  if(stat)stat=scale(stat);
 }
 return {...item,key,id,lv,stats:stat,base,perks,...(item.releaseCrew?{description:charterCrewCopy(key,lv)}:{}),...(item.releaseGear?{description:nativeGearCopy(item,stat,perks)}:{}),...(packBoost?{packBoost:true}:{}),...(ascension?{ascension,rarity:ASCENSION_RARITIES[rarityBase+ascension]}:{}),...(citadel&&item.kind==='crew'?{citadel:true}:{})};
}
const rowCard=row=>row?{...fleetItem(row.key,row.id,row.lv,row.citadel===true,row.ascension,row.packBoost),...saleAdjustmentFields(row),...(row.condition?{condition:row.condition}:{}),...(SPECIAL_CHARTER_LOOT.includes(row.key)&&Number.isSafeInteger(row.finderLevel)?{finderLevel:validLevel(row.finderLevel)}:{})}:null;
const dustData=(row,now=Date.now())=>(!Number.isSafeInteger(row?.dustUses)||row.dustUses<=0||!Number.isSafeInteger(row.dustAt)||row.dustAt<0||row.dustAt>now)?{}:{dustUses:row.dustUses,dustAt:row.dustAt};
export const crewStatScale=(f,id,now=Date.now())=>{
 const row=f.items.find(x=>x.id===id);
 return row?.dustUses>=3&&now-row.dustAt>=STARDUST_DOSE_MS ? .9 : 1;
};
export const fleetCard=(f,id)=>rowCard(f?.items.find(x=>x.id===id));
export const starshipPerks=(f,hull=f?.activeHull)=>shipVariants[f?.items.find(x=>x.id===hull)?.key]??{};
export const CHARTER_STARSHIP_ODDS=Object.freeze(Object.entries(shipVariants).map(([key,v])=>Object.freeze({key,label:v.name??'Relic Starship',chance:v.chance})));
const acquiredCrew=(key,id,citadel)=>citadel&&definitions.get(key)?.kind==='crew'?{key,id,lv:2,citadel:true}:{key,id};
const common=(kind,filter=()=>true)=>COMMONS.filter(x=>x[3]===kind&&filter(x));
const pilots=common('crew',x=>x[2]==='Pilot'),hulls=common('ship');
const rareCrew=[['hack',.08],...crewVariants.map(([key,,,,,weight])=>[key,weight/100]),...CHARTER_RELEASE_CREW.map(c=>[c.key,c.weight/100])];
const ordinaryCrewShare=1-rareCrew.reduce((sum,[,weight])=>sum+weight,0);
export const CHARTER_PART_ODDS=charterPartOdds(common('part').map(([key])=>key));
// Structure tiers roll inside their original category, never as extra pack draws.
const STRUCTURE_TIERS=Object.freeze([['Common',75],['Uncommon',17],['Rare',6],['Epic',1.7],['Legendary',.3]]);
const carrierStructurePool=[...common('structure'),...CHARTER_CARRIER_VARIANTS];
const planetaryStructurePool=PLANET_STRUCTURES.map(card=>[planetCardKey(card.key)]);
function structureWeights(pool){
 return Object.freeze(STRUCTURE_TIERS.flatMap(([rarity,weight])=>{
  const keys=pool.map(([key])=>key).filter(key=>definitions.get(key).rarity===rarity);
  return keys.map(key=>Object.freeze({key,chance:weight/keys.length}));
 }));
}
export const CHARTER_STRUCTURE_ODDS=Object.freeze({
 'Carrier structures':structureWeights(carrierStructurePool),
 'Planetary structures':structureWeights(planetaryStructurePool)
});
function pickStructure(label,percentRoll){
 const pool=CHARTER_STRUCTURE_ODDS[label];
 for(const row of pool){if(percentRoll<row.chance)return row.key;percentRoll-=row.chance;}
 return pool.at(-1).key;
}
const drops=[
 ['Starship',8,CHARTER_STARSHIP_ODDS.map(x=>[x.key])],['Carrier structures',8,carrierStructurePool],['Planetary structures',4,planetaryStructurePool],['Ship parts',18,CHARTER_PART_ODDS.map(({key})=>[key])],
 ['Crew',62,common('crew')]
];
export const CHARTER_ODDS=Object.freeze(drops.map(([label,chance])=>Object.freeze({label,chance})));
const charterDropRates=new Map();
for(const [label,chance,pool] of drops){
 if(CHARTER_STRUCTURE_ODDS[label]){
  for(const row of CHARTER_STRUCTURE_ODDS[label])charterDropRates.set(row.key,chance*row.chance/100);
  continue;
 }
 const ordinary=label==='Crew'?chance*ordinaryCrewShare:chance;
 for(const [key] of pool)charterDropRates.set(key,label==='Starship'?chance*shipVariants[key].chance/100:ordinary/pool.length);
 if(label==='Ship parts')for(const part of CHARTER_PART_ODDS)charterDropRates.set(part.key,chance*part.chance/100);
 if(label==='Crew')for(const [key,weight] of rareCrew)charterDropRates.set(key,chance*weight);
}
// Percent per normal Charter draw. The first-pack guarantee does not change a card's priority.
export const charterCardDropChance=key=>charterDropRates.get(key)??Infinity;
export const CARRIER_PLOTS=6,CARRIER_MAX_LEVEL=5;
export const CARRIER_EXPANSION_MS=60*60*1000;
export const CARRIER_EXPANSION_PLOTS=3;
export const CARRIER_EXPANSION_BASE_COST=1_000_000;
export const CARRIER_EXPANSION_MAX_TIER=1+Math.floor(Math.log(Number.MAX_SAFE_INTEGER/CARRIER_EXPANSION_BASE_COST)/Math.log(3));
const expansionTier=carrier=>Number.isInteger(carrier?.expansionTier)?Math.max(1,Math.min(CARRIER_EXPANSION_MAX_TIER,carrier.expansionTier)):1;
const expansionCapacity=tier=>CARRIER_PLOTS+CARRIER_EXPANSION_PLOTS*(tier-1);
export function carrierExpansionQuote(f){
 const carrier=f?.carrier;if(!carrier)return null;
 const tier=expansionTier(carrier),job=carrier.expansionJob??null;
 const cost=tier<CARRIER_EXPANSION_MAX_TIER?CARRIER_EXPANSION_BASE_COST*3**(tier-1):null;
 return {tier,nextTier:cost===null?null:tier+1,plots:expansionCapacity(tier),addedPlots:CARRIER_EXPANSION_PLOTS,cost,job};
}
export function beginCarrierExpansion(s,expected,now=Date.now()){
 const q=carrierExpansionQuote(s?.fleet);
 if(!q||q.job||q.cost===null||expected?.tier!==q.tier||expected?.cost!==q.cost||!validTime(now)||now>Number.MAX_SAFE_INTEGER-CARRIER_EXPANSION_MS||!Number.isSafeInteger(s.units)||s.units<q.cost)return false;
 s.units-=q.cost;
 s.fleet.carrier.expansionJob={from:q.tier,to:q.nextTier,startedAt:now,readyAt:now+CARRIER_EXPANSION_MS};
 return true;
}
function completeCarrierExpansion(f){
 const c=f.carrier,job=c.expansionJob;
 c.expansionTier=job.to;
 while(c.docks.length<expansionCapacity(job.to))c.docks.push(null);
 delete c.expansionJob;
 return true;
}
export function settleCarrierExpansion(f,now=Date.now()){
 const job=f?.carrier?.expansionJob;
 return Boolean(job&&validTime(now)&&now>=job.readyAt&&completeCarrierExpansion(f));
}
// Caller handles authenticated payment and should retain this exact job identity for a skip.
export function skipCarrierExpansion(f,expected,now=Date.now()){
 const job=f?.carrier?.expansionJob;
 return Boolean(job&&expected&&validTime(now)&&now<job.readyAt&&
  ['from','to','startedAt','readyAt'].every(key=>expected[key]===job[key])&&completeCarrierExpansion(f));
}
export function syncCarrierLevel(f,playerLevel){
 const unlocked=Math.min(CARRIER_MAX_LEVEL,1+Math.floor(Math.max(0,playerLevel)/10));
 f.carrier.level=Math.max(f.carrier.level,unlocked);
 return f.carrier.level;
}
const newCarrier=(starter=true)=>({level:1,expansionTier:1,docks:Array.from({length:CARRIER_PLOTS},(_,i)=>starter&&i===0?{hullId:null}:null),structures:{},installations:{},structureLevels:{},structureUpgradeJobs:{},starterGranted:true});
export const newFleet=()=>({seq:0,opened:0,commissioned:0,items:[],favoriteItems:[],favoriteConsumables:[],ships:[],activeHull:null,orders:{},shipExplored:{},passiveExplored:{},jumpStatus:{},passiveCarry:{},bankedUnits:0,memorial:[],carrier:newCarrier()});
export const DEFAULT_ACCOUNT_NAME='Commander';
export function shipCallSign(accountName,commissionNumber){
 const first=(typeof accountName==='string'?accountName.normalize('NFKC').match(/\p{L}/u)?.[0]:null)??'C';
 const initial=Array.from(first.toUpperCase())[0];
 return initial+String(commissionNumber).padStart(2,'0');
}
export const CREW_GEAR_LEVELS=Object.freeze([1,20,50,99]);
export const crewGearSlotCount=card=>card?.kind==='crew'?CREW_GEAR_LEVELS.filter(lv=>lv<=card.lv).length:0;
const gearSlotsOf=(ship,id)=>{
 const raw=ship?.gear?.[id];
 return Array.isArray(raw)?raw:raw==null?[]:[raw];
};
const wornIds=ship=>Object.values(ship.gear??{}).flat().filter(Number.isSafeInteger);
function storeCrewGear(ship,id,slots){
 const clean=slots.slice();
 while(clean.length&&clean.at(-1)==null)clean.pop();
 if(!clean.length){if(ship.gear)delete ship.gear[id];return;}
 (ship.gear??={})[id]=clean.length===1?clean[0]:clean;
}
export const SHIP_SLOT_LEVELS=Object.freeze([20,50,75,99]);
export const shipExtraSlots=card=>SHIP_SLOT_LEVELS.filter(level=>level<=(card?.lv??1)).length;
export const charterCrewRole=card=>card?.role==='Bandit'?'Warfighter':card?.role;
export const charterCrewFits=(card,slot)=>card?.kind==='crew'&&(String(slot).startsWith('Flex:')?card.role!=='Pilot':charterCrewRole(card)===slot);
const flexOf=ship=>ship?.flex??[];
const partIds=ship=>[ship.part,...(ship.extraParts??[])].filter(Number.isSafeInteger);
const compactSlots=slots=>{const a=slots.slice();while(a.length&&a.at(-1)==null)a.pop();return a;};
export function normalizeFleet(raw,accountName=DEFAULT_ACCOUNT_NAME){
 const f=newFleet(),seen=new Set();
 const now=Date.now();
 f.charterBoosts=Object.fromEntries(TIMED_CHARTER_BOOSTS.map(key=>[key,raw?.charterBoosts?.[key]])
  .filter(([,at])=>Number.isSafeInteger(at)&&at>now&&at<=now+CHARTER_BOOST_MS));
 f.bountyPosters=(Array.isArray(raw?.bountyPosters)?raw.bountyPosters:[]).filter(t=>Number.isSafeInteger(t)&&t>Date.now()&&t<=Date.now()+BOUNTY_POSTER_MS);
 for(const x of Array.isArray(raw?.items)?raw.items:[]){
  if(!Number.isSafeInteger(x?.id)||x.id<1||seen.has(x.id))continue;
  const item=fleetItem(x.key,x.id,x.lv,x.citadel===true,x.ascension,x.packBoost);if(!item)continue;seen.add(item.id);f.items.push({id:item.id,key:item.key,...saleAdjustmentFields(x),...(item.lv>1?{lv:item.lv}:{}),...(item.ascension?{ascension:item.ascension}:{}),...(item.packBoost?{packBoost:true}:{}),...(SPECIAL_CHARTER_LOOT.includes(item.key)&&Number.isSafeInteger(x.finderLevel)?{finderLevel:validLevel(x.finderLevel)}:{}),...(['ship','crew'].includes(item.kind)&&Number.isSafeInteger(x.upgradeDiscountUses)&&x.upgradeDiscountUses>0?{upgradeDiscountUses:x.upgradeDiscountUses}:{}),...(item.kind==='crew'&&Number.isSafeInteger(x.supernovaUses)&&x.supernovaUses>0?{supernovaUses:x.supernovaUses}:{}),...(item.kind==='crew'?dustData(x):{}),...(item.kind==='crew'&&x.citadel===true?{citadel:true}:{}),...(item.kind==='crew'&&['dead','wounded'].includes(x.condition)?{condition:x.condition}:{})});f.seq=Math.max(f.seq,item.id);
 }
 if(Number.isSafeInteger(raw?.seq)&&raw.seq>=f.seq)f.seq=raw.seq;
 if(validTime(raw?.bankedUnits))f.bankedUnits=raw.bankedUnits;
 if(Number.isSafeInteger(raw?.opened)&&raw.opened>=0)f.opened=raw.opened;
 f.favoriteItems=normalizeItemFavorites(raw?.favoriteItems,f.items.filter(c=>['gear','part'].includes(definitions.get(c.key)?.kind)).map(c=>c.id));
 f.favoriteConsumables=normalizeItemFavorites(raw?.favoriteConsumables,[...CHARTER_CONSUMABLE_KEYS,...SPECIAL_CHARTER_LOOT]);
 const items=new Map(f.items.map(row=>[row.id,rowCard(row)]));
 const used=new Set();
 for(const x of Array.isArray(raw?.ships)?raw.ships:[]){
  const hull=items.get(x?.hull),n=shipExtraSlots(hull);
  if(hull?.kind!=='ship'||used.has(hull.id)||!Array.isArray(x.crew))continue;
  const local=new Set(),roles=new Set(),flex=Array.from({length:n},(_,slot)=>{
   const id=x.flex?.[slot],c=items.get(id);
   if(!x.crew.includes(id)||used.has(id)||local.has(id)||!charterCrewFits(c,'Flex:'+slot))return null;
   local.add(id);return id;
  });
  const primary=[];
  for(const id of x.crew){
   const c=items.get(id),role=charterCrewRole(c);
   if(!c||c.kind!=='crew'||used.has(id)||local.has(id)||x.flex?.includes?.(id)||!ROLES.includes(role)||roles.has(role))continue;
   local.add(id);roles.add(role);primary.push(id);
  }
  // Old saves listed Monkey in the retired dedicated seat, outside flex.
  // Fill an open regular extra seat without displacing anyone already fitted.
  for(const id of x.crew){
   if(items.get(id)?.key!=='monkey'||used.has(id)||local.has(id)||x.flex?.includes?.(id))continue;
   const free=flex.indexOf(null);if(free<0)break;
   flex[free]=id;local.add(id);
  }
  used.add(hull.id);for(const id of local)used.add(id);
  const ship={hull:hull.id,crew:[...primary,...flex.filter(Boolean)],part:null,gear:{}};
  if(flex.some(Boolean))ship.flex=compactSlots(flex);
  const takePart=id=>{
   if(items.get(id)?.kind!=='part'||used.has(id))return null;
   used.add(id);return id;
  };
  ship.part=takePart(x.part);
  const extra=Array.from({length:n},(_,i)=>takePart(x.extraParts?.[i]));
  if(extra.some(Boolean))ship.extraParts=compactSlots(extra);
  for(const id of ship.crew){
   const keys=new Set(),slots=gearSlotsOf(x,id).slice(0,crewGearSlotCount(items.get(id))).map(gearId=>{
    const gear=items.get(gearId);
    if(gear?.kind!=='gear'||used.has(gear.id)||keys.has(gear.key))return null;
    used.add(gear.id);keys.add(gear.key);return gear.id;
   });
   storeCrewGear(ship,id,slots);
  }
  f.ships.push(ship);
 }
 const savedShips=new Map((Array.isArray(raw?.ships)?raw.ships:[]).filter(x=>x&&Number.isSafeInteger(x.hull)).map(x=>[x.hull,x]));
 const claimed=new Set(),steps=new Map();
 for(const ship of f.ships){
  const old=savedShips.get(ship.hull),n=old?.commissionNo;
  if(Number.isSafeInteger(n)&&n>0&&!claimed.has(n)){
   claimed.add(n);steps.set(ship.hull,n);
  }
 }
 let serial=0;
 for(const ship of f.ships){
  const old=savedShips.get(ship.hull);
  let n=steps.get(ship.hull);
  if(n===undefined){do{serial++;}while(claimed.has(serial));n=serial;claimed.add(n);}
  ship.commissionNo=n;
  ship.callSign=typeof old?.callSign==='string'&&/^\p{L}[0-9]{2,16}$/u.test(old.callSign)&&old.callSign.slice(Array.from(old.callSign)[0].length)===String(n).padStart(2,'0')?old.callSign:shipCallSign(accountName,n);
  f.commissioned=Math.max(f.commissioned,n);
 }
 if(Number.isSafeInteger(raw?.commissioned))f.commissioned=Math.max(f.commissioned,raw.commissioned);
 for(const ship of f.ships){
  const old=savedShips.get(ship.hull),capacity=(items.get(ship.hull)?.base?.cargo??baseShipCargo(1))+partIds(ship).reduce((n,id)=>n+(items.get(id)?.perks?.cargoSlots??0),0)+ship.crew.reduce((n,id)=>n+(f.items.find(c=>c.id===id)?.condition==='dead'?0:items.get(id)?.aura?.cargo??0),0);
  ship.cargo=(Array.isArray(old?.cargo)?old.cargo:[]).slice(0,capacity).filter(id=>{
   if(used.has(id)||!(items.get(id)?.bandit||['consumable','gear','part','structure','ship'].includes(items.get(id)?.kind)))return false;
   used.add(id);return true;
  });
  ship.battleCargo=[...new Set(Array.isArray(old?.battleCargo)?old.battleCargo.filter(id=>Number.isSafeInteger(id)&&id>0):[])].slice(0,Math.max(0,capacity-ship.cargo.length));
  ship.pendingUnits=validTime(old?.pendingUnits)?old.pendingUnits:0;
  ship.unitCarry=Number.isInteger(old?.unitCarry)&&old.unitCarry>=0&&old.unitCarry<100?old.unitCarry:0;
  ship.morale=Number.isInteger(old?.morale)&&old.morale>=0&&old.morale<5?old.morale:2;
  ship.moraleAt=validTime(old?.moraleAt)?Math.min(now,old.moraleAt):now;
  if(ship.morale===0){
   // Older clients automatically recovered from Distraught after one hour.
   // Do not make a pre-update save retroactively lose its crew.
   if(validTime(old?.distraughtSince)&&old.distraughtSince<=now)ship.distraughtSince=old.distraughtSince;
   else{
    ship.morale=cycledMoraleAt(ship,now);
    if(ship.morale===0){ship.distraughtSince=now;ship.moraleAt=now;}
   }
  }
  if(validTime(old?.partyUntil)&&old.partyUntil>0){
   ship.partyUntil=old.partyUntil;
   if(Number.isSafeInteger(old.partyStacks)&&old.partyStacks>0)ship.partyStacks=old.partyStacks;
   if(old.partyMoraleApplied===true)ship.partyMoraleApplied=true;
  }
 }
 const hulls=new Set(f.ships.map(ship=>ship.hull));
 if(hulls.has(raw?.activeHull)){
  f.activeHull=raw.activeHull;
  const equipped=f.ships.find(x=>x.hull===f.activeHull);
  equipped.cargo=equipped.cargo.filter(id=>items.get(id)?.bandit);equipped.battleCargo=[];
 }
 for(const hull of hulls){
  const order=raw?.orders?.[hull];
  if(hull!==f.activeHull&&galaxyMeta(order?.galaxy)&&Number.isSafeInteger(order?.at)&&order.at>=0)
   f.orders[hull]={galaxy:order.galaxy,at:order.at};
  const history=readCounts(raw?.shipExplored?.[hull]);
  if(Object.keys(history).length)f.shipExplored[hull]=history;
  const carry=raw?.passiveCarry?.[hull];
  if(carry&&[carry.units,carry.xp].every(n=>Number.isInteger(n)&&n>=0&&n<100))
   f.passiveCarry[hull]={units:carry.units,xp:carry.xp};
  const trip=raw?.jumpStatus?.[hull];
  if(trip&&validTime(trip.failedAt)&&Number.isInteger(trip.journal)&&trip.journal>=0&&trip.journal<=2){
   f.jumpStatus[hull]={failedAt:trip.failedAt,journal:trip.journal,repairUntil:validTime(trip.repairUntil)?Math.min(trip.repairUntil,trip.failedAt+CARRIER_REPAIR_MS):0};
   if(hull===f.activeHull&&!shipRepairUntil(f,hull,0))f.jumpStatus[hull].repairUntil=0;
  }
 }
 f.memorial=(Array.isArray(raw?.memorial)?raw.memorial:[]).flatMap(row=>{
  if(!Number.isSafeInteger(row?.id)||!['DEAD','Laid to rest','Lost','Destroyed','Retired'].includes(row.reason))return [];
  if(row.kind==='god-item')return itemById.has(row.key)&&row.reason==='Lost'?[{kind:'god-item',key:row.key,id:row.id,lv:validLevel(row.lv),reason:'Lost'}]:[];
  const card=definitions.has(row.key)?rowCard(row):null;
  return card?[{key:row.key,id:row.id,lv:card.lv,reason:row.reason,...(card.ascension?{ascension:card.ascension}:{}),...(card.citadel?{citadel:true}:{}),...(card.packBoost?{packBoost:true}:{})}]:[];
 });
 f.passiveExplored=readCounts(raw?.passiveExplored);
 f.carrier=normalizeCarrier(raw?.carrier,f.ships);
 for(let i=0;i<f.carrier.docks.length;i++){
  const card=items.get(raw?.carrier?.structures?.[i]);
  if(card?.kind==='structure'&&card.key!=='starship-dock'&&!used.has(card.id)&&!f.carrier.docks[i]){
   f.carrier.structures[i]=card.id;used.add(card.id);
   const lv=validLevel(raw?.carrier?.structureLevels?.[i]);if(lv>1)f.carrier.structureLevels[i]=lv;
  }
 }
 for(let i=0;i<f.carrier.docks.length;i++){
  const job=raw?.carrier?.installations?.[i],card=items.get(job?.cardId);
  if(f.carrier.docks[i]||f.carrier.structures[i]||card?.kind!=='structure'||used.has(card.id)||!validTime(job.readyAt))continue;
  f.carrier.installations[i]={cardId:card.id,readyAt:job.readyAt};used.add(card.id);
 }
 for(const [indexRaw,job] of Object.entries(raw?.carrier?.structureUpgradeJobs??{})){
  const index=Number(indexRaw);
  if(!Number.isInteger(index)||index<0||index>=f.carrier.docks.length||f.carrier.installations[index]||!validStructureUpgrade(f,index,job))continue;
  const {from,to,cardId,startedAt,readyAt}=job;
  f.carrier.structureUpgradeJobs[index]={from,to,cardId,startedAt,readyAt};
 }
 return f;
}
export function fleetView(f){
 const items=new Map(f.items.map(row=>[row.id,rowCard(row)])),used=new Set([...f.ships.flatMap(ship=>[ship.hull,...ship.crew,...partIds(ship),...(ship.cargo??[]),...wornIds(ship)]),...Object.values(f.carrier.structures??{}),...Object.values(f.carrier.installations??{}).map(job=>job.cardId)]);
 return {available:[...items.values()].filter(item=>!used.has(item.id)&&item.condition!=='dead'&&item.kind!=='consumable'),
  ships:f.ships.map(ship=>{
   const hull=items.get(ship.hull),crew=ship.crew.map(id=>{
    const card=items.get(id),slots=Array.from({length:crewGearSlotCount(card)},(_,i)=>items.get(gearSlotsOf(ship,id)[i])??null);
    return {...card,gear:slots.find(Boolean)??null,gearSlots:slots};
   }),extra=shipExtraSlots(hull);
   const primary=Object.fromEntries(crew.filter(c=>!flexOf(ship).includes(c.id)).map(c=>[charterCrewRole(c),c]));
   const flex=Array.from({length:extra},(_,i)=>crew.find(c=>c.id===flexOf(ship)[i])??null);
   const parts=Array.from({length:extra+1},(_,i)=>items.get(i===0?ship.part:ship.extraParts?.[i-1])??null);
   return {callSign:ship.callSign,hull,crew,primary,flex,part:parts[0],parts};
  })};
}
export const FLEET_PAGE_SIZE=3;
export function fleetPage(ships,requested=0){
 const total=ships.length,pages=Math.max(1,Math.ceil(total/FLEET_PAGE_SIZE));
 const index=Number.isSafeInteger(requested)?Math.max(0,Math.min(pages-1,requested)):0;
 const start=index*FLEET_PAGE_SIZE;
 return {index,pages,total,start,end:Math.min(total,start+FLEET_PAGE_SIZE),ships:ships.slice(start,start+FLEET_PAGE_SIZE)};
}
const charterDraws=(f,now)=>{
 const ship=Boolean(charterBoostExpiry(f,'starship-coupon',now)),crew=Boolean(charterBoostExpiry(f,'nightclub-stamp',now));
 const weights=drops.map(([label,chance])=>chance*((label==='Starship'&&ship)||(label==='Crew'&&crew)?2:1));
 const total=weights.reduce((n,v)=>n+v,0);
 return drops.map(([label,,pool],i)=>[label,weights[i]*100/total,pool]);
};
export const charterPackOdds=(f,now=Date.now())=>charterDraws(f,now).map(([label,chance])=>({label,chance}));
// Marginal odds per card, aggregated from the same pools and active boosts as the draw.
export function charterPackRarityOdds(f,now=Date.now()){
 const totals=new Map(['Common','Uncommon','Rare','Epic','Legendary'].map(label=>[label,0]));
 const add=(key,chance)=>{
  const rarity=definitions.get(key).rarity;
  totals.set(rarity,(totals.get(rarity)??0)+chance);
 };
 for(const [label,chance,pool] of charterDraws(f,now)){
  if(label==='Starship'){
   for(const ship of CHARTER_STARSHIP_ODDS)add(ship.key,chance*ship.chance/100);
   continue;
  }
  if(CHARTER_STRUCTURE_ODDS[label]){
   for(const row of CHARTER_STRUCTURE_ODDS[label])add(row.key,chance*row.chance/100);
   continue;
  }
  if(label==='Ship parts'){
   for(const part of CHARTER_PART_ODDS)add(part.key,chance*part.chance/100);
   continue;
  }
  const ordinary=label==='Crew'?chance*ordinaryCrewShare:chance;
  for(const [key] of pool)add(key,ordinary/pool.length);
  if(label==='Crew')for(const [key,weight] of rareCrew)add(key,chance*weight);
 }
 return [...totals].map(([label,chance])=>({label,chance}));
}
export function openCharterPack(s,rng=Math.random,source='units',now=Date.now()){
 const f=s.fleet;if(!f||f.seq>Number.MAX_SAFE_INTEGER-2)return null;
 const cost=charterPackCost(f),banked=packStock(s,'charter');if(!['units','gems'].includes(source)||(source==='units'&&!banked&&s.units<cost))return null;
 const random=()=>Math.max(0,Math.min(1-Number.EPSILON,Number(rng())||0));
 const pick=pool=>pool[Math.floor(random()*pool.length)][0];
 const odds=charterDraws(f,now);
 const pickShip=()=>{
  let roll=random()*100;
  for(const {key,chance} of CHARTER_STARSHIP_ODDS){if(roll<chance)return key;roll-=chance;}
  return 'kingseeker';
 };
 const pickPart=r=>{
  let roll=r*100;
  for(const {key,chance} of CHARTER_PART_ODDS){if(roll<chance)return key;roll-=chance;}
  return CHARTER_PART_ODDS.at(-1).key;
 };
 const pickCrew=(r,pool)=>{
  for(const [key,weight] of rareCrew){if(r<weight)return key;r-=weight;}
  return pick(pool);
 };
 const draw=()=>{let roll=random()*100;for(const [label,chance,pool] of odds){if(roll<chance)return label==='Starship'?pickShip():label==='Crew'?pickCrew(roll/chance,pool):label==='Ship parts'?pickPart(roll/chance):CHARTER_STRUCTURE_ODDS[label]?pickStructure(label,random()*100):pick(pool);roll-=chance;}return pick(odds.at(-1)[2]);};
 const keys=f.opened===0?[pick(hulls),pick(pilots)]:[draw(),draw()];
 const boosted=hasPlanetStructure(s,'citadel'),items=keys.map((key,i)=>{
  const row=acquiredCrew(key,f.seq+i+1,boosted),kind=definitions.get(key)?.kind;
  if((kind==='crew'&&charterBoostExpiry(f,'nightclub-stamp',now))||
     (kind==='ship'&&charterBoostExpiry(f,'starship-coupon',now)))row.packBoost=true;
  return row;
 });
 if(source==='units'&&!takeBankedPack(s,'charter'))s.units-=cost;
 f.seq+=2;f.opened++;f.items.push(...items);
 grantProgressXP(s,packExperience(s,25),{awardGems:source!=='gems'});
 syncCarrierLevel(f,s.level);
 return items.map(row=>{
  const card=rowCard(row),base=charterCardDropChance(card.key);
  const label=card.kind==='crew'?'Crew':card.kind==='ship'?'Starship':card.kind==='structure'?'Carrier structures':card.kind==='planetary'?'Planetary structures':'Ship parts';
  const dropChance=base*odds.find(x=>x[0]===label)[1]/drops.find(x=>x[0]===label)[1];
  return {...card,dropChance};
 });
}
const voyageGear=common('gear');
const LEGACY_VOYAGE_GEAR_CHANCE=Object.freeze({main:.15,side:.30});
export const VOYAGE_GEAR_CHANCE=Object.freeze({main:.05,side:.10});
export function findVoyageCrewGear(f,side=false,rng=Math.random,dropRoll){
 if(!f||f.seq>=Number.MAX_SAFE_INTEGER)return null;
 const roll=dropRoll===undefined?rng():dropRoll;
 if(!Number.isFinite(roll)||roll<0||roll>=VOYAGE_GEAR_CHANCE[side?'side':'main'])return null;
 const choice=rng();
 const key=voyageGear[Math.min(voyageGear.length-1,Math.max(0,Math.floor((Number.isFinite(choice)?choice:0)*voyageGear.length)))][0];
 const duplicate=f.items.some(c=>c.key===key),id=++f.seq;
 f.items.push({id,key});
 return {...fleetItem(key,id),duplicate};
}
const FLEET_SELL_VALUES=Object.freeze({smuggler:240,bracer:225,haptic:225,danger:225,monkey:500,'relic-starship':150,rat:300,omen:750,colonizer:1500,kingseeker:3000,vesper:150,wake:175,reliquary:200});
const FLEET_TYPE_SELL=Object.freeze({crew:75,structure:250,planetary:250,part:200,gear:150});
export const charterMerchantKeys=Object.freeze([...CHARTER_COMMON_KEYS,...NEW_CHARTER_GEAR.map(c=>c.key),'hack',...crewVariants.map(x=>x[0]),...CHARTER_STARSHIP_ODDS.slice(1).map(x=>x.key),...PLANET_STRUCTURES.filter(x=>x.rarity==='Common').map(x=>planetCardKey(x.key))]);
export function grantCharterConsumable(f,key){
 if(!f||!CHARTER_CONSUMABLE_KEYS.includes(key)||!Number.isSafeInteger(f.seq+1))return null;
 const row={key,id:++f.seq};f.items.push(row);return rowCard(row);
}
export function grantCharterMerchantCard(s,key){
 const f=s.fleet;if(!f||!charterMerchantKeys.includes(key)||!Number.isSafeInteger(f.seq+1))return null;
 const row=acquiredCrew(key,++f.seq,hasPlanetStructure(s,'citadel'));f.items.push(row);return rowCard(row);
}
export function charterCardSaleValue(card){
 if(!card)return 0;
 const constructionValue=['structure','planetary'].includes(card.kind)?({Uncommon:320,Rare:500,Epic:800,Legendary:1250})[card.rarity]:
  NEW_CHARTER_PARTS.find(part=>part.key===card.key)?({Uncommon:280,Rare:440,Epic:740,Legendary:1150})[definitions.get(card.key).rarity]:undefined;
 const base=FLEET_SELL_VALUES[card.key]??constructionValue??(card.releaseGear?({Uncommon:360,Rare:700,Epic:1200,Legendary:2400}[definitions.get(card.key).rarity]):null)??(card.releaseCrew?({Rare:450,Epic:800,Legendary:1400}[definitions.get(card.key).rarity]):null)??(card.role==='Pilot'?100:FLEET_TYPE_SELL[card.kind]??0);
 return adjustedSale(Math.floor(base*(validLevel(card.lv)+9)/10*1.25**(card.ascension??0)),card);
}
export function fleetSaleValue(f,id,market,now=Date.now()){
 if(isFavoriteItem(f,id))return 0;
 const card=fleetView(f).available.find(x=>x.id===id);
 return marketSellValue(charterCardSaleValue(card),market,charterMarketKey(card),now);
}
export function fleetEquipmentSaleStack(f,id,market,now=Date.now()){
 const {available,ships}=fleetView(f),loose=available.find(c=>c.id===id);
 const copy=loose??ships.flatMap(ship=>[ship.hull,...ship.parts,...ship.crew,...ship.crew.flatMap(c=>c.gearSlots)]).find(c=>c?.id===id);
 if(!copy||copy.condition==='dead')return [];
 const isFate=['crew','ship'].includes(copy.kind);
 const spares=(isFate||['gear','part'].includes(copy.kind))?available.filter(c=>c.id!==id&&c.key===copy.key&&c.kind===copy.kind&&c.rarity===copy.rarity&&!isFavoriteItem(f,c.id)):[];
 return isFate?orderedEquipmentSales(null,loose?[loose,...spares]:spares,charterCardSaleValue):orderedEquipmentSales(isFavoriteItem(f,id)?null:loose,spares,c=>marketSellValue(charterCardSaleValue(c),market,charterMarketKey(c),now));
}
export function sellFleetEquipmentBatch(s,id,quote,now=Date.now()){
 const current=equipmentSaleQuote(fleetEquipmentSaleStack(s.fleet,id,s.marketSales,now),quote?.rows?.length);
 if(!sameEquipmentSale(current,quote)||!Number.isSafeInteger(s.units+current.value))return 0;
 const sold=new Set(current.rows.map(c=>c.id));
 const key=charterMarketKey(fleetCard(s.fleet,current.rows[0].id));
 s.fleet.items=s.fleet.items.filter(c=>!sold.has(c.id));
 s.units+=current.value;
 recordMarketSale(s,key,sold.size,now);
 return current.value;
}
export function sellFleetCard(s,id,expected,now=Date.now()){
 const f=s.fleet,worth=fleetSaleValue(f,id,s.marketSales,now);
 if(!worth||worth!==expected||!Number.isSafeInteger(s.units+worth))return 0;
 const index=f.items.findIndex(x=>x.id===id);if(index<0)return 0;
 const key=charterMarketKey(fleetCard(f,id));
 f.items.splice(index,1);s.units+=worth;recordMarketSale(s,key,1,now);return worth;
}
// Validate every staged copy before changing a berth, crew assignment or gear.
function crewGearPlan(available,crew,slots,used=new Set()){
 if(!Array.isArray(slots)||slots.length>crewGearSlotCount(crew))return null;
 const keys=new Set();
 for(const id of slots){
  if(id==null)continue;
  const gear=available.get(id);
  if(gear?.kind!=='gear'||used.has(id)||keys.has(gear.key))return null;
  keys.add(gear.key);used.add(id);
 }
 return compactSlots(slots.map(id=>id??null));
}
export function commissionShip(f,hull,ids,accountName=DEFAULT_ACCOUNT_NAME,gearByCrew={}){
 const berth=f?.carrier?.docks.find(d=>d&&d.hullId===null);if(!berth)return false;
 if(!Array.isArray(ids)||ids.length<1||ids.length>ROLES.length)return false;
 const available=new Map(fleetView(f).available.map(x=>[x.id,x]));
 if(available.get(hull)?.kind!=='ship')return false;
 const crew=ids.map(id=>available.get(id));
 if(crew.some(c=>c?.kind!=='crew'||!ROLES.includes(charterCrewRole(c)))||crew.filter(c=>c.role==='Pilot').length!==1||new Set(crew.map(charterCrewRole)).size!==crew.length)return false;
 const usedGear=new Set(),loadouts=crew.map(c=>crewGearPlan(available,c,gearByCrew[c.id]??[],usedGear));
 if(loadouts.some(x=>x===null))return false;
 const gear={};
 crew.forEach((c,i)=>storeCrewGear({gear},c.id,loadouts[i]));
 const commissionNo=(f.commissioned??f.ships.length)+1;
 if(!Number.isSafeInteger(commissionNo))return false;
 f.commissioned=commissionNo;
 f.ships.push({hull,crew:[...ids],part:null,gear,cargo:[],battleCargo:[],pendingUnits:0,unitCarry:0,morale:2,moraleAt:Date.now(),commissionNo,callSign:shipCallSign(accountName,commissionNo)});berth.hullId=hull;return true;
}

export function addShipCrew(f,hull,cardId){
 const ship=fleetView(f).ships.find(x=>x.hull.id===hull),card=fleetView(f).available.find(x=>x.id===cardId),role=charterCrewRole(card);
 if(!ship||!ROLES.includes(role)||role==='Pilot'||ship.primary[role])return false;
 return setShipCrew(f,hull,role,cardId);
}
// A crew seat can be filled once. Gear can still be changed independently.
export function setShipCrew(f,hull,role,cardId,now=Date.now(),gearSlots=[]){
 const ship=f?.ships.find(x=>x.hull===hull),extra=/^Flex:[0-3]$/.test(role)?Number(role.slice(5)):null;
 if(!ship||f.orders[hull]||ship.partyUntil>now||(shipMoraleRetirementAt(f,hull)??Infinity)<=now||(!ROLES.includes(role)&&extra===null)||cardId==null)return false;
 if(extra!==null&&extra>=shipExtraSlots(fleetCard(f,hull)))return false;
 const existing=extra!==null?flexOf(ship)[extra]:ship.crew.find(id=>!flexOf(ship).includes(id)&&charterCrewRole(fleetCard(f,id))===role);
 if(existing!=null)return false;
 const available=new Map(fleetView(f).available.map(c=>[c.id,c]));
 const card=available?.get(cardId);
 if(!charterCrewFits(card,role))return false;
 const planned=crewGearPlan(available,card,gearSlots);
 if(!planned)return false;
 ship.crew.push(card.id);storeCrewGear(ship,card.id,planned);
 if(extra!==null){
  const a=flexOf(ship).slice();while(a.length<extra)a.push(null);
  a[extra]=cardId;ship.flex=compactSlots(a);
 }
 if(card?.role==='Engineer'&&shipRepairUntil(f,hull,now)){
  tripOf(f,hull).repairUntil=Math.min(tripOf(f,hull).repairUntil,now+ENGINEER_REPAIR_MS);
 }
 return true;
}
const fittedShip=(f,id)=>f?.ships.find(ship=>ship.hull===id||partIds(ship).includes(id)||ship.crew.includes(id)||wornIds(ship).includes(id));
const upgradeable=(f,id)=>{
 const card=fleetCard(f,id),ship=fittedShip(f,id);
 return card&&card.condition!=='dead'&&card.kind!=='consumable'&&!f.ships.some(x=>x.cargo?.includes(id))&&!['structure','planetary'].includes(card.kind)&&(!ship||!f.orders[ship.hull])?card:null;
};
export function charterAscensionQuote(s,id){
 const before=upgradeable(s.fleet,id);
 if(!before||before.lv!==MAX_CHARTER_LEVEL||!ascendableKind(before.kind))return null;
 const from=ASCENSION_RARITIES.indexOf(before.rarity),to=from+1,cost=ASCENSION_COSTS[from];
 if(from<0||to>=ASCENSION_RARITIES.length||!Number.isSafeInteger(cost)||cost<=0)return null;
 const after={...fleetItem(before.key,id,before.lv,before.citadel,(before.ascension??0)+1,before.packBoost),
 ...(before.condition?{condition:before.condition}:{})};
 return {id,from,to,cost,before,after,affordable:s.units>=cost};
}
export function applyCharterAscension(s,review){
 const quote=review&&charterAscensionQuote(s,review.id);
 if(!quote?.affordable||quote.from!==review.from||quote.to!==review.to||quote.cost!==review.cost)return false;
 const row=s.fleet.items.find(x=>x.id===quote.id);
 s.units-=quote.cost;row.ascension=quote.after.ascension;delete row.upgradeDiscountUses;delete row.supernovaUses;return true;
}
export const charterUpgradeCost=lv=>125+55*(lv-1);
export function charterCardUpgradeCost(f,card,lv=card.lv){
 const row=f.items.find(x=>x.id===card.id);
 const n=row?.upgradeDiscountUses??0,factor=card.kind==='ship'?.8:card.kind==='crew'?.9:1;
 const cost=charterUpgradeCost(lv);
 const supernova=card.kind==='crew'?(row?.supernovaUses??0):0;
 const dust=card.kind==='crew'?(row?.dustUses??0):0;
 return n||supernova||dust?Math.max(1,Math.ceil(cost*factor**n*.8**supernova*.6**dust-1e-9)):cost;
}
export function charterUpgradeQuote(s,id,max=false){
 const card=upgradeable(s.fleet,id);if(!card)return null;
 const from=card.lv,priceAt=lv=>charterCardUpgradeCost(s.fleet,card,lv);
 if(max===UPGRADE_BATCH)return {id,max,from,...exactTenQuote(from,MAX_CHARTER_LEVEL,s.units,priceAt)};
 let to=from,cost=0;
 while(to<MAX_CHARTER_LEVEL&&(max||to===from)){
  const price=priceAt(to);if(cost+price>s.units)break;
  to++;cost+=price;
 }
 return {id,max,from,to,cost};
}
export function upgradeCharterCard(s,id,review=null){
 const quote=charterUpgradeQuote(s,id,review?.max??false);
 if(!quote||quote.from===quote.to||
  (review&&(review.id!==id||review.from!==quote.from||review.to!==quote.to||review.cost!==quote.cost)))return false;
 s.units-=quote.cost;s.fleet.items.find(x=>x.id===id).lv=quote.to;return true;
}
export function charterFusePlan(f,id,limit=Infinity){
 const card=upgradeable(f,id);
 if(!card)return {card:null,spares:[],level:0};
 const donors=card.lv<MAX_CHARTER_LEVEL?fleetView(f).available.filter(c=>c.key===card.key&&c.rarity===card.rarity&&c.id!==id&&c.lv<MAX_CHARTER_LEVEL&&!isFavoriteItem(f,c.id)):[];
 const {spares,level}=levelFusionPlan(card,donors,MAX_CHARTER_LEVEL,limit===1?1:Infinity);
 return {card,spares,level,saleAfter:fusionValue(charterCardSaleValue,card,spares)};
}
export function fuseCharterCard(f,id,limit,expected){
 const {card,spares,level,saleAfter}=charterFusePlan(f,id,limit);
 if(!spares.length||!Array.isArray(expected)||expected.length!==spares.length||spares.some((c,i)=>c.id!==expected[i]))return false;
 const consumed=new Set(expected);
 f.items=f.items.filter(x=>!consumed.has(x.id));
 const row=f.items.find(x=>x.id===id);row.lv=level;row.saleAdjustment=fusedSaleAdjustment(saleAfter,level,card,charterCardSaleValue);
 return true;
}
export function fitShipCard(f,hull,memberId,cardId,slot=0){
 const ship=f.ships.find(x=>x.hull===hull),crew=memberId===null?null:fleetCard(f,memberId);
 if(!ship||f.orders[hull]||ship.partyUntil>Date.now()||!Number.isInteger(slot)||slot<0||
  (memberId===null&&slot>shipExtraSlots(fleetCard(f,hull)))||
  (memberId!==null&&(!Number.isInteger(slot)||slot<0||slot>=crewGearSlotCount(crew)||!ship.crew.includes(memberId)||crew.condition==='dead')))return false;
 const slots=gearSlotsOf(ship,memberId).slice(),previous=memberId===null?(slot===0?ship.part:ship.extraParts?.[slot-1]):slots[slot];
 if((previous??null)===cardId||memberId===null&&(previous!=null||cardId==null))return false;
 const kind=memberId===null?'part':'gear';
 const candidate=cardId!==null&&fleetView(f).available.find(x=>x.id===cardId&&x.kind===kind);
 if(cardId!==null&&!candidate)return false;
 if(memberId===null){
  if(slot===0)ship.part=cardId;
  else{const a=(ship.extraParts??[]).slice();while(a.length<slot-1)a.push(null);a[slot-1]=cardId;ship.extraParts=compactSlots(a);}
  if(f.activeHull!==hull&&!f.orders[hull]&&cargoCount(ship)>=cargoCapacity(f,hull))returnShip(f,hull);
 }else{
  if(candidate&&slots.some((id,i)=>i!==slot&&fleetCard(f,id)?.key===candidate.key))return false;
  while(slots.length<slot)slots.push(null);
  slots[slot]=cardId;storeCrewGear(ship,memberId,slots);
 }
 return true;
}
export function setCarrierStructure(f,index,cardId){
 if(!Number.isInteger(index)||index<0||index>=f.carrier.docks.length||f.carrier.docks[index]||f.carrier.installations[index]||f.carrier.structureUpgradeJobs?.[index])return false;
 const old=f.carrier.structures[index];
 if(cardId===null){if(!old)return false;delete f.carrier.structures[index];delete f.carrier.structureLevels[index];return true;}
 const card=fleetView(f).available.find(x=>x.id===cardId&&x.kind==='structure');
 if(old||!card)return false;
 if(card.key==='starship-dock'){
  const assigned=new Set(f.carrier.docks.filter(Boolean).map(d=>d.hullId));
  f.carrier.docks[index]={hullId:f.ships.find(ship=>!assigned.has(ship.hull))?.hull??null};
  f.items=f.items.filter(x=>x.id!==cardId);
 }else f.carrier.structures[index]=cardId;
 return true;
}
export function voyageStats(f,hull=f.activeHull,now=Date.now()){
 const out={navigation:0,salvage:0,survey:0,recon:0},ship=byHull(f,hull);
 if(!ship)return out;
 const structures=Object.keys(f.carrier.structures??{}).map(i=>carrierStructure(f,Number(i)));
 const addStats=(card,factor=1)=>{for(const [key,val] of Object.entries(card?.stats??{}))out[key]=(out[key]??0)+val*factor;};
 for(const card of [...[ship.part,...(ship.extraParts??[])].slice(0,1+shipExtraSlots(fleetCard(f,hull))).map(id=>fleetCard(f,id)),...structures])addStats(card);
 for(const id of ship.crew){
  const crew=fleetCard(f,id);if(!crew||crew.condition==='dead')continue;
  const factor=crewStatScale(f,id,now);addStats(crew,factor);
  for(const gearId of gearSlotsOf(ship,id).slice(0,crewGearSlotCount(crew)))if(gearId!=null)addStats(fleetCard(f,gearId),factor);
 }
 out.salvage+=2*(f.carrier.level-1);
 const berth=f.carrier.docks.find(d=>d?.hullId===hull);
 if(berth)out.salvage+=dockOutput(validLevel(berth.lv));
 for(const k of Object.keys(out))out[k]=Math.min(out[k],k==='recon'?25:k==='sideSalvage'?100:60);
 return out;
}
function normalizeCarrier(value,ships){
 const carrier=newCarrier(false),hulls=new Set(ships.map(ship=>ship.hull)),assigned=new Set();
 if(Number.isSafeInteger(value?.level))carrier.level=Math.max(1,Math.min(CARRIER_MAX_LEVEL,value.level));
 carrier.expansionTier=expansionTier(value);
 const size=expansionCapacity(carrier.expansionTier),job=value?.expansionJob;
 carrier.docks=Array(size).fill(null);
 if(job&&job.from===carrier.expansionTier&&job.to===job.from+1&&job.to<=CARRIER_EXPANSION_MAX_TIER&&
  validTime(job.startedAt)&&validTime(job.readyAt)&&job.readyAt-job.startedAt===CARRIER_EXPANSION_MS)
  carrier.expansionJob={from:job.from,to:job.to,startedAt:job.startedAt,readyAt:job.readyAt};
 // Older saves did not have a grid. Give their existing ships complimentary
 // berths where possible; additional ships remain usable in overflow.
 if(!value||!Array.isArray(value.docks)){
  for(let i=0;i<Math.min(size,ships.length);i++)carrier.docks[i]={hullId:ships[i].hull};
  if(!carrier.docks.some(Boolean))carrier.docks[0]={hullId:null};
  return carrier;
 }
 for(let i=0;i<size;i++){
  const d=value.docks[i];if(!d||typeof d!=='object'||Array.isArray(d))continue;
  const hullId=hulls.has(d.hullId)&&!assigned.has(d.hullId)?d.hullId:null;
  if(hullId!==null)assigned.add(hullId);
  const lv=validLevel(d.lv);carrier.docks[i]={hullId,...(lv>1?{lv}:{})};
 }
 if(value.starterGranted!==true&&!carrier.docks.some(Boolean)){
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
export const CARRIER_INSTALL_MS=60000;
const dockOutput=lv=>Math.ceil((lv-1)/3);
export function carrierStructure(f,index,atLevel=null){
 const dock=f.carrier.docks[index];
 const card=dock?fleetItem('starship-dock',null):fleetCard(f,f.carrier.structures[index]);
 if(!card)return null;
 const lv=validLevel(atLevel??dock?.lv??f.carrier.structureLevels[index]);
 const stats=card.stats&&Object.fromEntries(Object.entries(card.stats).map(([k,v])=>[k,v+Math.ceil((lv-1)/3)]));
 return {...card,lv,stats,output:dock?dockOutput(lv):null};
}
export function beginCarrierInstallation(f,index,cardId,now=Date.now()){
 if(!validTime(now)||now>Number.MAX_SAFE_INTEGER-CARRIER_INSTALL_MS||!Number.isInteger(index)||index<0||index>=f.carrier.docks.length)return false;
 const carrier=f.carrier;
 if(carrier.docks[index]||carrier.structures[index]||carrier.installations[index]||!fleetView(f).available.some(c=>c.id===cardId&&c.kind==='structure'))return false;
 carrier.installations[index]={cardId,readyAt:now+CARRIER_INSTALL_MS};
 return true;
}
export function settleCarrierInstallations(f,now=Date.now()){
 const completed=[];
 if(!validTime(now))return completed;
 for(const [i,job] of Object.entries(f.carrier.installations)){
  if(now<job.readyAt)continue;
  delete f.carrier.installations[i];
  if(setCarrierStructure(f,Number(i),job.cardId))completed.push(Number(i));
 }
 return completed;
}
export const CARRIER_STRUCTURE_LEVEL_MS=600_000;
const structureUpgradeCost=lv=>200+75*(lv-1);
const structureWorth=lv=>250+(lv-1)*200+75*(lv-1)*(lv-2)/2;
export function carrierUpgradePlan(s,index,max=false){
 const card=carrierStructure(s.fleet,index);
 if(!card||s.fleet.carrier.structureUpgradeJobs?.[index])return null;
 if(max===UPGRADE_BATCH){
  const {to,cost,batchCost}=exactTenQuote(card.lv,MAX_CHARTER_LEVEL,s.units,structureUpgradeCost);
  return {from:card.lv,level:to,cost,batchCost};
 }
 let level=card.lv,cost=0;
 while(level<MAX_CHARTER_LEVEL&&cost+structureUpgradeCost(level)<=s.units){
  cost+=structureUpgradeCost(level++);
  if(!max)break;
 }
 return {from:card.lv,level,cost,price:card.lv<MAX_CHARTER_LEVEL?structureUpgradeCost(card.lv):null};
}
export function upgradeCarrierStructure(s,index,max,expected,now=Date.now()){
 const card=carrierStructure(s.fleet,index);
 if(!card||!expected||!validTime(now)||s.fleet.carrier.structureUpgradeJobs?.[index]||expected.from!==card.lv||!Number.isSafeInteger(expected.level)||expected.level<=card.lv||expected.level>MAX_CHARTER_LEVEL||(max===UPGRADE_BATCH?expected.level!==card.lv+UPGRADE_BATCH:!max&&expected.level!==card.lv+1))return false;
 let cost=0;
 for(let lv=card.lv;lv<expected.level;lv++)cost+=structureUpgradeCost(lv);
 const readyAt=now+(expected.level-card.lv)*CARRIER_STRUCTURE_LEVEL_MS;
 if(cost!==expected.cost||s.units<cost||!validTime(readyAt))return false;
 s.units-=cost;
 const carrier=s.fleet.carrier;
 (carrier.structureUpgradeJobs??={})[index]={from:card.lv,to:expected.level,cardId:carrier.docks[index]?null:carrier.structures[index],startedAt:now,readyAt};
 return true;
}
function validStructureUpgrade(f,index,job){
 const c=f.carrier,card=carrierStructure(f,index);
 return Boolean(card&&job&&job.cardId===(c.docks[index]?null:c.structures[index])&&job.from===card.lv&&Number.isInteger(job.to)&&job.to>job.from&&job.to<=MAX_CHARTER_LEVEL&&
  validTime(job.startedAt)&&validTime(job.readyAt)&&job.readyAt-job.startedAt===(job.to-job.from)*CARRIER_STRUCTURE_LEVEL_MS);
}
function completeStructureUpgrade(f,index,job){
 if(!validStructureUpgrade(f,index,job))return false;
 const c=f.carrier;
 if(c.docks[index])c.docks[index].lv=job.to;
 else c.structureLevels[index]=job.to;
 delete c.structureUpgradeJobs[index];
 return true;
}
export function settleCarrierStructureUpgrades(f,now=Date.now()){
 if(!validTime(now))return [];
 const finished=[];
 for(const [key,job] of Object.entries(f?.carrier?.structureUpgradeJobs??{}).sort((a,b)=>a[1].readyAt-b[1].readyAt)){
  if(job.readyAt<=now&&completeStructureUpgrade(f,Number(key),job))finished.push(Number(key));
 }
 return finished;
}
export function skipCarrierStructureUpgrade(f,index,expectedJob,now=Date.now()){
 const job=f?.carrier?.structureUpgradeJobs?.[index];
 return Boolean(job&&expectedJob&&validTime(now)&&now<job.readyAt&&
  ['from','to','cardId','startedAt','readyAt'].every(k=>job[k]===expectedJob[k])&&completeStructureUpgrade(f,index,job));
}
export function carrierSalvagePlan(f,index){
 const card=carrierStructure(f,index);if(!card)return null;
 const dock=f.carrier.docks[index],hull=dock?.hullId??null;
 const next=hull===null?-1:f.carrier.docks.findIndex(d=>d?.hullId===null);
 const worth=structureWorth(card.lv);
 return {worth,refund:Math.floor(worth/2),hull,next,canDestroy:!f.carrier.structureUpgradeJobs?.[index]&&(hull===null||next>=0)};
}
export function destroyCarrierStructure(s,index,expected){
 const f=s.fleet,plan=carrierSalvagePlan(f,index);
 if(!plan?.canDestroy||!expected||!Object.keys(plan).every(k=>expected[k]===plan[k])||!Number.isSafeInteger(s.units+plan.refund))return 0;
 const destroyed=carrierStructure(f,index);
 archiveFate(f,destroyed,'Destroyed');
 if(f.carrier.docks[index]){
  if(plan.next>=0)f.carrier.docks[plan.next].hullId=plan.hull;
  f.carrier.docks[index]=null;
 }else{
  const id=f.carrier.structures[index];delete f.carrier.structures[index];delete f.carrier.structureLevels[index];
  f.items=f.items.filter(x=>x.id!==id);
 }
 s.units+=plan.refund;return plan.refund;
}
export function carrierView(f){
 const ships=fleetView(f).ships,byHull=new Map(ships.map(ship=>[ship.hull.id,ship])),assigned=new Set();
 const stateOf=ship=>f.orders?.[ship.hull.id]?'reserved':'docked';
 const plots=f.carrier.docks.map((dock,index)=>{
  const id=f.carrier.structures[index],job=f.carrier.installations[index],upgradeJob=f.carrier.structureUpgradeJobs?.[index];
  if(job)return {index,dock:null,ship:null,structure:null,job,installing:fleetCard(f,job.cardId),state:'installing'};
  if(id)return {index,dock:null,ship:null,structure:carrierStructure(f,index),state:'structure',...(upgradeJob&&{upgradeJob})};
  const ship=byHull.get(dock?.hullId)??null;
  if(ship)assigned.add(ship.hull.id);
  return {index,dock:dock?{...dock}:null,ship,state:!dock?'empty':!ship?'open':stateOf(ship),...(upgradeJob&&{upgradeJob})};
 });
 const overflow=ships.filter(ship=>!assigned.has(ship.hull.id)).map(ship=>({ship,state:stateOf(ship)}));
 return {level:f.carrier.level,expansion:carrierExpansionQuote(f),plots,overflow};
}

export const PASSIVE_EXPEDITION_MS=120_000;
const shipPassivePeriod=(f,hull)=>Math.round(PASSIVE_EXPEDITION_MS/(1+(starshipPerks(f,hull).jumpSpeed??0)/100));
export const PASSIVE_MAX_CYCLES=720; // Twenty-four hours of unattended catch-up per ship.
export const PASSIVE_REWARD=Object.freeze({units:600,xp:3}); // 40× the original Units, without accelerating galaxy unlocks.
const safeAdd=(n,count)=>Math.min(Number.MAX_SAFE_INTEGER,(n??0)+count);
function readCounts(raw){
 return Object.fromEntries(Object.keys(raw??{}).filter(id=>galaxyMeta(id)&&Number.isSafeInteger(raw?.[id])&&raw[id]>0).map(id=>[id,raw[id]]));
}
const validTime=t=>Number.isSafeInteger(t)&&t>=0;
export function activeStarship(f){
 return f?.activeHull==null?null:fleetView(f).ships.find(ship=>ship.hull?.id===f.activeHull)??null;
}
export const shipHasPilot=(f,hull)=>Boolean(f?.ships.find(x=>x.hull===hull)?.crew.some(id=>{
 const c=fleetCard(f,id);return c?.role==='Pilot'&&c.condition!=='dead';
}));
export function equipStarship(f,hull,now=Date.now()){
 if(!f||hull===f.activeHull)return false;
 if(hull!==null&&(!shipHasPilot(f,hull)||f.orders?.[hull]||shipRepairUntil(f,hull,now)||shipLogistics(f,hull,now)?.partyUntil))return false;
 if(f.activeHull!==null)returnShip(f,f.activeHull);
 f.activeHull=hull;
 if(hull!==null){const equipped=byHull(f,hull);equipped.cargo=(equipped.cargo??[]).filter(id=>fleetCard(f,id)?.bandit);equipped.battleCargo=[];}
 return true;
}
export function orderSpareShip(f,hull,galaxy,now){
 if(!f||f.activeHull===hull||!shipHasPilot(f,hull)||shipRepairUntil(f,hull,now)||shipLogistics(f,hull,now)?.partyUntil||!galaxyMeta(galaxy)||!validTime(now)||f.orders[hull]?.galaxy===galaxy)return false;
 f.orders[hull]={galaxy,at:now};return true;
}
export function releaseSpareShip(f,hull){
 if(!f?.orders?.[hull])return false;
 returnShip(f,hull);return true;
}
export function starshipStatus(f,hull,now=Date.now()){
 const idle={state:'idle',label:'At carrier',galaxy:null,explored:0,nextAt:null,progress:0};
 const party=shipLogistics(f,hull,now)?.partyUntil;
 if(party)return {...idle,state:'party',label:'Crew party · '+Math.ceil((party-now)/1000)+'s',nextAt:party};
 const until=shipRepairUntil(f,hull,now),assigned=f?.orders?.[hull]?.galaxy??null;
 if(until)return {...idle,state:'repair',label:'Repairing · '+Math.ceil((until-now)/1000)+'s',nextAt:until,galaxy:assigned,explored:assigned?(f.shipExplored?.[hull]?.[assigned]??0):0};
 if(f?.activeHull===hull)return {...idle,state:'active',label:'Active starship'};
 const order=f?.orders?.[hull];if(!order)return idle;
 const period=shipPassivePeriod(f,hull);
 const progress=(Math.max(0,(validTime(now)?now:order.at)-order.at)%period)/period;
 const state=progress<.45?'exploring':progress<.80?'battling':'surveying';
 const label={exploring:'Exploring',battling:'Battling',surveying:'Charting the system'}[state];
 return {state,label,galaxy:order.galaxy,explored:f.shipExplored?.[hull]?.[order.galaxy]??0,nextAt:order.at+period,progress};
}
export function settleSpareShips(f,now,galaxyAllowed,onSettlement,rng){
 let explored=0;if(!f||!validTime(now))return explored;
 for(const [hull,order] of Object.entries(f.orders??{})){
  const id=Number(hull);
  if(id===f.activeHull||!galaxyAllowed(order.galaxy)||!shipHasPilot(f,id))continue;
  const period=shipPassivePeriod(f,id);
  const end=Math.min(now,shipMoraleRetirementAt(f,id)??now);
  // A dispatched ship waits out repairs in place; the assignment survives.
  order.at=Math.max(order.at,f.jumpStatus[id]?.repairUntil??0);
  const elapsed=Math.floor((end-order.at)/period);
  if(elapsed<1)continue;
  let count=0;
  const cap=Math.min(elapsed,Math.floor(PASSIVE_MAX_CYCLES*PASSIVE_EXPEDITION_MS/period));
  if(elapsed>cap)order.at+=(elapsed-cap)*period;
  while(count<cap&&order.at+period<=end){
   const moment=order.at+period;
   const fault=rng?checkMechanicalFailure(f,Number(hull),rng(),moment):null;
   if(fault&&!fault.onboard){order.at=fault.until;continue;}
   order.at=moment+(fault?ENGINEER_REPAIR_MS:0);
   count++;
   onSettlement?.(1,id,moment);
   if(rng&&cargoCount(byHull(f,id))<cargoCapacity(f,id)){
    const scanner=voyageStats(f,id,moment);
    const sideChance=Math.min(.90,.30+((scanner.recon??0)+(scanner.sideChance??0))/100);
    if(shipHasHack(f,id)&&cargoCapacity(f,id)-cargoCount(byHull(f,id))>=4&&rng()<sideChance&&rng()<.01)grantDerelictCache(f,id,rng,moment);
    else findShipCargo(f,id,false,rng);
   }
   if(!f.orders[hull])break;
  }
  if(!count)continue;
  const perShip=(f.shipExplored[hull]??={});
  perShip[order.galaxy]=safeAdd(perShip[order.galaxy],count);
  f.passiveExplored[order.galaxy]=safeAdd(f.passiveExplored[order.galaxy],count);
  explored+=count;
 }
 return explored;
}

const tripOf=(f,hull)=>f.jumpStatus[hull]??={failedAt:0,journal:0,repairUntil:0};
export const ENGINEER_REPAIR_MS=5000,CARRIER_REPAIR_MS=10*60_000,MECHANICAL_FAILURE_CHANCE=.10;
export function shipRepairUntil(f,hull,now=Date.now()){
 const until=f?.jumpStatus?.[hull]?.repairUntil??0;
 if(until<=now)return 0;
 if(hull===f.activeHull&&livingRole(f,byHull(f,hull),'Engineer'))return 0;
 return until;
}
const livingRole=(f,ship,role)=>ship?.crew.some(id=>{
 const crew=fleetCard(f,id);return crew?.condition!=='dead'&&crew?.role===role;
});
export function checkMechanicalFailure(f,hull,roll=Math.random(),now=Date.now()){
 const ship=f?.ships.find(x=>x.hull===hull);
 if(!ship||shipRepairUntil(f,hull,now))return null;
 const card=fleetCard(f,hull);
 const boost=card?.packBoost||shipVariants[card?.key]?.scale?Math.max(0,card.base.reliability-fleetItem('relic-starship',hull,card.lv).base.reliability)/100:0;
 if(roll>=MECHANICAL_FAILURE_CHANCE-banditBonuses(f,hull).reliability/100-boost)return null;
 const onboard=livingRole(f,ship,'Engineer'),trip=tripOf(f,hull);
 trip.failedAt=now;
 // An engineer on your active ship resolves the fault before it can interrupt arrival.
 trip.repairUntil=onboard&&hull===f.activeHull?0:now+(onboard?ENGINEER_REPAIR_MS:CARRIER_REPAIR_MS);
 if(!onboard&&!f.orders[hull])returnShip(f,hull);
 else if(f.orders[hull])f.orders[hull].at=Math.max(f.orders[hull].at,trip.repairUntil);
 return {onboard,until:trip.repairUntil};
}
export function charterJumpStatus(f,now=Date.now()){
 const ship=activeStarship(f);
 if(!ship)return {fault:false,navigation:0,sideChance:0,journal:0,scanner:30};
 const trip=f.jumpStatus[ship.hull.id],stats=voyageStats(f);
 const journalBoost=Math.max(0,...ship.crew.filter(c=>c.condition!=='dead').flatMap(c=>c.gearSlots.map(g=>g?.perks?.journalChance??0))),journal=journalBoost?(trip?.journal??0):0;
 return {fault:Boolean(shipRepairUntil(f,ship.hull.id,now)),journal,scanner:ship.hull.base?.scanner??30,
  navigation:(ship.hull.base?.travel??100)-100+stats.navigation, jumpSpeed:starshipPerks(f,ship.hull.id).jumpSpeed??0,
  sideChance:(stats.sideChance??0)+(journal?journalBoost:0)};
}
export const RETIRE_UNITS_PER_VOYAGE=100;
export function recordShipExpedition(f,hull,galaxy){
 if(!byHull(f,hull)||!galaxyMeta(galaxy))return;
 // Reuse the existing per-ship history so an older reader preserves these counts.
 const counts=(f.shipExplored[hull]??={});
 counts[galaxy]=safeAdd(counts[galaxy],1);
}
export function shipSuccessfulExpeditions(f,hull){
 const ship=byHull(f,hull);if(!ship)return 0;
 return Object.values(f.shipExplored?.[hull]??{}).reduce((sum,n)=>safeAdd(sum,n),0);
}
export function shipRetirementLoadout(f,hull,now=Date.now()){
 const ship=byHull(f,hull);
 if(!ship||f.activeHull===hull||f.orders[hull]||ship.partyUntil>now||shipRepairUntil(f,hull,now))return null;
 const ids=[...new Set([hull,...ship.crew,...partIds(ship),...wornIds(ship),...(ship.cargo??[])])];
 const cards=ids.map(id=>fleetCard(f,id));
 if(cards.some(c=>!c))return null;
 return {hull,callSign:ship.callSign,cards,godCargo:[...new Set(ship.battleCargo??[])],
  expeditions:shipSuccessfulExpeditions(f,hull),unclaimed:ship.pendingUnits??0};
}
export function removeRetiredShip(f,plan){
 const hull=plan.hull,ship=byHull(f,hull),ids=new Set(plan.cards.map(c=>c.id));
 for(const c of plan.cards)if(c.condition==='dead'&&ship.crew.includes(c.id))archiveFate(f,c,'Laid to rest');
 f.ships=f.ships.filter(row=>row!==ship);f.items=f.items.filter(row=>!ids.has(row.id));
 for(const dock of f.carrier.docks)if(dock?.hullId===hull)dock.hullId=null;
 for(const map of [f.orders,f.shipExplored,f.jumpStatus,f.passiveCarry])delete map[hull];
}
export function recordCharterArrival(f){
 const ship=activeStarship(f);if(!ship)return;
 const trip=tripOf(f,ship.hull.id);
 if(trip.journal)trip.journal--;
}
export function recordCharterVictory(f,hull=f.activeHull){
 const ship=fleetView(f).ships.find(ship=>ship.hull.id===hull);
 if(ship?.crew.some(c=>c.condition!=='dead'&&c.gearSlots.some(g=>g?.key==='signal-journal')))tripOf(f,ship.hull.id).journal=2;
}
export function settleCrewCasualties(f,hull,fighters){
 const ship=f.ships.find(x=>x.hull===hull);
 if(!ship)return [];
 const field=fighters.filter(u=>u.crewId&&ship.crew.includes(u.crewId));
 if(!field.length)return [];
 const medic=field.find(u=>u.crewRole==='Medic'&&u.cur>0)??field.find(u=>u.crewRole==='Medic');
 const wipe=field.every(u=>u.cur<=0)||Boolean(medic&&medic.cur<=0&&field.every(u=>u.cur<=0||fleetCard(f,u.crewId)?.condition==='wounded'));
 const medicDied=Boolean(medic&&medic.cur<=0&&(wipe||fleetCard(f,medic.crewId)?.condition==='wounded'))||
   (!medic?.cur&&ship.crew.some(id=>{const c=fleetCard(f,id);return c?.role==='Medic'&&c.condition==='dead';}));
 let losses=[];
 for(const u of field){
  const row=f.items.find(c=>c.id===u.crewId),old=row?.condition;
  if(!row||old==='dead')continue;
  if(wipe||u.cur<=0){
   if(wipe||medicDied||(!medic?.cur&&old==='wounded'))row.condition='dead';
   else if(medic?.cur>0)delete row.condition;
   else row.condition='wounded';
  }else if(medic?.cur>0)delete row.condition;
  if(row.condition!==old||u.cur<=0)losses.push({name:u.name,condition:row.condition??'recovered'});
 }
 const deaths=losses.filter(c=>c.condition==='dead').length;
 if(deaths){
  const now=Date.now();setShipMorale(ship,Math.max(0,moraleAt(ship,now)-deaths),now);
 }
 // A total wipe loses cargo; only surviving crews can unload.
 if(!shipHasPilot(f,hull)&&ship.crew.some(id=>fleetCard(f,id)?.condition!=='dead'))returnShip(f,hull);
 return losses;
}
export const LAY_TO_REST_XP=50;
export function layCrewToRest(f,hull,id){
 const ship=f.ships.find(x=>x.hull===hull);
 if(!ship?.crew.includes(id)||f.activeHull===hull||f.orders[hull]||fleetCard(f,id)?.condition!=='dead')return false;
 archiveFate(f,fleetCard(f,id),'Laid to rest');
 ship.crew=ship.crew.filter(x=>x!==id);ship.flex=compactSlots(flexOf(ship).map(x=>x===id?null:x));delete ship.gear[id];
 f.items=f.items.filter(c=>c.id!==id);
 for(const row of f.items)if(ship.crew.includes(row.id)&&row.condition!=='dead')row.lv=Math.min(MAX_CHARTER_LEVEL,validLevel(row.lv)+1);
 return true;
}

function archiveFate(f,card,reason){
 if(card)(f.memorial??=[]).push({key:card.key,id:Number.isSafeInteger(card.id)?card.id:0,lv:card.lv,reason,...(card.ascension?{ascension:card.ascension}:{}),...(card.citadel?{citadel:true}:{}),...(card.packBoost?{packBoost:true}:{})});
}
export function memorialFates(f){
 const aboard=f.items.filter(row=>row.condition==='dead').map(row=>({...fleetCard(f,row.id),reason:'DEAD'}));
 return [...aboard,...(f.memorial??[]).slice().reverse().map(row=>({
  ...(row.kind==='god-item'?{...row,name:itemById.get(row.key)?.name??'Item'}:rowCard(row)),reason:row.reason
 }))];
}
export function destroyLostStarship(f,hull,{primaryDefeat=false,godCargo=[]}={}){
 const ship=f.ships.find(x=>x.hull===hull);
 if(!ship||(!primaryDefeat&&(!ship.crew.length||ship.crew.some(id=>fleetCard(f,id)?.condition!=='dead')))||(primaryDefeat&&f.activeHull!==hull))return null;
 const embarked=new Set(ship.battleCargo??[]);
 for(const item of godCargo)if(embarked.delete(item.id)&&itemById.has(item.slug)){
  (f.memorial??=[]).push({kind:'god-item',id:item.id,key:item.slug,lv:validLevel(item.lv),reason:'Lost'});
 }
 const ids=new Set([hull,...partIds(ship),...ship.crew,...(ship.cargo??[]),...wornIds(ship)].filter(id=>id!=null));
 for(const id of ids)archiveFate(f,fleetCard(f,id),id===hull?'Destroyed':ship.crew.includes(id)?'DEAD':'Lost');
 f.bankedUnits=safeAdd(f.bankedUnits,ship.pendingUnits??0);
 f.items=f.items.filter(row=>!ids.has(row.id));
 f.ships=f.ships.filter(x=>x!==ship);
 const berth=f.carrier.docks.find(d=>d?.hullId===hull);if(berth)berth.hullId=null;
 if(f.activeHull===hull)f.activeHull=null;
 delete f.orders[hull];delete f.jumpStatus[hull];delete f.passiveCarry[hull];
 return ship.callSign;
}

export const SHIP_MORALE=Object.freeze(['Distraught','Unhappy','Neutral','Content','Motivated']);
export const MORALE_TICK_MS=3600000, MARACA_PARTY_MS=60000;
export const MORALE_RETIRE_MS=24*MORALE_TICK_MS;
const byHull=(f,hull)=>f?.ships.find(x=>x.hull===hull);
function cycledMoraleAt(ship,now){
 const mood=ship.morale??2,from=ship.moraleAt??Math.floor(now/MORALE_TICK_MS)*MORALE_TICK_MS;
 const steps=Math.max(0,Math.floor((now-from)/MORALE_TICK_MS));
 if(!steps)return mood;
 const direction=ship.hull%2?1:2;
 return ((Math.max(1,Math.min(3,mood))-1+(steps%3)*direction)%3)+1;
}
// Distraught crews need deliberate recovery. The ordinary hourly variation remains
// unchanged above minimum morale. Repeated casualties cannot restart the deadline.
function moraleAt(ship,now){
 return ship.morale===0?0:cycledMoraleAt(ship,now);
}
function setShipMorale(ship,mood,now){
 if(mood===0){
  if(ship.morale!==0||!validTime(ship.distraughtSince))ship.distraughtSince=ship.morale===0&&validTime(ship.moraleAt)?Math.min(ship.moraleAt,now):now;
 }else delete ship.distraughtSince;
 ship.morale=mood;ship.moraleAt=now;
}
export function shipMoraleRetirementAt(f,hull){
 const ship=byHull(f,hull);
 if(ship?.morale!==0||!ship.crew.some(id=>{const card=fleetCard(f,id);return card&&card.condition!=='dead';}))return null;
 const since=validTime(ship.distraughtSince)?ship.distraughtSince:ship.moraleAt;
 return validTime(since)&&Number.isSafeInteger(since+MORALE_RETIRE_MS)?since+MORALE_RETIRE_MS:null;
}
// Retiring is not dying or selling the hull. Return gear/cargo to inventory,
// preserve the berth, ship, history and claimable Units, and retain dead crew.
export function settleMoraleRetirements(f,now=Date.now(),{deferHull=null}={}){
 const retired=[];
 if(!f||!validTime(now))return retired;
 for(const ship of f.ships){
  if(ship.hull===deferHull)continue;
  const deadline=shipMoraleRetirementAt(f,ship.hull);
  if(deadline===null||deadline>now)continue;
  const living=ship.crew.map(id=>fleetCard(f,id)).filter(c=>c&&c.condition!=='dead');
  if(!living.length)continue;
  const ids=new Set(living.map(c=>c.id));
  for(const crew of living){archiveFate(f,crew,'Retired');delete ship.gear[crew.id];}
  ship.crew=ship.crew.filter(id=>!ids.has(id));
  ship.flex=compactSlots(flexOf(ship).map(id=>ids.has(id)?null:id));
  f.items=f.items.filter(row=>!ids.has(row.id));
  // returnShip unloads cargo without deleting the cards or God items.
  returnShip(f,ship.hull);
  delete f.jumpStatus[ship.hull];delete f.passiveCarry[ship.hull];
  delete ship.partyUntil;delete ship.partyStacks;delete ship.partyMoraleApplied;
  setShipMorale(ship,2,now);
  retired.push({hull:ship.hull,callSign:ship.callSign,names:living.map(c=>c.name),at:deadline});
 }
 return retired;
}
export function banditBonuses(f,hull){
 const sum={health:0,attack:0,armor:0,cargo:0,reliability:0};
 for(const id of byHull(f,hull)?.crew??[]){
  const card=fleetCard(f,id);if(!card?.bandit||card.condition==='dead')continue;
  for(const key of Object.keys(sum))sum[key]+=card.aura?.[key]??0;
 }
 return {...sum,health:Math.min(50,sum.health),attack:Math.min(35,sum.attack),armor:Math.min(25,sum.armor),reliability:Math.min(8,sum.reliability)};
}
export function collectBandit(f,hull,key,{returnIfFull=false,citadel=false}={}){
 const ship=byHull(f,hull);
 if(!ship||!banditByKey.has(key)||f.seq>=Number.MAX_SAFE_INTEGER)return null;
 const docked=f.activeHull!==hull&&!f.orders[hull],full=cargoCount(ship)>=cargoCapacity(f,hull);
 if(!docked&&full&&!returnIfFull)return null;
 if(!docked&&full)returnShip(f,hull);
 const id=++f.seq;f.items.push(acquiredCrew(key,id,citadel));
 if(!docked&&!full)(ship.cargo??=[]).push(id);
 return {recruit:fleetCard(f,id),inCargo:!docked&&!full,returned:!docked&&full};
}
export function cargoCapacity(f,hull){
 const ship=byHull(f,hull);
 return ship?(fleetCard(f,hull)?.base?.cargo??baseShipCargo(1))+partIds(ship).reduce((n,id)=>n+(fleetCard(f,id)?.perks?.cargoSlots??0),0)+banditBonuses(f,hull).cargo:0;
}
export function shipLogistics(f,hull,now=Date.now()){
 const ship=byHull(f,hull);if(!ship)return null;
 const mood=moraleAt(ship,now);
 return {mood,morale:SHIP_MORALE[mood],retireAt:shipMoraleRetirementAt(f,hull),multiplier:mood===4?2:mood===0?.5:1,
  cargo:(ship.cargo??[]).map(id=>fleetCard(f,id)).filter(Boolean),battleCargo:ship.battleCargo??[],capacity:cargoCapacity(f,hull),pendingUnits:ship.pendingUnits??0,
  partyUntil:ship.partyUntil>now?ship.partyUntil:0};
}
export function returnShip(f,hull){
 const ship=byHull(f,hull);if(!ship)return false;
 if(f.activeHull===hull)f.activeHull=null;
 delete f.orders[hull];ship.cargo=[];ship.battleCargo=[];
 return true;
}
export function findCrewSpecialLoot(f,hull,rng=Math.random,multiplier=1){
 const ship=byHull(f,hull);
 if(!ship||f.activeHull!==hull)return [];
 const living=new Map(ship.crew.map(id=>fleetCard(f,id)).filter(c=>c&&c.condition!=='dead').map(c=>[c.key,c]));
 const loot=[];
 for(const [crew,key,chance] of [['smuggler','stardust',SMUGGLER_STARDUST_CHANCE],['monkey','treasure',.01]]){
  const finder=living.get(crew);if(!finder||!Number.isSafeInteger(f.seq+1))continue;
  const roll=rng();if(!Number.isFinite(roll)||roll<0||roll>=chance)continue;
  for(let i=0;i<(multiplier===2?2:1)&&Number.isSafeInteger(f.seq+1);i++){
   const duplicate=f.items.some(c=>c.key===key),id=++f.seq;
   const row={id,key,finderLevel:finder.lv};f.items.push(row);loot.push({...rowCard(row),duplicate,inCargo:false,returned:false});
  }
 }
 return loot;
}
export function findDerelictStardust(f,hull,rng=Math.random,multiplier=1){
 const quantity=multiplier===2?20:10,ship=byHull(f,hull);
 if(!ship||f.activeHull!==hull||!Number.isSafeInteger(f.seq+quantity))return 0;
 const finder=ship.crew.map(id=>fleetCard(f,id)).find(c=>c?.key==='smuggler'&&c.condition!=='dead');
 if(!finder)return 0;
 const roll=rng();
 if(!Number.isFinite(roll)||roll<0||roll>=.001)return 0;
 for(let i=0;i<quantity;i++)f.items.push({id:++f.seq,key:'stardust',finderLevel:finder.lv});
 return quantity;
}
export function findShipCargo(f,hull,side=false,rng=Math.random){
 const ship=byHull(f,hull),capacity=cargoCapacity(f,hull),direct=f.activeHull===hull;
 if(!ship||(!direct&&cargoCount(ship)>=capacity))return null;
 const gearRoll=rng();
 const gear=findVoyageCrewGear(f,side,rng,gearRoll);
 // Removed equipment drops stay empty. Do not turn them into additional
 // consumable rolls or alter the probability of existing salvage drops.
 if(!gear&&gearRoll>=0&&gearRoll<LEGACY_VOYAGE_GEAR_CHANCE[side?'side':'main'])return null;
 const roll=gear?1:rng();
 let item=gear;
 // The original Maraca chance is preserved. New consumables use their own bands.
 if(!item&&f.seq<Number.MAX_SAFE_INTEGER&&Number.isFinite(roll)&&roll>=0){
  const draw=roll/(side?2:1);
  const key=draw<.05?'maraca':draw<.10?'decommissioned-starship-parts':draw<.125?'starship-coupon':draw<.135?'gun-parts':draw<.16?'nightclub-stamp':draw<.17?'black-flag':draw<.18?'bounty-poster':draw<.205?'supernova-six-pack':null;
  if(key){const duplicate=f.items.some(c=>c.key===key),id=++f.seq;f.items.push({id,key});item={...fleetItem(key,id),duplicate};}
 }
 if(!item)return null;
 if(direct)return {...item,inCargo:false,returned:false};
 const cargo=(ship.cargo??=[]);cargo.push(item.id);
 const returned=cargoCount(ship)>=capacity&&!f.orders[hull];
 if(returned)returnShip(f,hull);
 return {...item,inCargo:!returned,returned,shipName:ship.callSign};
}
// Compute the player's share, preserving morale and fractional carry.
export function shipUnitShare(f,hull,gross,now=Date.now()){
 const ship=byHull(f,hull);
 if(!ship||!Number.isSafeInteger(gross)||gross<0)return 0;
 const mood=moraleAt(ship,now),mult=mood===4?2:mood===0?.5:1;
 const cents=gross*60*mult+(ship.unitCarry??0),earned=Math.floor(cents/100);
 ship.unitCarry=cents%100;return earned;
}
export function creditShipUnits(f,hull,gross,now=Date.now()){
 const earned=shipUnitShare(f,hull,gross,now);
 const ship=byHull(f,hull);
 if(ship&&earned)ship.pendingUnits=safeAdd(ship.pendingUnits,earned);
 return earned;
}
export function fleetClaimable(f){
 return f.ships.reduce((sum,ship)=>safeAdd(sum,ship.pendingUnits??0),f.bankedUnits??0);
}
export function claimFleetUnits(s,hull=null){
 const f=s.fleet,ship=hull===null?null:byHull(f,hull);
 const total=hull===null?fleetClaimable(f):ship?.pendingUnits??0;
 if(!total||!Number.isSafeInteger(s.units+total))return 0;
 if(hull===null){f.bankedUnits=0;for(const x of f.ships)x.pendingUnits=0;}
 else ship.pendingUnits=0;
 s.units+=total;return total;
}
export const BOUNTY_POSTER_MS=600000;
export function bountyPosterExpiries(f,now=Date.now()){
 return (f.bountyPosters??[]).filter(at=>at>now).sort((a,b)=>a-b);
}
export const bountyPosterMultiplier=(f,now=Date.now())=>1+bountyPosterExpiries(f,now).length;
function charterConsumableRows(f,key=null,cargo=new Set(f.ships.flatMap(x=>x.cargo??[]))){
 return f.items.filter(row=>(key?row.key===key:CHARTER_CONSUMABLE_KEYS.includes(row.key)||SPECIAL_CHARTER_LOOT.includes(row.key))&&!cargo.has(row.id));
}
export function charterConsumables(f,key=null){return charterConsumableRows(f,key).map(rowCard);}
export function charterConsumableFirst(f,key){
 const cargo=new Set(f.ships.flatMap(ship=>ship.cargo??[]));
 return rowCard(f.items.find(row=>row.key===key&&!cargo.has(row.id)));
}
export function charterConsumableStacks(f){
 const stacks=new Map();
 for(const row of charterConsumableRows(f)){
  const stack=stacks.get(row.key);
  if(stack)stack.count++;
  else stacks.set(row.key,{card:rowCard(row),count:1});
 }
 return [...stacks.values()];
}
export const charterConsumableSale=(key,finderLevel=1)=>{
 if(Object.hasOwn(SPECIAL_CHARTER_SALE,key))
  return SPECIAL_CHARTER_SALE[key]+(validLevel(finderLevel)-1)*SPECIAL_CHARTER_SALE[key]*(key==='stardust'?1:.5);
 if(!CHARTER_CONSUMABLE_KEYS.includes(key))return 0;
 return ({Common:100,Uncommon:200,Rare:500})[definitions.get(key)?.rarity]??0;
};
export const charterConsumableMarketPercent=(s,key,now=Date.now())=>Math.round((marketMultiplier(s.marketSales,consumableMarketKey(key),now)-1)*100);
export const charterConsumableResaleValue=(s,key,finderLevel,now=Date.now())=>
 marketSellValue(charterConsumableSale(key,finderLevel),s.marketSales,consumableMarketKey(key),now);
export function sellCharterConsumable(s,key,expected,expectedId=null,now=Date.now()){
 const [card]=charterConsumableSaleStack(s,key,now),quote=card?.value??0;
 if(!card||!quote||quote!==expected||(expectedId!==null&&card.id!==expectedId)||!Number.isSafeInteger(s.units+quote))return false;
 s.fleet.items=s.fleet.items.filter(row=>row.id!==card.id);s.units+=quote;recordMarketSale(s,consumableMarketKey(key),1,now);return true;
}
export function charterConsumableSaleStack(s,key,now=Date.now()){
 if(isFavoriteConsumable(s.fleet,key))return [];
 const [copy,...spares]=charterConsumables(s.fleet,key);
 return orderedEquipmentSales(copy,spares,c=>charterConsumableResaleValue(s,key,c.finderLevel,now));
}
export function sellCharterConsumableBatch(s,key,quote,now=Date.now()){
 const current=equipmentSaleQuote(charterConsumableSaleStack(s,key,now),quote?.rows?.length);
 if(!sameEquipmentSale(current,quote)||!Number.isSafeInteger(s.units+current.value))return 0;
 const sold=new Set(current.rows.map(c=>c.id));
 s.fleet.items=s.fleet.items.filter(c=>!sold.has(c.id));s.units+=current.value;recordMarketSale(s,consumableMarketKey(key),sold.size,now);return current.value;
}
const treasureLevels=card=>({Common:4,Uncommon:3,Rare:2,Epic:1})[card.rarity]??0;
const increment=(row,field,count)=>{row[field]=Math.min(Number.MAX_SAFE_INTEGER,(row[field]??0)+count);};
function isConsumableTarget(card,key){
 if(!card)return false;
 if(key==='stardust')return card.kind==='crew';
 if(card.lv>=MAX_CHARTER_LEVEL)return false;
 return key==='treasure'?card.kind==='gear'&&treasureLevels(card)>0:
  key==='gun-parts'?card.kind==='crew'&&card.role==='Warfighter':
  key==='decommissioned-starship-parts'&&card.kind==='ship';
}
export function charterConsumableTargets(f,key){
 if(!['stardust','treasure','gun-parts','decommissioned-starship-parts'].includes(key))return [];
 return f.items.map(r=>upgradeable(f,r.id)).filter(c=>isConsumableTarget(c,key));
}
// Only project lightweight target labels for the picker. Full card stats and
// art are resolved for the visible page, not every copy in the collection.
export function charterConsumablePicker(f,key,{includeTargets=true}={}){
 const cargo=new Set(f.ships.flatMap(ship=>ship.cargo??[]));
 const copies=charterConsumableRows(f,key,cargo),owned=copies.length;
 const card=rowCard(copies[0]),targets=[];
 let max=0;
 if(!owned)return {card,owned,max,targets};
 if(TIMED_CHARTER_BOOSTS.includes(key)||key==='bounty-poster')return {card,owned,max:key==='bounty-poster'?owned:1,targets};
 const shipNames=new Map(f.ships.map(ship=>[ship.hull,ship.callSign]));
 const add=(row,limit)=>{
  if(!limit)return;
  max=Math.max(max,limit);
  if(!includeTargets)return;
  const def=definitions.get(row.key),lv=validLevel(row.lv),rank=Math.max(0,ASCENSION_RARITIES.indexOf(def.rarity));
  const ascension=lv===MAX_CHARTER_LEVEL&&Number.isInteger(row.ascension)?Math.max(0,Math.min(ASCENSION_RARITIES.length-1-rank,row.ascension)):0;
  targets.push({id:row.id,key:row.key,kind:def.kind,name:shipNames.get(row.id)??def.name,lv,rarity:ascension?ASCENSION_RARITIES[rank+ascension]:def.rarity,limit});
 };
 if(key==='maraca'||key==='supernova-six-pack'){
  const rows=new Map(f.items.map(row=>[row.id,row]));
  for(const ship of f.ships){
   if(f.orders[ship.hull]||(key==='maraca'&&f.activeHull===ship.hull)||!ship.crew.some(id=>rows.get(id)?.condition!=='dead'))continue;
   const row=rows.get(ship.hull);if(row&&definitions.has(row.key))add(row,owned);
   if(!includeTargets&&max===owned)break;
  }
  return {card,owned,max,targets};
 }
 const locked=new Set();
 for(const ship of f.ships)if(f.orders[ship.hull]){
  for(const id of [ship.hull,...ship.crew,...partIds(ship),...wornIds(ship)])locked.add(id);
 }
 for(const row of f.items){
  if(row.condition==='dead'||cargo.has(row.id)||locked.has(row.id))continue;
  const def=definitions.get(row.key);if(!def)continue;
  const lv=validLevel(row.lv);
  let limit=0;
  if(key==='stardust'&&def.kind==='crew')limit=owned;
  else if(lv<MAX_CHARTER_LEVEL){
   const steps=key==='treasure'&&def.kind==='gear'?treasureLevels(def):key==='gun-parts'&&def.kind==='crew'&&def.role==='Warfighter'?3:0;
   if(steps)limit=Math.min(owned,Math.ceil((MAX_CHARTER_LEVEL-lv)/steps));
   else if(key==='decommissioned-starship-parts'&&def.kind==='ship')limit=owned;
  }
  add(row,limit);
  if(!includeTargets&&max===owned)break;
 }
 return {card,owned,max,targets};
}
function charterUseLimit(f,key,target,owned){
 if(!owned)return 0;
 if(TIMED_CHARTER_BOOSTS.includes(key))return 1;
 if(key==='bounty-poster')return owned;
 if(key==='maraca'||key==='supernova-six-pack'){
  const ship=byHull(f,target);
  if(!ship||f.orders[target]||(key==='maraca'&&f.activeHull===target)||!ship.crew.some(id=>fleetCard(f,id)?.condition!=='dead'))return 0;
  return owned;
 }
 const card=upgradeable(f,target);
 if(!isConsumableTarget(card,key))return 0;
 const steps=key==='gun-parts'?3:key==='treasure'?treasureLevels(card):0;
 return steps?Math.min(owned,Math.ceil((MAX_CHARTER_LEVEL-card.lv)/steps)):owned;
}
export function charterConsumableUseLimit(f,key,target=null){
 return charterUseLimit(f,key,target,charterConsumableRows(f,key).length);
}
export function quoteCharterConsumableUse(f,key,target,count){
 const available=charterConsumableRows(f,key);
 if(!Number.isSafeInteger(count)||count<1||count>charterUseLimit(f,key,target,available.length))return null;
 return {key,target,count,ids:available.slice(0,count).map(c=>c.id)};
}
function consumeQuotedCharterItems(f,{key,target,count,ids},now){
 if(key==='maraca'||key==='supernova-six-pack'){
  const ship=byHull(f,target);
  if(key==='maraca'&&ship.partyUntil&&ship.partyUntil<=now)settleMaracaParties(f,now);
  setShipMorale(ship,Math.min(4,moraleAt(ship,now)+2*count),now);
  const field=key==='maraca'?'upgradeDiscountUses':'supernovaUses';
  for(const row of f.items)if(ship.crew.includes(row.id)&&row.condition!=='dead')increment(row,field,count);
  if(key==='maraca'){
   ship.partyStacks=Math.min(Number.MAX_SAFE_INTEGER,(ship.partyUntil>now?(ship.partyStacks??1):0)+count);
   ship.partyUntil=now+MARACA_PARTY_MS;ship.partyMoraleApplied=true;
  }
 }else if(key==='bounty-poster')f.bountyPosters=bountyPosterExpiries(f,now).concat(Array(count).fill(now+BOUNTY_POSTER_MS));
 else if(TIMED_CHARTER_BOOSTS.includes(key))(f.charterBoosts??={})[key]=now+CHARTER_BOOST_MS;
 else{
  const row=f.items.find(c=>c.id===target);
  if(key==='gun-parts')row.lv=Math.min(MAX_CHARTER_LEVEL,validLevel(row.lv)+3*count);
  else if(key==='treasure')row.lv=Math.min(MAX_CHARTER_LEVEL,validLevel(row.lv)+treasureLevels(rowCard(row))*count);
  else if(key==='stardust'){increment(row,'dustUses',count);row.dustAt=now;}
  else increment(row,'upgradeDiscountUses',count);
 }
 const used=new Set(ids);f.items=f.items.filter(row=>!used.has(row.id));
}
export function useCharterConsumable(f,key,target=null,now=Date.now()){
 if((key==='maraca'||key==='supernova-six-pack')&&(shipMoraleRetirementAt(f,target)??Infinity)<=now)return false;
 const quote=quoteCharterConsumableUse(f,key,target,1);if(!quote)return false;
 consumeQuotedCharterItems(f,quote,now);return true;
}
export function applyCharterConsumableUse(f,review,now=Date.now()){
 if(!review)return null;
 if((review.key==='maraca'||review.key==='supernova-six-pack')&&(shipMoraleRetirementAt(f,review.target)??Infinity)<=now)return null;
 const quote=quoteCharterConsumableUse(f,review.key,review.target,review.count);
 if(!quote||!Array.isArray(review.ids)||quote.ids.length!==review.ids.length||quote.ids.some((id,i)=>id!==review.ids[i]))return null;
 const draft=structuredClone(f);consumeQuotedCharterItems(draft,quote,now);return draft;
}
export function startMaracaParty(f,hull,now=Date.now()){return useCharterConsumable(f,'maraca',hull,now);}
export function settleMaracaParties(f,now=Date.now()){
 const finished=[];
 for(const ship of f.ships){
  const at=ship.partyUntil;if(!at||at>now)continue;
  // Older saves may have started this party before morale was awarded at use.
  if(!ship.partyMoraleApplied)setShipMorale(ship,Math.min(4,moraleAt(ship,at)+1),at);
  const levels=ship.partyStacks??1;delete ship.partyUntil;delete ship.partyMoraleApplied;delete ship.partyStacks;
  for(const row of f.items)if(ship.crew.includes(row.id)&&row.condition!=='dead')row.lv=Math.min(MAX_CHARTER_LEVEL,validLevel(row.lv)+levels);
  finished.push(ship.hull);
 }
 return finished;
}
const cargoCount=ship=>(ship.cargo?.length??0)+(ship.battleCargo?.length??0);
export function stowBattleCargo(f,hull,id){
 const ship=byHull(f,hull);
 if(!ship||cargoCount(ship)>=cargoCapacity(f,hull))return false;
 (ship.battleCargo??=[]).push(id);
 const full=cargoCount(ship)>=cargoCapacity(f,hull);
 if(full&&!f.orders[hull])returnShip(f,hull);
 return full;
}
const hasTerminalCrew=(f,hull,key)=>Boolean(hull!=null&&byHull(f,hull)?.crew.some(id=>{
 const c=fleetCard(f,id);return c?.key===key&&c.kind==='crew'&&c.condition!=='dead';
}));
export const shipHasHack=(f,hull)=>hasTerminalCrew(f,hull,'hack');
export const derelictTerminalMode=(f,hull=f?.activeHull)=>
 hasTerminalCrew(f,hull,'patchbay')?'manual':shipHasHack(f,hull)?'automatic':null;
const cachePools=['structure','part','gear'].map(kind=>common(kind));
export function grantDerelictCache(f,hull,rng=Math.random,now=Date.now(),gross=2000*DERELICT_REWARD_MULTIPLIER,multiplier=1){
 const ship=byHull(f,hull),copies=multiplier===2?2:1;
 if(!ship||f.seq>Number.MAX_SAFE_INTEGER-4*copies)return null;
 const roll=()=>Math.min(1-Number.EPSILON,Math.max(0,Number(rng())||0));
 const picks=cachePools.map(pool=>pool[Math.floor(roll()*pool.length)][0]);
 if(roll()<.10)picks.push('relic-starship');
 if(roll()>=1/3)picks.splice(2,1);
 const rewards=(copies===2?[...picks,...picks]:picks).map(key=>{const id=++f.seq;f.items.push({id,key});return fleetItem(key,id);});
 if(f.activeHull===hull)return {rewards,paidUnits:shipUnitShare(f,hull,gross,now),cargoReturned:false,inCargo:false};
 const fleetUnits=creditShipUnits(f,hull,gross,now);
 const yieldToCarrier=!f.orders[hull]&&cargoCount(ship)+rewards.length>=cargoCapacity(f,hull);
 if(yieldToCarrier)returnShip(f,hull);
 else (ship.cargo??=[]).push(...rewards.slice(0,Math.max(0,cargoCapacity(f,hull)-cargoCount(ship))).map(x=>x.id));
 return {rewards,fleetUnits,cargoReturned:yieldToCarrier,inCargo:!yieldToCarrier};
}

// Activity is separate from assignment: a primary ship can be equipped and still docked.
export function shipActivity(status,{primaryBattle=false,primaryTravel=false}={}){
 switch(status?.state){
  case 'party':return {state:'partying',label:'Partying'};
  case 'repair':return {state:'repairing',label:'Repairing'};
  case 'battling':return {state:'battling',label:'Battling'};
  case 'exploring':
  case 'surveying':return {state:'exploring',label:'Exploring'};
  case 'active':
   if(primaryBattle)return {state:'battling',label:'Battling'};
   if(primaryTravel)return {state:'exploring',label:'Exploring'};
 }
 return {state:'docked',label:'Docked at Carrier'};
}
