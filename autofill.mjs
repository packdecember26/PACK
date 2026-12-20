import {fateStatsAt,itemCopies,itemSlots,fateCanEquipItem,equipItemCopy,unequipItemCopy,squadSlots,isFavoriteFate} from './engine.mjs?v=0.1.202';
import {fleetView,ROLES,charterCrewFits,crewGearSlotCount,crewStatScale,shipRepairUntil,ENGINEER_REPAIR_MS} from './fleet.mjs?v=0.1.189';
import {classOf} from './classes.mjs?v=0.1.201';
import {CHALICE,CROSSBOW,canEquipItem} from './items.mjs?v=0.1.189';
import {itemRarity} from './ascension.mjs?v=0.1.188';
import {SUBCLASS_BOOK,subclassAllowance} from './god-item-additions.mjs?v=0.1.188';

const choose=(cards,score)=>cards.slice().sort((a,b)=>score(b)-score(a)||a.id-b.id);
const family=f=>['Healer','Cleric','Priestess'].includes(classOf(f))?'heal':
 ['Guardian','Paladin','Templar'].includes(classOf(f))?'guard':'damage';
function godScore(s,f){
 const a=fateStatsAt(s,f);
 return (a.hp??0)*.44+(a.atk??0)*2.6+(a.heal??0)*2+(f.lv??1);
}
const effectValue={
 'magic-twin-chalice':90,'templar-crossbow':86,'ritual-shield-scroll':73,'kept-promise-ring':66,
 'yellow-funeral-flowers':62,'white-war-banner':59,'tattered-black-cloak':57,'barbed-silver-jewelry':54,'bloodied-iron-mask':52
};
// Compare loose copies by their actual tier (including native rarity), level
// and use. Recipients keep their existing equipment, including slot positions.
const godGearValue=copy=>(effectValue[copy.slug]??(copy.slug===SUBCLASS_BOOK?12:55))+
 itemRarity(copy)*24+copy.lv*.65;
function gearAffinity(copy,f,support){
 const role=family(f),klass=classOf(f);
 switch(copy.slug){
  case CHALICE:return klass==='Healer'?52:support?20:4;
  case CROSSBOW:return klass==='Templar'?48:role==='damage'?24:4;
  case 'bloodied-iron-mask':return role==='damage'?38:klass==='Healer'?-30:4;
  case 'barbed-silver-jewelry':return support?34:role==='guard'?12:0;
  case 'kept-promise-ring':return role==='guard'?21:role==='damage'?12:0;
  case 'ritual-shield-scroll':return role==='guard'?18:0;
  case 'tattered-black-cloak':return role==='damage'?14:role==='guard'?-12:5;
  default:return 0;
 }
}
function matchGodGear(s,party){
 const left=party.map(f=>({f,slots:itemSlots(s,f.id)})).map(({f,slots})=>{
  const book=slots.find(c=>c?.slug===SUBCLASS_BOOK);
  const used=slots.filter(c=>c&&!canEquipItem(c.slug,classOf(f))).length;
  return {f,slots,capacity:slots.filter(c=>!c).length,exceptions:book?subclassAllowance(book.lv)-used:0};
 }).filter(x=>x.capacity);
 if(!left.length)return 0;
 // Save normalization maintains these ownership links. Inspect each once, not
 // the full Fate list for each item in a large bulk-pull inventory.
 const inventory=itemCopies(s),held=new Set(Object.values(s.itemLoadout??{}).flat().filter(id=>id!=null));
 const copies=choose(inventory.filter(c=>!held.has(c.id)),godGearValue);
 const graph=[];
 const node=()=>graph.push([])-1;
 function arc(from,to,cap,cost=0){
  const a={to,cap,cost,rev:graph[to].length};
  graph[from].push(a);graph[to].push({to:from,cap:0,cost:-cost,rev:graph[from].length-1});
  return a;
 }
 const source=node(),sink=node();
 for(const t of left){
  t.end=node();arc(t.end,sink,t.capacity);
  t.off=node();if(t.exceptions>0)arc(t.off,t.end,t.exceptions);
  t.bySlug=new Map();
 }
 const kept=new Map(),edges=[];
 for(const copy of copies){
  const key=copy.slug+':'+itemRarity(copy),seen=kept.get(key)??0;
  // At most three distinct wearers can use a slug; weaker copies of this tier
  // add no possible assignment.
  if(seen>=left.length)continue;
  const eligible=left.filter(t=>!t.slots.some(c=>c?.slug===copy.slug)&&
   fateCanEquipItem(t.f,copy,t.slots));
  if(!eligible.length)continue;
  kept.set(key,seen+1);
  const item=node();arc(source,item,1);
  for(const t of eligible){
   const ordinary=canEquipItem(copy.slug,classOf(t.f));
   if(!ordinary&&t.exceptions<=0)continue;
   if(!t.bySlug.has(copy.slug)){
    const group=node();t.bySlug.set(copy.slug,group);arc(group,ordinary?t.end:t.off,1);
   }
   const strength=godGearValue(copy)+gearAffinity(copy,t.f,family(t.f)==='heal');
   const choice=arc(item,t.bySlug.get(copy.slug),1,-Math.round(strength*100));
   edges.push({choice,copy,target:t});
  }
 }
 // Shortest augmenting paths reroute tentative choices. Maximize the number
 // filled first, then the quality of the complete assignment. Never move
 // an already equipped item from a retained Fate or an untouched reserve.
 for(;;){
  const dist=Array(graph.length).fill(Infinity),parents=[],open=new Set([source]),queue=[source];
  dist[source]=0;
  for(let i=0;i<queue.length;i++){
   const from=queue[i];open.delete(from);
   for(const [index,e] of graph[from].entries()){
    if(!e.cap||dist[from]+e.cost>=dist[e.to])continue;
    dist[e.to]=dist[from]+e.cost;parents[e.to]=[from,index];
    if(!open.has(e.to)){open.add(e.to);queue.push(e.to);}
   }
  }
  if(!parents[sink])break;
  for(let at=sink;at!==source;){
   const [from,index]=parents[at],step=graph[from][index];
   step.cap--;graph[at][step.rev].cap++;at=from;
  }
 }
 let gear=0;
 for(const {choice,copy,target} of edges){
  if(choice.cap!==0)continue;
  const slot=target.slots.indexOf(null);
  if(equipItemCopy(s,target.f.id,slot,copy.id)){target.slots[slot]=copy;gear++;}
 }
 // A textbook newly fitted above might unlock one more valid choice. It
 // cannot unlock another textbook, so at most one extra pass is needed.
 if(gear&&left.some(t=>!t.exceptions&&t.slots.some(c=>c?.slug===SUBCLASS_BOOK)&&t.slots.includes(null)))return gear+matchGodGear(s,party);
 return gear;
}
export function autoFillGods(s){
 const stats=new Map(s.owned.map(f=>[f.id,godScore(s,f)])),scoreOf=f=>stats.get(f.id);
 const best=choose(s.owned,scoreOf),before=squadSlots(s);
 const candidates=['guard','heal','damage'].flatMap(role=>best.filter(f=>family(f)===role).slice(0,4));
 const size=Math.min(3,candidates.length);let picked=[],top=-Infinity;
 function search(start,party){
  if(party.length===size){
   const roles=new Set(party.map(family)),sum=party.reduce((n,f)=>n+scoreOf(f),0);
   // Coverage is a preference, not permission to displace a substantially stronger Fate.
   const score=sum*(1+Math.max(0,roles.size-1)*.13);
   if(score>top){picked=party;top=score;}
   return;
  }
  for(let i=start;i<=candidates.length-(size-party.length);i++)search(i+1,[...party,candidates[i]]);
 }
 search(0,[]);
 const lead=picked.find(f=>family(f)==='guard')??picked[0];
 const sides=picked.filter(f=>f!==lead).sort((a,b)=>Number(family(b)==='damage')-Number(family(a)==='damage'));
 const slots=[sides[0]?.id??null,lead?.id??null,sides[1]?.id??null];
 const team=slots.filter((id,i)=>id!==before[i]).length,retained=new Set(slots);
 let unequipped=0;
 // Return equipment only from Fates leaving this squad, not from Fates
 // changing lanes or who were already in reserve. Then fill from that pool.
 for(const id of before){
  if(id===null||retained.has(id)||isFavoriteFate(s,id))continue;
  for(const [slot,copy] of itemSlots(s,id).entries()){
   if(copy&&unequipItemCopy(s,id,slot,copy.id))unequipped++;
  }
 }
 s.formation=slots;s.team=[slots[1],slots[0],slots[2]].filter(id=>id!=null);
 const gear=matchGodGear(s,picked);
 return {changed:Boolean(team||gear||unequipped),team:picked.length,gear,unequipped};
}
// Balanced Charter build: use actual effective stats and benefits, never borrow from another hull.
const crewBonus={pilotlight:24,smuggler:50,healthneedle:55,bracer:100,wrenchhand:30,haptic:80,hack:100,danger:36,monkey:54};
export function charterAutoScore(c,f,now){
 const b=c.base??{},t=c.stats??{},p=c.perks??{};
 if(c.kind==='ship')return (b.integrity??0)*.35+(b.damage??0)*4+(b.handling??0)*.65+
  (b.travel??0)*.8+(b.cargo??0)*3+(b.scanner??0)*.8+(b.reliability??0)+(c.key==='kingseeker'?110:c.key==='colonizer'?60:c.key==='omen'?45:c.key==='rat'?20:0);
 if(c.kind==='part')return (t.navigation??0)*1.8+(t.sideChance??0)*2.8+(t.sideSalvage??0)*.55+
  (p.cargoSlots??0)*8+(t.salvage??0)+(t.recon??0)+(t.survey??0);
 if(c.kind==='gear')return (p.shieldMs??0)*.007+(p.journalChance??0)*3+((p.medkitWearerPercent??0)+3*(p.medkitAllyPercent??0))*1.6+
  (p.handgunDamage??0)*5+(p.teamHealth??0)*4+(p.wearerHealth??0)*.5+
  (t.navigation??0)*1.8+(t.salvage??0)+(t.recon??0)+(t.survey??0);
 return ((b.health??0)*.36+(b.attack??0)*(charterCrewFits(c,'Warfighter')?4:2)+(b.defense??0)*1.45+
  (b.healing??0)*2)*crewStatScale(f,c.id,now)+(crewBonus[c.key]??0)+
  (crewGearSlotCount(c)-1)*20+(c.ascension??0)*4-(c.condition==='wounded'?10000:0);
}
const compact=slots=>{while(slots.length&&slots.at(-1)==null)slots.pop();return slots;};
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function keepSlots(prior,next){
 const kept=new Set(next.map(c=>c.id)),slots=prior.map(c=>kept.delete(c?.id)?c.id:null),
  rest=next.filter(c=>kept.has(c.id));
 for(let i=0;i<slots.length&&rest.length;i++)if(slots[i]===null)slots[i]=rest.shift().id;
 return slots;
}
// Match each gear type to distinct crew, moving a tentative placement if needed.
// This maximizes filled slots without ever giving the same gear type twice to one Fate.
function matchGear(items,crew){
 const types=new Map(crew.map(c=>[c.id,new Set()])),chosen=new Map();
 function fit(key,seenKeys=new Set(),seenMembers=new Set()){
  if(seenKeys.has(key))return false;
  seenKeys.add(key);
  const targets=crew.filter(c=>!seenMembers.has(c.id)&&!types.get(c.id).has(key)).sort((a,b)=>
   (crewGearSlotCount(b)-types.get(b.id).size)-(crewGearSlotCount(a)-types.get(a.id).size)||
   Number(b.gearSlots.some(g=>g?.key===key))-Number(a.gearSlots.some(g=>g?.key===key))||a.id-b.id);
  for(const c of targets){
   if(seenMembers.has(c.id))continue;
   seenMembers.add(c.id);
   const fitTypes=types.get(c.id);
   if(fitTypes.size<crewGearSlotCount(c)){fitTypes.add(key);return true;}
   for(const previous of fitTypes)if(fit(previous,seenKeys,seenMembers)){
    fitTypes.delete(previous);fitTypes.add(key);return true;
   }
  }
  return false;
 }
 for(const item of items)if(fit(item.key)){
  if(!chosen.has(item.key))chosen.set(item.key,[]);
  chosen.get(item.key).push(item);
 }
 const gear=new Map(crew.map(c=>[c.id,[]]));
 // Keep the same actual copy where possible, then hand out remaining copies by strength.
 for(const [key,copies] of chosen){
  const users=crew.filter(c=>types.get(c.id).has(key)),remaining=copies.slice(),pending=[];
  for(const c of users){
   const i=remaining.findIndex(item=>c.gearSlots.some(g=>g?.id===item.id));
   if(i===-1)pending.push(c);
   else gear.get(c.id).push(remaining.splice(i,1)[0]);
  }
  for(const c of pending)gear.get(c.id).push(remaining.shift());
 }
 return gear;
}
export function autoFillStarship(s,hullId,now=Date.now()){
 const f=s.fleet,report={changed:false,crew:0,parts:0,gear:0};
 const raw=f?.ships.find(x=>x.hull===hullId);
 if(!raw||f.orders[hullId]||raw.partyUntil>now)return report;
 const view=fleetView(f),ship=view.ships.find(x=>x.hull?.id===hullId);
 if(!ship)return report;
 const scores=new Map();
 const score=c=>{if(!scores.has(c.id))scores.set(c.id,charterAutoScore(c,f,now));return scores.get(c.id);};
 const slots=[...ROLES,...ship.flex.map((_,i)=>'Flex:'+i)];
 const prev=[...ROLES.map(role=>ship.primary[role]??null),...ship.flex];
 const free=choose(view.available.filter(c=>c.kind==='crew'),score);
 const occupied=new Set(),next=prev.slice();
 for(let i=0;i<slots.length;i++){
  if(next[i])continue;
  // Keep comparable roles in their primary berths and avoid duplicate IDs in flex berths.
  const eligible=free.filter(c=>!occupied.has(c.id)&&charterCrewFits(c,slots[i]));
  const choice=eligible[0];
  if(choice){next[i]=choice;occupied.add(choice.id);}
 }
 if(!next[0])return report;
 const looseParts=choose(view.available.filter(c=>c.kind==='part'),score);
 const fittedParts=ship.parts.map(c=>c?.id??looseParts.shift()?.id??null);
 const oldGear=new Map(ship.crew.map(c=>[c.id,c.gearSlots]));
 const availableGear=choose([...view.available.filter(c=>c.kind==='gear'),...ship.crew.filter(c=>c.condition!=='dead').flatMap(c=>c.gearSlots.filter(Boolean))],score);
 const crew=next.filter(c=>c&&c.condition!=='dead').map(c=>({...c,gearSlots:oldGear.get(c.id)??Array(crewGearSlotCount(c)).fill(null)}));
 const assignments=matchGear(availableGear,crew),gear={};
 for(const c of next.filter(Boolean)){
  const ids=compact(c.condition==='dead'?c.gearSlots.map(g=>g?.id??null):keepSlots(oldGear.get(c.id)??Array(crewGearSlotCount(c)).fill(null),assignments.get(c.id)));
  if(ids.length)gear[c.id]=ids.length===1?ids[0]:ids;
  const before=oldGear.get(c.id)??[];
  report.gear+=ids.filter((id,i)=>id!=null&&id!==before[i]?.id).length;
 }
 report.crew=next.filter((c,i)=>c&&c.id!==prev[i]?.id).length;
 report.parts=fittedParts.filter((id,i)=>id!=null&&id!==ship.parts[i]?.id).length;
 const oldIds=prev.map(c=>c?.id??null),newIds=next.map(c=>c?.id??null);
 const gearChanged=ship.crew.some(c=>!same(compact(c.gearSlots.map(g=>g?.id??null)),Array.isArray(gear[c.id])?gear[c.id]:gear[c.id]==null?[]:[gear[c.id]]));
 report.changed=Boolean(!same(oldIds,newIds)||report.parts||report.gear||gearChanged);
 if(!report.changed)return report;
 // Commit the whole loadout at once. A temporary missing cargo part must not unload the ship.
 raw.crew=newIds.filter(id=>id!=null);raw.flex=compact(newIds.slice(ROLES.length));
 raw.part=fittedParts[0];raw.extraParts=compact(fittedParts.slice(1));raw.gear=gear;
 const remainingRepair=shipRepairUntil(f,hullId,now);
 if(remainingRepair&&crew.some(c=>c.role==='Engineer'))f.jumpStatus[hullId].repairUntil=Math.min(remainingRepair,now+ENGINEER_REPAIR_MS);
 return report;
}
