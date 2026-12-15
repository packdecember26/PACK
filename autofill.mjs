import {fateStatsAt,itemCopies,itemCopyHolder,itemSlots,fateCanEquipItem,equipItemCopy,unequipItemCopy,squadSlots} from './engine.mjs?v=0.1.77';
import {fleetView,ROLES,charterCrewFits,setShipCrew,fitShipCard} from './fleet.mjs?v=0.1.77';
import {classOf} from './classes.mjs?v=0.1.49';
import {CHALICE,CROSSBOW} from './items.mjs?v=0.1.36';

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
export function autoFillGods(s){
 const best=choose(s.owned,f=>godScore(s,f)),before=squadSlots(s);
 const candidates=['guard','heal','damage'].flatMap(role=>best.filter(f=>family(f)===role).slice(0,4));
 const size=Math.min(3,candidates.length);let picked=[],top=-Infinity;
 function search(start,party){
  if(party.length===size){
   const roles=new Set(party.map(family)),sum=party.reduce((n,f)=>n+godScore(s,f),0);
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
  if(id===null||retained.has(id))continue;
  for(const [slot,copy] of itemSlots(s,id).entries()){
   if(copy&&unequipItemCopy(s,id,slot,copy.id))unequipped++;
  }
 }
 s.formation=slots;s.team=[slots[1],slots[0],slots[2]].filter(id=>id!=null);
 let gear=0;
 const special=i=>i.slug===CHALICE||i.slug===CROSSBOW;
 const loose=choose(itemCopies(s).filter(c=>!itemCopyHolder(s,c.id)),c=>(special(c)?1000:0)+(effectValue[c.slug]??40)+c.lv+(c.r??0)*20);
 for(const copy of loose){
  const recipients=picked.filter(f=>fateCanEquipItem(f,copy)&&
   itemSlots(s,f.id).includes(null)&&!itemSlots(s,f.id).some(g=>g?.slug===copy.slug));
  const target=choose(recipients,f=>itemSlots(s,f.id).filter(g=>g===null).length*100+
   (copy.slug==='bloodied-iron-mask'&&family(f)==='damage'?3:0)+(copy.slug==='barbed-silver-jewelry'&&family(f)==='heal'?3:0))[0];
  if(target&&equipItemCopy(s,target.id,itemSlots(s,target.id).indexOf(null),copy.id))gear++;
 }
 return {changed:Boolean(team||gear||unequipped),team:picked.length,gear,unequipped};
}
const partWeight={'phase-drive':12,'survey-drones':10,'cargo-deck':8};
const gearWeight={'shield-spike':16,'signal-journal':10};
function crewScore(c){
 const st=c.stats??{};
 return (c.condition==='wounded'?-1e5:0)+(c.lv??1)*35+(c.citadel?18:0)+
  (st.health??st.hp??0)*.2+(st.attack??st.damage??0)*2+(st.defense??0)+(st.healing??st.heal??0)*2+
  (c.key==='hack'?10:0);
}
export function autoFillStarship(s,hullId,now=Date.now()){
 const f=s.fleet,report={changed:false,crew:0,parts:0,gear:0};
 const view=()=>fleetView(f),getShip=()=>view().ships.find(x=>x.hull?.id===hullId);
 const raw=f?.ships.find(x=>x.hull===hullId);
 if(!raw||f.orders[hullId]||raw.partyUntil>now)return report;
 let ship=getShip();if(!ship)return report;
 for(const role of [...ROLES,...ship.flex.map((_,i)=>'Flex:'+i)]){
  if(role.startsWith('Flex:')?ship.flex[Number(role.slice(5))]:ship.primary[role])continue;
  const best=choose(view().available.filter(c=>charterCrewFits(c,role)),crewScore)[0];
  if(best&&setShipCrew(f,hullId,role,best.id,now))report.crew++;
 }
 ship=getShip();
 for(let i=0;i<ship.parts.length;i++){
  if(ship.parts[i])continue;
  const best=choose(view().available.filter(c=>c.kind==='part'),c=>c.lv*12+(partWeight[c.key]??5))[0];
  if(best&&fitShipCard(f,hullId,null,best.id,i))report.parts++;
 }
 const gear=choose(view().available.filter(c=>c.kind==='gear'),c=>c.lv*12+(gearWeight[c.key]??5));
 for(const item of gear){
  const recipients=getShip().crew.filter(c=>c.condition!=='dead'&&c.gearSlots.includes(null)&&!c.gearSlots.some(g=>g?.key===item.key));
  const target=choose(recipients,c=>c.gearSlots.filter(g=>g===null).length*100+Math.min(50,c.lv))[0];
  if(target&&fitShipCard(f,hullId,target.id,item.id,target.gearSlots.indexOf(null)))report.gear++;
 }
 report.changed=Boolean(report.crew||report.parts||report.gear);return report;
}
