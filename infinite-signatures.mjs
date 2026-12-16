// Battle-only signatures. They never mutate inventory, permanent stats, or saved teams.
export const INFINITE_TEXT=Object.freeze({
 Sunder:'Once per match, when the last ally falls, revives the whole original team at full health, doubles all combat stats, and refreshes other once-per-match abilities.',
 Reality:'Every 20s, transforms one random enemy for 10s into a random Fate one rarity lower, with 20% lower stats.',
 Parallel:'At battle start, mirrors each enemy as a permanent half-strength astral ally. When one falls, its killer is rooted for 10s.',
 Endline:'If the battle reaches 80s, her side wins.',
 Atmost:'Starts with a field around every ally. Enemies inside move 50% slower and fight with 50% lower stats. Each field shrinks to nothing over 40s.',
 Player:'At the start, copies allied item powers and their levels for 20s. Each enemy death grants its equipped item powers for 5s.',
 Seer:'Roots every enemy for 10s at the start. The first enemy to attack after the lock ends is struck by a beam for 5× Seer’s attack.',
 Ender:'Enemies take 2% more damage per second that Ender is active in the match. At 50s, executes the enemy with the most current health.',
 Every:'When an ally falls, two random enemies switch sides for 20s and attack their former teammates.'
});
export const INFINITE_BEAM_RATIO=5; // Initial balance; no additional beam effect was specified.
const nameIs=(f,name)=>f?.name===name&&!f.tempKind&&!f.crewRole&&!f.charterEnemy&&!f.starship&&!f.infForm;
const party=(b,side)=>side?b.e:b.a;
const units=b=>[...b.a,...b.e];
const acting=f=>f.cur>0&&!f.tempKind&&!f.infCharm;
const others=(b,f)=>party(b,1-f.side).filter(e=>acting(e));
const choose=(list,random)=>list.splice(Math.min(list.length-1,Math.floor(random()*list.length)),1)[0];
const enders=(b,f)=>party(b,1-f.side).some(e=>acting(e)&&nameIs(e,'Ender'));
const atmost=(b,f)=>Boolean(b.infFields?.some(field=>{
 const t=b.timeMs-field.start;if(t>=40000||t<0||field.owner.side===f.side||!field.owner.cur)return false;
 return Math.hypot(f.x-field.owner.x,f.y-field.owner.y)<=field.radius*(1-t/40000);
}));
export const infiniteSpeed=f=>(f.infWeakened?.5:1)*(f.infDoubled?2:1);
export const infiniteVulnerability=(b,f)=>b.infEnabled&&enders(b,f)?1+Math.floor(b.timeMs/1000)*.02:1;
const refreshFields=b=>{
 for(const f of units(b)){
  const next=atmost(b,f);
  if(Boolean(f.infWeakened)===next)continue;
  const factor=next?.5:2,ratio=f.cur/f.hp;
  for(const stat of ['hp','atk','heal'])f[stat]=(f[stat]??0)*factor;
  if(f.itemBase)f.itemBase=Object.fromEntries(Object.entries(f.itemBase).map(([k,v])=>[k,v*factor]));
  if(f.cur)f.cur=Math.min(f.hp,Math.max(1,Math.round(f.hp*ratio)));
  f.infWeakened=next;
 }
};
const stock=f=>[
 ...(f.itemCopies??[]),
 ...[...new Set([...(f.items??[]),f.item].filter(Boolean))].filter(slug=>!f.itemCopies?.some(c=>c.slug===slug)).map(slug=>({slug,lv:1,r:0}))
];
function borrow(f,source,until){
 f.infItems??=[];
 for(const copy of source)f.infItems.push({slug:copy.slug,lv:copy.lv??1,r:copy.r??0,until});
}
function switchSide(b,f,side){
 if(f.side===side)return;
 const from=party(b,f.side),i=from.indexOf(f);
 if(i<0)return;
 from.splice(i,1);party(b,side).push(f);f.side=side;f.focusId=null;f.focusUntil=0;f.attackTarget=null;
 b.zones=b.zones.filter(z=>z.owner!==f.id);
}
const restoreForm=f=>{
 const saved=f.infForm;if(!saved)return;
 const ratio=f.cur/f.hp,statFactor=saved.weakened===Boolean(f.infWeakened)?1:f.infWeakened?.5:2;
 for(const [key,value] of Object.entries(saved.props))f[key]=value;
 f.hp*=statFactor;f.atk*=statFactor;f.heal*=statFactor;
 if(f.itemBase)f.itemBase=Object.fromEntries(Object.entries(f.itemBase).map(([k,v])=>[k,v*statFactor]));
 f.cur=ratio>0?Math.min(f.hp,Math.max(1,Math.round(f.hp*ratio))):0;
 f.infForm=null;f.streak=0;f.lastHit=null;
};
function reshape(b,source,to,replacement,emit){
 const ratio=to.cur/to.hp;
 const props=Object.fromEntries(['name','klass','role','symbol','r','hp','atk','heal','type','statRarity','items','item','itemCopies','itemBase','infItems'].map(k=>[k,to[k]]));
 to.infForm={props,until:b.timeMs+10000,weakened:Boolean(to.infWeakened)};
 for(const k of ['name','klass','role','symbol','r','type','statRarity'])to[k]=replacement[k];
 for(const k of ['hp','atk','heal'])to[k]=(replacement[k]??0)*.8*(to.infWeakened?.5:1);
 to.cur=Math.min(to.hp,Math.max(1,Math.round(to.hp*ratio)));to.items=[];to.item=null;to.itemCopies=[];to.infItems=[];
 to.itemBase={hp:to.hp,atk:to.atk,heal:to.heal};
 to.streak=0;to.lastHit=null;emit(b,'infinite-reality',source,to,0);
}
function openingFor(b,f,{emit,place,initTwins}){
 const foe=others(b,f);
 if(nameIs(f,'Seer')){
  f.infSeer={at:b.timeMs+10000,fired:false};
  for(const e of foe){e.rootUntil=Math.max(e.rootUntil,b.timeMs+10000);emit(b,'infinite-root',f,e,0);}
 }
 if(nameIs(f,'Player')){
  borrow(f,party(b,f.side).filter(a=>a!==f).flatMap(stock),b.timeMs+20000);
  initTwins?.(b,f);
  emit(b,'infinite-player',f,f,0);
 }
 if(nameIs(f,'Parallel')){
  for(const [i,prototype] of foe.entries()){
   const half=x=>Math.max(1,Math.floor(x*.5)),s=f.side,ally={
    id:b.infSeq--,tempKind:'parallel',tempOwner:f.id,originalSide:s,
    name:prototype.name,klass:prototype.klass,role:prototype.role,symbol:prototype.symbol,r:prototype.r,
    hp:half(prototype.hp),atk:half(prototype.atk),heal:prototype.heal?half(prototype.heal):0,tempUntil:Infinity
   };ally.cur=ally.hp;
   place(ally,party(b,s).length,s,16+i*33,s?38:62,f.temper,b.timeMs+350);party(b,s).push(ally);
   emit(b,'infinite-mirror',f,ally,0);
  }
 }
}
export function infiniteStart(b,hooks){
 b.infEnabled=b.infAllowed!==false&&units(b).some(f=>Object.hasOwn(INFINITE_TEXT,f.name)&&nameIs(f,f.name));
 if(!b.infEnabled)return;
 b.infFields=[];b.infSeq=-2000000;b.infRevived=[false,false];b.infCharmQueue=[];
 for(const f of units(b))f.originalSide=f.side;
 b.infOriginals=[b.a.filter(f=>!f.twinOf),b.e.filter(f=>!f.twinOf)];
 for(const f of units(b).filter(acting)){
  if(nameIs(f,'Atmost'))for(const a of party(b,f.side))if(!a.tempKind&&!b.infFields.some(x=>x.owner===a))b.infFields.push({owner:a,radius:a===f?60:45,start:b.timeMs});
  if(nameIs(f,'Reality'))f.infNext=b.timeMs+20000;
  openingFor(b,f,hooks);
 }
 refreshFields(b);
}
export function infiniteDeath(b,fallen,killer,{emit,random}){
 if(!b.infEnabled)return;
 if(fallen.tempKind==='parallel'&&killer?.cur){
  killer.rootUntil=Math.max(killer.rootUntil,b.timeMs+10000);
  emit(b,'infinite-root',fallen,killer,0);
 }
 if(fallen.tempKind||fallen.twinOf)return;
 const side=fallen.originalSide??fallen.side;
 for(const player of party(b,1-side).filter(f=>acting(f)&&nameIs(f,'Player')))borrow(player,stock(fallen),b.timeMs+5000);
 const controller=party(b,side).find(f=>acting(f)&&nameIs(f,'Every'));
 if(controller){
  const pool=others(b,controller).filter(f=>!b.infCharmQueue.some(q=>q.target===f));
  for(let i=0;i<2&&pool.length;i++)b.infCharmQueue.push({by:controller,target:choose(pool,()=>random(b))});
 }
}
export function infiniteBeforeAttack(b,attacker,{emit,damage}){
 if(!b.infEnabled)return true;
 for(const seer of party(b,1-attacker.side).filter(f=>acting(f)&&nameIs(f,'Seer'))){
  const q=seer.infSeer;if(!q||q.fired||b.timeMs<q.at)continue;
  q.fired=true;damage(seer,attacker,seer.atk*INFINITE_BEAM_RATIO,'infinite-seer');
  if(!attacker.cur)return false;
 }
 return true;
}
export function infiniteExpire(b){
 if(!b.infEnabled)return;
 for(const f of units(b)){
  if(f.infCharm&&(!f.cur||f.infCharm.until<=b.timeMs)){switchSide(b,f,f.originalSide);f.infCharm=null;}
  if(f.infForm?.until<=b.timeMs||f.infForm&&!f.cur)restoreForm(f);
  if(f.infItems?.length)f.infItems=f.infItems.filter(c=>c.until>b.timeMs);
 }
 refreshFields(b);
}
export function infiniteTick(b,hooks){
 if(!b.infEnabled)return;
 const {emit,random,replacement,execute}=hooks;
 for(const {by,target} of b.infCharmQueue.splice(0)){
  if(!by.cur||!target.cur||target.infCharm)continue;
  target.infCharm={until:b.timeMs+20000,by:by.id};
  switchSide(b,target,by.side);emit(b,'infinite-charm',by,target,0);
 }
 for(const f of units(b).filter(acting)){
  if(nameIs(f,'Reality')&&f.infNext<=b.timeMs){
   const candidates=others(b,f).filter(e=>!e.infForm&&!e.crewRole&&!e.charterEnemy&&!e.starship);
   const to=candidates.length&&choose(candidates,()=>random(b));
   const card=to&&replacement(to,random(b));
   f.infNext=b.timeMs+20000;if(card)reshape(b,f,to,card,emit);
  }
  if(nameIs(f,'Ender')&&b.timeMs>=50000&&!f.infExecuted){
   const enemy=others(b,f).sort((a,c)=>c.cur-a.cur||a.id-c.id)[0];
   if(enemy){f.infExecuted=true;execute(f,enemy);}
  }
 }
}
export const countsForOutcome=f=>!f.tempKind||f.tempKind==='parallel';
export const teamAlive=(b,side)=>units(b).some(f=>f.cur&&(f.originalSide??f.side)===side&&countsForOutcome(f));
export function infiniteRescue(b,side,hooks){
 if(!b.infEnabled||b.infRevived[side]||teamAlive(b,side))return false;
 const squad=b.infOriginals[side],sunder=squad.find(f=>nameIs(f,'Sunder'));
 if(!sunder)return false;
 b.infRevived[side]=true;
 for(const f of squad){
  restoreForm(f);
  if(f.infCharm){switchSide(b,f,side);f.infCharm=null;}
  for(const k of ['hp','atk','heal'])f[k]=(f[k]??0)*2;
  f.infDoubled=true;f.cur=f.hp;f.mythicRevived=false;f.savedFatal=false;f.usedMedkit=false;
  f.infExecuted=false;f.infSeer=null;f.infItems=[];f.faithpieceSpent=false;f.hourglassSpent=false;f.coffinCount=0;f.coffinSealed=false;f.rareRevived=false;
  f.ward=0;f.bonusHp=0;f.celestialShield=0;f.rootUntil=0;f.staggerUntil=0;f.nextActAt=b.timeMs+500;
  hooks.init(f);hooks.emit(b,'infinite-revive',sunder,f,f.cur);
 }
 if(b.rareFirstDeath)b.rareFirstDeath[side]=false;
 if(b.rareResurrections)b.rareResurrections=b.rareResurrections.filter(x=>!squad.includes(x.unit));
 for(const f of squad)openingFor(b,f,hooks);
 return true;
}
export const infiniteDeadline=b=>b.infEnabled&&b.timeMs>=80000?[0,1].filter(side=>b.infOriginals[side]?.some(f=>f.name==='Endline'&&(f.originalSide??f.side)===side)):[];
export function activeBattleItemCopy(f,slug){
 let best=f?.itemCopies?.find(c=>c.slug===slug);
 for(const copy of f?.infItems??[])if(copy.slug===slug&&(!best||(copy.r??0)>(best.r??0)||(copy.r??0)===(best.r??0)&&copy.lv>best.lv))best=copy;
 return best;
}
