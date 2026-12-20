import {planetStructure,PLANET_BUILD_MS} from './colonies.mjs?v=0.1.182';
import {CARRIER_INSTALL_MS} from './fleet.mjs?v=0.1.189';
import {charterCrewEffect} from './charter-crew-release.mjs?v=0.1.183';

const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const fmt=amount=>number.format(amount);
const plain=x=>fmt(x);
const percent=x=>fmt(x)+'%';
const bonus=x=>(x>=0?'+':'')+percent(x);
const points=x=>(x>=0?'+':'')+fmt(x)+' pp';
const seconds=x=>fmt(x/1000)+' s';
const minutes=x=>fmt(x/60000)+' min';
const table=(data,specs)=>specs.flatMap(([key,label,meaning,format=plain])=>
 Number.isFinite(data?.[key])?[{label,value:format(data[key]),meaning}]:[]);
const row=(label,value,meaning)=>({label,value,meaning});
const notes=(...parts)=>parts.filter(part=>typeof part==='string'&&part.trim()).join(' ');
const SHIP=[
 ['integrity','Hull','Damage the ship can take'],
 ['damage','Damage','Damage per automatic shot'],
 ['handling','Handling','Steering and evasion',percent],
 ['travel','Travel speed','Movement and evasion',percent],
 ['scanner','Scanner','Finds side objectives',percent],
 ['reliability','Reliability','Resists breakdowns',percent],
 ['cargo','Cargo','Loot slots']
];
const CREW=[
 ['health','Health','Damage the crew member can take'],
 ['attack','Attack','Base damage dealt in battle'],
 ['defense','Damage reduction','Incoming damage blocked',percent]
];
const VOYAGE=[
 ['navigation','Jump speed','Shortens voyages',bonus],
 ['salvage','Expedition Units','More Units on expeditions',bonus],
 ['survey','Voyage XP','More XP on expeditions',bonus],
 ['recon','Extra scan chance','Improves side-objective scans',points],
 ['sideChance','Side objective chance','Finds more side objectives',points],
 ['sideSalvage','Side objective Units','More Units from side objectives',bonus]
];
const PLANET=[
 ...VOYAGE,
 ['health','Crew max HP','Increases crew maximum HP',bonus],
 ['armor','Crew defense','Reduces crew damage taken',x=>(x>=0?'+':'')+fmt(x)],
 ['attack','Crew attack','Increases crew attack',bonus]
];

function gearRows(card){
 const defensive=card.key==='softseal-harness'||card.key==='widowglass-lattice';
 return table(card.perks,[
  ['shieldMs','Shield duration','Blocks incoming damage',seconds],
  ['journalChance','Post-win scan chance','Boosts the next two expeditions',points],
  ['medkitIntervalMs','Heal interval','Time between healing pulses',seconds],
  ['medkitWearerPercent','Wearer heal','Wearer’s max HP restored',percent],
  ['medkitAllyPercent','Ally heal','Each ally’s max HP restored',percent],
  ['handgunDamage','Bonus shot damage','Damage from the extra shot'],
  ['cargoSlots','Extra cargo slots','Increases the ship’s loot capacity',x=>(x>=0?'+':'')+fmt(x)],
  ['releaseGearPower',defensive?'Overhealth':'Healing',defensive?'Temporary HP based on max HP':'Share of max HP restored',percent],
  ['releaseGearThreshold','Heal trigger','Target HP that triggers the heal',percent],
  ['releaseGearDelay','Activation delay','Time before the effect starts',x=>fmt(x)+' s'],
  ['teamHealth','Team bonus HP','Allies’ starting overhealth',percent],
  ['wearerHealth','Wearer bonus HP','Wearer’s starting overhealth',percent]
 ]);
}

const headingByKind={ship:'Flight specs',crew:'Crew specs',part:'Part specs',gear:'Gear specs',structure:'Installation specs',planetary:'Colony specs',consumable:'Use & effects'};

/** Summarize an already-resolved Charter card; never substitute level-one numbers. */
export function charterCardStats(card={}){
 const {kind,key,description}=card;
 const heading=Object.hasOwn(headingByKind,kind)?headingByKind[kind]:'Stats & effects';
 let rows=[],note=typeof description==='string'?description:'';
 if(kind==='ship'){
  rows=table(card.base,SHIP);
 }else if(kind==='crew'){
  rows=[...table(card.base,CREW),...table(card.stats,VOYAGE)];
  const effect=charterCrewEffect(key,card.lv);
  if(effect){
   const [label,meaning]=effect.kind==='heal'?['Healing','Share of max HP restored']:effect.kind==='guard'?['Overhealth','Temporary HP based on max HP']:['Bonus shot','Share of attack per target'];
   rows.push(row('First activation',effect.first?seconds(effect.first):'Battle start','When the ability first triggers'),
    row('Interval',seconds(effect.every),'Time between activations'),
    row(label,percent(effect.power*100),meaning),
    row('Targets',fmt(effect.count),'Maximum targets per use'));
  }else if(card.releaseCrew&&rows.length){
   // Some original descriptions specify level 1; current scaling is shown in the rows.
   note=note.replace(/\s+(?:Travels|Raises|Earns|Reads)[^.]*\bat level 1\./g,'').trim();
  }
  note=notes(note,card.citadel?'Citadel trained.':'',card.packBoost?'Boosted Charter pull.':'');
 }else if(kind==='part'||kind==='gear'){
  rows=[...table(card.stats,VOYAGE),...gearRows(card)];
  // Numerical effects are already stated at the current level in the rows.
  if(rows.length&&/\d/.test(note)&&!card.releaseGear)note='';
 }else if(kind==='structure'){
  rows=table(card.stats,VOYAGE);
  if(rows.length&&/\d/.test(note))note='';
  if(Number.isFinite(card.output)&&card.output>0)rows.push(row('Expedition Units',bonus(card.output),'Bonus for the assigned ship'));
  rows.push(row('Install time',minutes(CARRIER_INSTALL_MS),'Base time on an empty Carrier plot'));
 }else if(kind==='planetary'){
  const code=typeof key==='string'?key.replace(/^planet-/,''):null;
  const planet=code&&planetStructure(code);
  if(planet){
   rows=table(planet.bonus,PLANET);
   if(planet.units)rows.push(row('Units',fmt(planet.units)+'/min','Passive Units produced'));
   if(planet.xp)rows.push(row('XP',fmt(planet.xp)+'/min','Passive XP produced'));
   if(planet.packMinutes)rows.push(row('Standard Pack','1 / '+(planet.packMinutes%60===0?fmt(planet.packMinutes/60)+' h':fmt(planet.packMinutes)+' min'),'Passive pack production'));
   rows.push(row('Build cost',fmt(planet.cost)+' Units','Cost to install on a colony plot'),row('Build time',minutes(PLANET_BUILD_MS),'Base build time'));
  }
 }else if(!note){
  note='No numeric stats recorded.';
 }
 return {heading,rows,note};
}
