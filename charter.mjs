export const ORIGIN_LENGTH=4, REGION_LENGTH=4, LAST_LEG=Number.MAX_SAFE_INTEGER-REGION_LENGTH;
export const GALAXY_EXPEDITIONS=100;
const named=['Crimson','Silver','Dark','Outlaw','Hollow','Ashen'];
export function galaxyId(index){
 return index===0?'origin':index===1?'veil':Number.isSafeInteger(index)&&index>1&&index<=named.length?'galaxy-'+index:null;
}
export function galaxyIndex(id){
 if(id==='origin')return 0;if(id==='veil')return 1;
 if(typeof id!=='string'||!/^galaxy-[1-9]\d*$/.test(id))return -1;
 const n=Number(id.slice(7));return Number.isSafeInteger(n)&&n>=2&&n<=named.length?n:-1;
}
export function galaxyMeta(id){
 const index=galaxyIndex(id);if(index<0)return null;
 if(!index)return {name:'Open Galaxy',prelude:ORIGIN_LENGTH,index,limit:LAST_LEG};
 return {name:named[index-1]+' Galaxy',prelude:0,index,limit:GALAXY_EXPEDITIONS,rewards:2**index};
}
export const openExpeditions=s=>(s.cleared??0)+(s.voyage?.legs??0);
export function discoveredGalaxies(s){
 if(openExpeditions(s)<GALAXY_EXPEDITIONS&&!s.legacyVeilAccess)return 0;
 let count=1;
 while(count<named.length){
  const prev=count===1?s.veilVoyage:s.extraVoyages?.[galaxyId(count)];
  if((prev?.legs??0)<GALAXY_EXPEDITIONS)break;
  count++;
 }
 return count;
}
export const galaxyRewardMultiplier=id=>galaxyMeta(id)?.rewards??1;
export const GOD_POINT=1000000;
export const facesGods=id=>galaxyIndex(id)===2;
export const galaxyUnlocked=(s,id)=>{
 const index=galaxyIndex(id);
 return index>=0&&(index<=discoveredGalaxies(s)||index===1&&s.legacyVeilAccess===true);
};
export const voyageOf=(s,id=s.galaxy??'origin')=>{
 if(id==='origin')return s.voyage;if(id==='veil')return s.veilVoyage;
 const index=galaxyIndex(id);if(index<2||!galaxyUnlocked(s,id))return null;
 return (s.extraVoyages??={})[id]??=voyageState({seed:seedOf((s.voyage?.seed??1)^seedOf(index+902711))||1,legacyThrough:-1});
};
export const galaxyComplete=(s,id)=>id!=='origin'&&galaxyUnlocked(s,id)&&(voyageOf(s,id)?.legs??0)>=GALAXY_EXPEDITIONS;
export const selectGalaxy=(s,id)=>{if(!galaxyUnlocked(s,id))return false;s.galaxy=id;return true;};
export function galaxyDifficulty(s,id=s.galaxy??'origin'){
 const index=galaxyIndex(id);
 if(index<=0)return 1+openExpeditions(s)*.0001;
 return (1+.08*index)*(1+.005*Math.min(GALAXY_EXPEDITIONS,voyageOf(s,id)?.legs??0));
}
export function galaxyPage(s,requested=0,archive=false,pageSize=9){
 const count=Math.max(s.legacyVeilAccess?1:0,discoveredGalaxies(s));
 const completed=Object.entries({veil:s.veilVoyage,...s.extraVoyages}).flatMap(([id,v])=>{
  return v?.legs>=GALAXY_EXPEDITIONS&&galaxyUnlocked(s,id)?[galaxyIndex(id)]:[];
 }).sort((a,b)=>a-b);
 const total=archive?completed.length:count+1-completed.length,pages=Math.max(1,Math.ceil(total/pageSize));
 const page=Math.max(0,Math.min(Number.isSafeInteger(requested)?requested:0,pages-1)),start=page*pageSize;
 const indexes=[];
 for(let pos=start;pos<Math.min(total,start+pageSize);pos++){
  if(archive){indexes.push(completed[pos]);continue;}
  let i=pos;for(const done of completed){if(done>i)break;i++;}
  indexes.push(i);
 }
 return {ids:indexes.map(galaxyId),page,pages,total};
}
export const seedOf=n=>{let x=(n^(Math.floor(n/4294967296)*0x9e3779b9))>>>0;x=Math.imul(x^0x85ebca6b,0xc2b2ae35);x=Math.imul(x^(x>>>16),0x27d4eb2d);return (x^(x>>>15))>>>0;};
const pick=(a,n)=>a[(n>>>0)%a.length];
const titles=['Vesper','Hollow','Cobalt','Mourning','Obsidian','Ivory','Eventide','Astral','Umbral','Pale','Velvet','Crimson','Distant','Argent','Silent','Sable','Winter','Gloaming'];
const regions=['Reach','Veil','Expanse','Sound','Abyss','Deep','Drift','Halo','Dark','Current','Sea','Rim','March','Choir'];
const palettes=[
 ['#aeaeae','#424242','#1c1c1c','#0d0d0d'],['#d6d6d6','#5b5b5b','#2f2f2f','#0c0c0c'],
 ['#d8d8d8','#4d4d4d','#292929','#0f0f0f'],['#cacaca','#595959','#2b2b2b','#0c0c0c'],
 ['#bebebe','#4a4a4a','#2d2d2d','#101010'],['#e4e4e4','#626262','#333333','#131313']
];
const records={
 survey:[
  ['Glass Halo','A fractured moon throws pale rings across every scan.','Chart the rings','Harvest the fragments'],
  ['Lightless Garden','A field of cold stars bends light where nothing should be.','Map the anomaly','Recover the probes'],
  ['Chime Passage','Three repeating signals trace the edge of a dormant star.','Decode the signals','Strip the transmitters'],
  ['Wishing Well','Dust spirals into a point no lens can resolve.','Survey the gravity well','Collect the dense ore'],
  ['Mirror Shoal','A thousand blue reflections have no visible source.','Record the reflections','Salvage the instruments']
 ],
 salvage:[
  ['Saint’s Wake','A dead convoy trails silver debris across the sky.','Trace the flight record','Recover the cargo'],
  ['Pale Lantern','An unmanned relay is still transmitting coordinates.','Decode the relay','Salvage the cells'],
  ['Still Harbor','Only a docking light answers your approach.','Copy the dock logs','Recover the reserves'],
  ['Nacre Vault','A sealed cache tumbles slowly beyond the asteroid belt.','Read the archive','Recover the cache'],
  ['Sepulcher Array','A row of abandoned dishes all point into the same void.','Chart their target','Strip the dishes']
 ],
 hostile:[
  ['Black Sister Anchorage','A patrol breaks orbit as your carrier approaches.'],
  ['Knife-Star Crossing','A fast contact splits into several signatures.'],
  ['Grave Signal','A beacon falls silent. Hostile signatures turn toward you.'],
  ['The Unlit Gate','A hostile squad is holding the passage.'],
  ['Hush Station','A patrol detaches from the dark side of the station.']
 ]
};
const spans=[9,14,19,14];
const types=[['survey','salvage','hostile','hostile'],['salvage','hostile','survey','hostile'],['survey','hostile','salvage','hostile']];
const short=v=>Math.min(LAST_LEG,Number.isSafeInteger(v)&&v>=0?v:0);
export const newRouteSeed=()=>1+Math.floor(Math.random()*0xfffffffe);
export function voyageState(raw){
 const legs=short(raw?.legs),surveys=Math.min(legs,short(raw?.surveys)),salvages=Math.min(legs-surveys,short(raw?.salvages));
 const modern=Number.isInteger(raw?.seed)&&raw.seed>0&&raw.seed<=0xffffffff;
 const seed=modern?raw.seed:(seedOf(legs+2737)||1);
 const legacyThrough=modern?Math.max(-1,Math.min(legs,Number.isSafeInteger(raw.legacyThrough)?raw.legacyThrough:-1)):legs;
 return {legs,surveys,salvages,seed,legacyThrough,arrived:raw?.arrived===true,blocked:raw?.arrived===true&&raw?.blocked===true,last:['survey','salvage','hostile'].includes(raw?.last)?raw.last:null};
}
export function quadrant(index){
 const group=Math.floor(short(index)/REGION_LENGTH),h=seedOf(group+11);
 return {group,code:'C-'+String(group+1).padStart(3,'0'),name:pick(titles,h)+' '+pick(regions,h>>>7),palette:pick(palettes,h>>>13),seed:h};
}
export function waypoint(index,seed=0){
 const n=short(index),sector=quadrant(n),slot=n%REGION_LENGTH,h=seedOf(n+63+(seed>>>0)*997);
 const nearby=seed?seedOf(Math.floor(n/3)+129+(seed>>>0)*149)%3:0;
 const sequence=['survey','hostile','salvage','hostile','survey','salvage'];
 const kind=seed?sequence[(n%6+nearby+((h>>>19)%4))%6]:pick(types,sector.seed>>>5)[slot];
 const pool=records[kind];
 // Future regions no longer have a fixed every-fourth-system battle.
 const record=seed?pool[((h>>>12)+n)%pool.length]:
  kind==='hostile'?pool[((sector.seed>>>11)+slot)%pool.length]:pick(pool,h>>>12);
 const depth=Math.log2(n+1), arrival=spans[slot];
 const hard=seed?(h>>>22)%5===0:slot===3;
 const limit=1;
 // Bodies vary, not the damage spike: a larger group spreads roughly the
 // same power budget over more contacts, with at most one light support.
 const count=1+seedOf(h^0xba1531)%9;
 const labels=['Pall Guard','Rift Runner','Glass Needle','Null Knight','Lost Cantor','Veil Runner','Signal Witch','Hushblade','Hollow Guard'];
 const offset=(h>>>9)%labels.length;
 const enemy=Array.from({length:count},(_,i)=>{
  const role=i===0?'Tank':count>=4&&i===count-1?'Support':'Damage';
  const hp=Math.round(limit*(role==='Tank'?Math.min(106,80+34/count):21+48/count));
  const atk=Math.round(limit*(role==='Tank'?Math.max(5,13-count):role==='Support'?4:Math.max(4,12-count)));
  return [labels[(i+offset)%labels.length],role==='Tank'?'◆':role==='Support'?'✧':'✦',role,hp,atk,role==='Support'?5:0];
 });
 return {index:n,slot,sector,seed:h,palette:seed?pick(palettes,h>>>13):sector.palette,name:record[0],hint:record[1],kind,arrival,
  options:{survey:{label:record[2],units:85+Math.min(165,Math.round(depth*16)),xp:42},salvage:{label:record[3],units:190+Math.min(300,Math.round(depth*24)),xp:17}},
  reward:260+Math.min(820,Math.round(depth*58))+(hard?70:0),xp:hard?66:48,enemy};
}
export function systemWaypoint(v,index=v.legs){
 return waypoint(index,index<=v.legacyThrough?0:v.seed);
}
export function voyageMiles(legs){
 const n=short(legs);
 return 42+Math.floor(n/REGION_LENGTH)*56+spans.slice(0,n%REGION_LENGTH).reduce((a,b)=>a+b,0);
}
const atEnd=(v,id)=>v.legs>=galaxyMeta(id).limit;
const frontierReady=(s,id)=>galaxyUnlocked(s,id)&&(id!=='origin'||s.cleared>=ORIGIN_LENGTH);
export function markArrival(s,expectedIndex,id=s.galaxy??'origin'){
 const v=voyageOf(s,id);
 if(!frontierReady(s,id)||!v||v.legs!==expectedIndex||atEnd(v,id)||v.arrived)return false;
 v.arrived=true;v.blocked=false;
 return true;
}
export function markDefeat(s,idx,id=s.galaxy??'origin'){
 const v=voyageOf(s,id);
 if(!frontierReady(s,id)||!v?.arrived||v.legs!==idx||systemWaypoint(v,idx).kind!=='hostile')return false;
 v.blocked=true;
 return true;
}
export function clearWaypoint(s,idx,outcome,id=s.galaxy??'origin'){
 const v=voyageOf(s,id);
 if(!frontierReady(s,id)||!v||v.legs!==idx||atEnd(v,id)||!v.arrived)return null;
 const node=systemWaypoint(v,idx);
 if(node.kind==='hostile' ? outcome!=='hostile' : !Object.hasOwn(node.options,outcome)||v.blocked)return null;
 if(outcome==='survey')v.surveys++;
 if(outcome==='salvage')v.salvages++;
 v.legs++;v.arrived=false;v.blocked=false;v.last=outcome;
 return outcome==='hostile'?{units:node.reward,xp:node.xp}:node.options[outcome];
}
