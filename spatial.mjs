import {applyTriangleBonus} from './triangle-balance.mjs?v=0.1.223';
import {therianSignatureTick,memnonRescue,memnonNeedsLastStand} from './therian-signatures.mjs?v=0.1.202';
import {rewindBoost,eternalStart,eternalTick,eternalMove,eternalRate,eternalShareDamage,eternalShareHeal,eternalFatal,eternalDeath} from './original-eternals.mjs?v=0.1.215';
import {applyRewind,rewindFrame} from './original-eternal-rewind.mjs?v=0.1.201';
import {astralStart,astralHeal,astralDeath,astralTick} from './astral-god-effects.mjs?v=0.1.215';
import {mythicRelicStart,mythicRelicHeal,mythicRelicDeath,mythicRelicTick} from './mythic-god-effects.mjs?v=0.1.215';
import {legendaryRelicStart,legendaryRelicTick,legendaryRelicDeath,legendaryRelicHeal} from './legendary-god-effects.mjs?v=0.1.215';
import {epicRelicStart,epicRelicTick,epicRelicDeath,epicRelicHeal,epicRelicHit} from './epic-god-effects.mjs?v=0.1.215';
import {charterCrewEffect} from './charter-crew-release.mjs?v=0.1.217';
import {highSignatureHit,highSignatureDeath,highSignatureRescue,highSignatureTick,NEW_SIGNATURES} from './high-signatures.mjs?v=0.1.181';
import {goddessNumber as g} from './ability-values.mjs?v=0.1.160';
import {infiniteStart,infiniteTick,infiniteExpire,infiniteDeath,infiniteSpeed,infiniteVulnerability,infiniteBeforeAttack,teamAlive,infiniteRescue,infiniteDeadline} from './infinite-signatures.mjs?v=0.1.189';
import {hushShieldBreak,reduceProjectile,releaseSaintsThread} from './uncommon-relics.mjs?v=0.1.215';
import {trackMvp} from './battle-mvp.mjs?v=0.1.215';
import {combatItemAbility} from './item-ability-scaling.mjs?v=0.1.189';
import {rareVisible,rareSpendVision,rareStart,rareHeal,rareMoveSpeed,rareDeath,rarePending,rareReflect,rareTick,tryCoffinSeal} from './rare-item-effects.mjs?v=0.1.215';
import {uncommonHeal,uncommonAttack,tryMuleta,muletaBonus,isBlinded,useArrowhead,godItem,lockedTarget,uncommonHit,uncommonAction,uncommonDeath,pulseGraveCandles,UNCOMMON_ITEMS} from './uncommon-item-effects.mjs?v=0.1.215';
import {signatureValue as sv} from './signature-scaling.mjs?v=0.1.215';
import {celestial,partyOf,tearDamage,grantHealing,healingBlocked,celestialSpeed,tomeRoots,celestialStart,celestialDeath,celestialAttacked,celestialAttack,celestialHit,celestialExpire,celestialTick} from './celestial-fates.mjs?v=0.1.215';
import {MYTHIC_RULES as MYTHIC,isMythic,evasionChance,mythicRingStrength} from './mythic.mjs?v=0.1.215';
import {moveProjectiles,shotPath} from './projectiles.mjs?v=0.1.105';
import {flyStarships,SHIP_RANGE} from './starship-combat.mjs?v=0.1.20';
import {steerZones} from './zone-steering.mjs?v=0.1.49';
import {captureItemUses} from './battle-item-feed.mjs?v=0.1.188';
import {wholeStat} from './display-stats.mjs?v=0.1.6';
import {ITEM_RULES,effectFor,targetable,hasItem,attackReach,initItems,speedForItem,spendItemAction,breakRitualShield,triggerCloak,flowerDestination,pulseFlowers,grantBarbs,triggerDeathItems} from './item-effects.mjs?v=0.1.215';
export const BEAT_MS=500, MELEE_RANGE=23, MEND_RANGE=46, WARD_RANGE=49, MAX_FIGHT_MS=95000;
const MELEE_PURSUE_MS=3400;
// The main ring is a fixed class rhythm, independent of action or random seed.
export const CLASS_COOLDOWN_MS=Object.freeze({Assassin:1270,Knight:1410,Warrior:1430,Cleric:1560,Priestess:1600,Paladin:1640,Guardian:1660,Healer:1690,Templar:1770});
export const CLASS_EFFECTS=Object.freeze({priestessBonus:.30,templarDamage:.22,templarArmor:.35,guardianPerEnemy:.10,guardianMax:.45,warriorPerHit:.12,warriorMaxStacks:5,assassinBack:.55,interruptCooldown:3200});
const readyTime=f=>Math.max(f.nextActAt,f.staggerUntil);
export const TURN_SPEED=5.4, FACE_TOLERANCE=Math.PI/10;
const signedAngle=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
const bearing=(from,to)=>Math.atan2(to.y-from.y,to.x-from.x);
export const facingError=(from,to)=>from.id===to.id?0:Math.abs(signedAngle(from.facing,bearing(from,to)));
export const DIST=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
import {classOf as baseClassOf,fighterRole as baseFighterRole} from './classes.mjs?v=0.1.215';
import {isTherian} from './roster.mjs?v=0.1.215';
export {baseFighterRole as fighterRole};
const activeTherian=f=>f.therianRules===true&&isTherian(f);
const classOf=f=>activeTherian(f)?'Therian':baseClassOf(f);
const fighterRole=f=>activeTherian(f)?'Damage':baseFighterRole(f);
const ROAR_RANGE=53;
function therianRoll(f){
 let key=f.therianState??((Math.floor(f.temper*4294967296)^Math.imul(f.id,3266489917)^0xb57212df)>>>0);
 key=(Math.imul(key,1664525)+1013904223)>>>0;f.therianState=key;return key/4294967296;
}
function planTherian(f){
 const roll=therianRoll(f);
 f.therianMode=roll<.38?'burst':roll<.65?'charge':roll<.86?'roar':'prowl';
 f.therianBurst=f.therianMode==='burst'?3:0;
}
function therianCooldown(f,kind){
 if(kind==='therian-windup')return 570;
 if(kind==='therian-roar'){planTherian(f);return 1070;}
 if(kind==='therian-charged'){f.therianWindup=false;planTherian(f);return 1090;}
 if(kind==='therian-burst'&&--f.therianBurst>0)return 270;
 planTherian(f);return kind==='therian-burst'?890:975;
}
export const RADIUS={heal:MEND_RANGE,cleric:28,aid:42,shield:29,weaken:26,cover:31,charge:33,ward:WARD_RANGE,word:32};
const backline=f=>['Healer','Priestess'].includes(classOf(f));
const FORM=[[50,65],[24,81],[76,81],[50,85]];
const crewFormation=[...([62,82,42].flatMap(y=>[12,30,50,70,88].map(x=>[x,y])))];
const battleSlots=party=>[...FORM,...crewFormation].filter(Boolean)
 .filter(([x,y])=>party.every(f=>!overlaps({x,y},f)));
const vanguardRole=f=>f.crewRole==='Warfighter'||f.crewRole==='Bandit';
const crewRange=f=>vanguardRole(f)?52:39;
const crewCooldown=f=>vanguardRole(f)?250:2400;
function priorityFoes(foes,f,b){
 const visible=rareVisible(b,f,foes),images=visible.filter(f=>f.tempKind==='afterimage');
 const alive=images.length?images:visible,vanguard=alive.filter(vanguardRole);
 return vanguard.length?vanguard:alive;
}
const crewEquipment=(f,key)=>f.crewGearPerks?.[key]??(f.crewGear===key?(f.crewPerks??{}):null);
const gearRange=53,HANDGUN_MS=3100,BURN_MS=4200,BURN_TICK=1000;

// A token is 15% × 18% on-screen. Reserve slightly more than its label, HP bar and badge combined.
export const GAP_X=16.5, GAP_Y=19.25;
export const overlaps=(a,b)=>Math.abs(a.x-b.x)<GAP_X&&Math.abs(a.y-b.y)<GAP_Y;
const X_MIN=12,X_MAX=88,Y_MIN=13,Y_MAX=86;
const inside=p=>({x:clamp(p.x,X_MIN,X_MAX),y:clamp(p.y,Y_MIN,Y_MAX)});
const moveSpeed={Tank:19,Damage:24,Flanker:30,Support:21};
const live=side=>side.filter(f=>f.cur>0);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const nearest=(f,list)=>list.reduce((best,x)=>!best||DIST(f,x)<DIST(f,best)?x:best,null);
const byNeed=(a,b)=>a.cur/a.hp-b.cur/b.hp||b.atk-a.atk||a.id-b.id;
const alliesIn=(f,friends,radius)=>friends.filter(a=>a!==f&&a.tempKind!=='afterimage'&&DIST(f,a)<=radius).sort(byNeed);
const attackPower=f=>f.atk*2+f.hp*.48+(f.heal??0)*.8;
const offGuard=(defender,attacker)=>facingError(defender,attacker)>=Math.PI*2/3;
const moveToward=(f,goal,step,stop=0)=>{
 const d=DIST(f,goal);if(d<=stop||d===0)return {x:f.x,y:f.y};
 const k=Math.min(step,d-stop)/d;return {x:f.x+(goal.x-f.x)*k,y:f.y+(goal.y-f.y)*k};
};
function placeFate(f,i,side,x,y,temper,at=0){
 const role=fighterRole(f),sign=side===0?1:-1;
 const lane=i%3===1?19:i%3===2?81:(side===0?81:19);
 Object.assign(f,{x,y,side,facing:side===0?-Math.PI/2:Math.PI/2,homeX:x,homeY:50+sign*31,lane,pathKey:null,pathReady:false,focusId:null,focusUntil:0,temper,readyAt:at,nextActAt:at,actAt:at,staggerAt:0,ward:0,blessing:0,staggerUntil:0,streak:0,lastHit:null,skipActionBy:null,slot:i,orbitSign:(i+side)%2?1:-1,heading:null,retreatUntil:0,retreatX:x,lastContribution:at,rootUntil:0,disarmUntil:0,mythicNextAt:at});
 initItems(f);
 if(activeTherian(f)){f.therianState=undefined;f.therianWindup=false;planTherian(f);f.therianEvasion=.14+therianRoll(f)*.16;}
 if(role==='Support')f.homeX=i===0?(side===0?65:35):x;
}
export function startSpatial(b,rng=Math.random){
 if(b.therianCombat)for(const f of [...b.a,...b.e]){
  f.therianRules=true;
  if(isTherian(f))f.role='Damage';
 }
 if(b.therianCombat&&[...b.a,...b.e].some(f=>f.type==='Therian'&&['Reliquary','Nullwake','Memnon'].includes(f.name)))b.therianSignatures=true;
 b.enemyTotal=b.e.length;b.wave=1;b.waves=Math.ceil(b.e.length/3);
 b.reinforcements=b.e.splice(3);
 if(b.triangleBalance===true&&!b.galaxy&&!b.shipDuel){
  b.triangleProfiles={allies:applyTriangleBonus(b.a),enemies:applyTriangleBonus(b.e)};
 }
 // Reserve the opposite opening positions before laying out a full Charter crew.
 // Without this, the eighth crewmate can spawn on top of the first opponent.
 const opening=side=>{
  const party=side===0?b.a:b.e;
  return party.flatMap((f,i)=>{
   if(f.crewRole)return [];
   const [x,y]=FORM[side===0?([1,0,2][f.startSlot]??i):i]??FORM[0];
   return [{x,y:side===0?y:100-y}];
  });
 };
 const reserved=[opening(0),opening(1)];
 for(const [side,party] of [[0,b.a],[1,b.e]])party.forEach((f,i)=>{
  const lane=side===0?([1,0,2][f.startSlot]??i):i;
  const fixed=FORM[lane]??FORM[0];
  const blocked=[...party.slice(0,i),...reserved[1-side]].map(p=>({x:p.x,y:side===0?p.y:100-p.y}));
  const [x,y]=f.crewRole?(battleSlots(blocked)[0]??[50,85]):fixed;
  placeFate(f,i,side,x,side===0?y:100-y,rng());
  if(f.crewRole)f.gearNextAt=0;
 });
 // Each Chalice creates one battle-only twin, never a collectible card or a wave spawn.
 const packs=b.a.filter(f=>crewEquipment(f,'supply-backpack'));
 const occupiedIds=new Set([...b.a,...b.e,...b.reinforcements].map(f=>f.id));
 let twinId=1;
 for(const [side,party] of [[0,b.a],[1,b.e]]){
  for(const original of party.filter(f=>(classOf(f)==='Healer'||hasItem(f,'subclassing-textbook'))&&hasItem(f,'magic-twin-chalice')&&f.cur>=2)){
   const open=[FORM[party.length],...FORM,[12,59],[88,59],...crewFormation].filter(Boolean)
    .find(([x,y])=>party.every(f=>!overlaps({x,y:side===0?y:100-y},f)));
   if(!open)continue;
   const hp=original.cur,fraction=effectFor(original,'magic-twin-chalice').twin;
   while(occupiedIds.has(twinId))twinId++;
   const clone={...original,id:twinId,twinOf:original.id,item:null,items:[],itemCopies:[],cur:Math.floor(hp*fraction)};
   original.cur=Math.ceil(hp*fraction);
   const [x,y]=open;placeFate(clone,party.length,side,x,side===0?y:100-y,rng());
   party.push(clone);occupiedIds.add(twinId);
  }
 }
 b.reinforcements.forEach(f=>f.reserveTemper=rng());
 for(const f of b.a)if(packs.length)f.bonusHp=Math.round(f.hp*(packs.includes(f)?(crewEquipment(f,'supply-backpack')?.wearerHealth??15):Math.max(...packs.map(c=>crewEquipment(c,'supply-backpack')?.teamHealth??10)))/100);
 b.burnImmune=b.a.some(f=>f.crewKey==='pilotlight');
 captureItemUses(b,[...b.a,...b.e].flatMap(f=>[
  ...(f.twinOf!=null?[{kind:'twin',from:f.twinOf,at:0}]:[]),
  ...(packs.includes(f)?[{kind:'supply-backpack',from:f.id,at:0}]:[])
 ]));
 Object.assign(b,{timeMs:0,turn:0,cursor:[0,0],actions:[],count:0,zones:[],projectiles:[],shotSequence:0,mythicRandom:(Math.floor((b.a[0]?.temper??0)*4294967296)^0x76656172)>>>0});
 if(b.galaxy){
  const bracer=b.a.find(f=>f.cur&&f.crewKey==='bracer');
  if(bracer)for(const ally of b.a)if(ally.cur)ally.bonusHp=(ally.bonusHp??0)+Math.round(ally.hp*.20);
  for(const f of b.a)if(f.cur&&f.crewKey==='danger')for(const x of [26,74])b.zones.push({
   owner:f.id,side:f.side,x,y:31,kind:'danger-field',radius:25,until:10000,next:500
  });
 }
 if(b.galaxy&&!b.shipDuel){releaseCrewEffects(b);releaseGearEffects(b);captureItemUses(b,b.actions);}
 infiniteStart(b,infiniteHooks(b));
 rareStart(b);
 b.onHeal=onSuccessfulHeal;
 epicRelicStart(b,charterEvent);
 legendaryRelicStart(b,charterEvent);
 mythicRelicStart(b,charterEvent);
 astralStart(b,charterEvent);
 if((b.epicGodItems||b.legendaryGodItems||b.mythicGodItems||b.astralGodItems)&&b.actions.length)captureItemUses(b,b.actions);
 celestialStart(b,charterEvent,mythicRandom);
 if(b.highSignatures&&[...b.a,...b.e,...b.reinforcements].some(f=>Object.hasOwn(NEW_SIGNATURES,f.name))){
  b.highHooks=highHooks(b);highSignatureTick(b,b.highHooks,true);
 }
 for(const f of [...b.a,...b.e])if(isMythic(f,'Homeward')&&f.cur){
  const foes=(f.side===0?b.e:b.a).filter(targetable);
  const to=foes[Math.floor(mythicRandom(b)*foes.length)];
  if(to)for(let i=0;i<g(b,f,3,'count');i++)fireProjectile(b,{kind:'mythic-arrow',from:f,to,opening:true},mythicDamage(b,f,sv(b,f,MYTHIC.arrowBurstDamage)));
  f.mythicNextAt=g(b,f,MYTHIC.arrowMs,'down');
 }
 if(b.originalEternals){eternalStart(b,charterEvent);if(b.eternal)rewindFrame(b,true);}
 return b;
}
const highHooks=b=>({heal:grantHealing,healBlocked:healingBlocked,damage:(from,to,raw,kind)=>signatureDamage(b,from,to,raw,kind),emit:charterEvent,targetable});
function onSuccessfulHeal(b,from,to,amount){
 trackMvp(b,from,to,amount,'healing');
 uncommonHeal(b,from,to);
 if(from.cur&&from!==to&&from.side===to.side&&grantBarbs(from,to))
  charterEvent(b,'barbs',from,to,0);
 rareHeal(b,from,to,charterEvent);
 epicRelicHeal(b,from,to,charterEvent);
 legendaryRelicHeal(b,from,to,amount,{emit:charterEvent,heal:grantHealing});
 mythicRelicHeal(b,from,to,amount,charterEvent);
 astralHeal(b,from,to,amount,{emit:charterEvent,heal:grantHealing});
 if(b.eternal&&!b.originalIonSharing){
  b.originalIonSharing=true;
  try{eternalShareHeal(b,from,to,amount,grantHealing);}finally{b.originalIonSharing=false;}
 }
}
function onDeath(b,fallen,killer){
 infiniteDeath(b,fallen,killer,infiniteHooks(b));
 if(fallen.tempKind)return;
 rareDeath(b,fallen,killer,charterEvent);
 uncommonDeath(b,fallen,charterEvent);
 triggerDeathItems(b,fallen,killer);celestialDeath(b,fallen,charterEvent);
 if(b.highHooks)highSignatureDeath(b,fallen,b.highHooks);
 epicRelicDeath(b,fallen,charterEvent);
 legendaryRelicDeath(b,fallen,{emit:charterEvent,heal:grantHealing});
 mythicRelicDeath(b,fallen,charterEvent);
 astralDeath(b,fallen,{emit:charterEvent,heal:grantHealing,targetable,distance:DIST});
 eternalDeath(b,fallen,killer,charterEvent,onDeath);
}
// Preserve the original entry lanes whenever free. A full crew can cover
// every one of those lanes, so reserves must also have a safe wider search.
const waveEntryLanes=[15,35,55].flatMap(y=>[50,31,69,12,88].map(x=>({x,y})));
const waveFallbackLanes=Array.from({length:19},(_,i)=>Y_MIN+4*i)
 .flatMap(y=>Array.from({length:20},(_,i)=>X_MIN+4*i).map(x=>({x,y})));
const waveClearance=(p,o)=>Math.max(Math.abs(p.x-o.x)/GAP_X,Math.abs(p.y-o.y)/GAP_Y);
function reserveEntry(occupied){
 const primary=waveEntryLanes.find(p=>!occupied.some(o=>overlaps(o,p)));
 if(primary)return primary;
 let best=waveFallbackLanes[0],score=-Infinity;
 for(const p of waveFallbackLanes){
  let space=Infinity;
  for(const o of occupied)space=Math.min(space,waveClearance(p,o));
  if(space>=1)return p;
  if(space>score){best=p;score=space;}
 }
 return best; // finite even if a future ability fills almost the entire arena
}
function nextWave(b){
 const party=b.reinforcements.splice(0,3);
 if(!party.length)return false;
 b.wave++;b.waveAt=b.timeMs;
 b.e=party;b.cursor[1]=0;
 b.zones=b.zones.filter(z=>z.side===0);
 // Reserves drop into any free tile near the top; the squad stays where it
 // is and keeps health, fallen markers, cooldowns, and friendly effects.
 const occupied=live(b.a).filter(f=>f.tempKind!=='afterimage');
 party.forEach((f,i)=>{
  const at=reserveEntry(occupied);
  placeFate(f,i,1,at.x,at.y,f.reserveTemper,b.timeMs+300+i*100);
  occupied.push(f);
 });
 return true;
}
function attackScore(f,e,foes){
 const role=fighterRole(f),distance=DIST(f,e),weak=1-e.cur/e.hp;
 if(role==='Tank')return (e.role==='Tank'?42:0)-distance+weak*6;
 const screened=e.role!=='Tank'&&foes.some(g=>g.role==='Tank'&&screenBetween(g,f,e,false));
 const prefer=e.role==='Support'?(role==='Flanker'?29:18)+Math.floor(f.temper*15):
  e.role==='Damage'?(f.temper>.55?16:7):f.temper>.8?12:0;
 return prefer-distance*.76+weak*16-(screened?12:0)+(distance<=MELEE_RANGE?12:0);
}
export function preferredTarget(f,foes,b,friends=[],measuring=false){
 const lock=lockedTarget(b,f,(from,to)=>rareVisible(b,from,[to]).length>0);if(lock!==undefined)return lock;
 foes=priorityFoes(foes,f,b);if(!foes.length)return null;
 const klass=classOf(f),close=nearest(f,foes);
 if(klass==='Therian')return f.therianMode==='prowl'?foes.reduce((a,e)=>e.cur/e.hp<a.cur/a.hp?e:a):close;
 if(usesKit(b,f)){
  if(klass==='Assassin'||klass==='Priestess')return weakest(foes);
  if(klass==='Knight')return healerThreat(f,foes,friends)??close;
  if(klass==='Warrior')return strongest(foes);
  return close;
 }
 if(klass==='Healer'&&friends.length>1)return null;
 if(backline(f))return close;
 if(klass==='Warrior')return foes.reduce((best,e)=>attackPower(e)>attackPower(best)?e:best);
 if(klass==='Assassin')return foes.reduce((best,e)=>e.cur<best.cur||e.cur===best.cur&&attackPower(e)<attackPower(best)?e:best);
 if(klass==='Knight'&&!measuring&&!b.classRedesign){
  const healers=friends.filter(a=>classOf(a)==='Healer');
  const threats=foes.filter(e=>healers.includes(preferredTarget(e,friends,b,foes,true)));
  if(threats.length)return nearest(f,threats);
 }
 // Preserve the established movement and target rotation for the remaining classes.
 if(b.timeMs-f.lastContribution>=MELEE_PURSUE_MS&&DIST(f,close)>MELEE_RANGE)return close;
 if(f.role!=='Tank'&&f.focusUntil>b.timeMs){
  const locked=foes.find(e=>e.id===f.focusId);if(locked)return locked;
 }
 const picked=foes.reduce((best,e)=>!best||attackScore(f,e,foes)>attackScore(f,best,foes)?e:best,null);
 if(!measuring&&f.role!=='Tank'){
  f.focusId=picked.id;f.focusUntil=b.timeMs+850+f.temper*650;
 }
 return picked;
}
function pointFrom(a,b,step){
 const d=DIST(a,b)||1;return {x:a.x+(b.x-a.x)*step/d,y:a.y+(b.y-a.y)*step/d};
}
function searchGoal(f,friends,step,b){
 // Sweep a lane instead of using a cloaked opponent's live coordinates.
 const phase=b.timeMs/1050+f.slot*1.55+(f.side===0?0:Math.PI);
 const homeSide=f.side===0?1:-1;
 const centerY=50+homeSide*(backline(f)?20:9);
 const follow=healerFollowTarget(b,f,friends);
 if(follow&&DIST(f,follow)>MEND_RANGE-9)return moveToward(f,follow,step,MEND_RANGE-13);
 if(follow&&follow.cur<follow.hp)return f;
 const patient=classOf(f)==='Healer'&&friends.length>1?
  friends.filter(a=>a!==f&&a.cur<a.hp).sort(byNeed)[0]:null;
 if(patient&&DIST(f,patient)>MEND_RANGE-5)return moveToward(f,patient,step,MEND_RANGE-8);
 return moveToward(f,inside({
  x:clamp(f.homeX,23,77)+Math.cos(phase)*9,
  y:centerY+Math.sin(phase)*10
 }),step,.5);
}
function goal(f,friends,foes,step,b){
 const role=fighterRole(f),klass=classOf(f),flower=flowerDestination(b,f);
 if(flower)return moveToward(f,flower,step,flower.radius-5);
 foes=priorityFoes(foes,f,b);const closest=nearest(f,foes);if(!closest)return searchGoal(f,friends,step,b);
 if(f.crewRole){
  const distance=DIST(f,closest),range=crewRange(f),point=vanguardRole(f);
  if(distance>range-4)return moveToward(f,closest,step,range-7);
  if(!distance)return f;
  const min=point?23:29,ux=(f.x-closest.x)/distance,uy=(f.y-closest.y)/distance;
  const radial=clamp((min-distance)/8,-.75,.8),turn=f.orbitSign*(point?.31:.50);
  return inside({x:f.x+step*(ux*radial-uy*turn),y:f.y+step*(uy*radial+ux*turn)});
 }
 if(backline(f)){
  // A healer follows the team, not a fixed home lane. If threatened, keep
  // the existing retreat behavior; don't run through an enemy to reach an ally.
  const follow=healerFollowTarget(b,f,friends),safe=DIST(f,closest)>=18&&b.timeMs>=f.retreatUntil;
  if(follow&&safe){
   if(DIST(f,follow)>MEND_RANGE-9)return moveToward(f,follow,step,MEND_RANGE-13);
   if(follow.cur<follow.hp)return f;
  }
  const kit=usesKit(b,f),patient=kit?needy(b,f,friends)[0]:friends.filter(a=>a!==f&&a.cur<a.hp).sort(byNeed)[0];
  const supportOnly=kit?Boolean(patient&&patient!==f):klass==='Healer'&&friends.length>1;
  const sign=f.side===0?1:-1;
  let home={x:clamp(f.homeX+Math.sin(b.timeMs/(530+f.temper*180)+f.slot*2.1)*6,20,80),y:f.homeY};
  if(patient&&supportOnly&&DIST(f,patient)>MEND_RANGE-5){
   const toward=pointFrom(patient,home,MEND_RANGE-7);
   home={x:clamp(toward.x,f.homeX-20,f.homeX+20),y:sign===1?clamp(toward.y,48,83):clamp(toward.y,17,52)};
  }
  if(DIST(f,closest)<18&&b.timeMs>=f.retreatUntil){
   f.retreatX=clamp(f.x+(f.x>=closest.x?16:-16),22,78);
   f.retreatUntil=b.timeMs+780;
  }
  if(b.timeMs<f.retreatUntil){
   home.x=f.retreatX;home.y=sign===1?85:15;
  }else if(!supportOnly&&DIST(f,closest)>WARD_RANGE-4){
   const line=pointFrom(closest,home,WARD_RANGE-10);
   const onlySupports=friends.every(backline);
   home={x:clamp(line.x,17,83),y:sign===1?clamp(line.y,onlySupports?30:48,83):clamp(line.y,17,onlySupports?70:52)};
  }
  return moveToward(f,home,step,1.7);
 }
 const aim=preferredTarget(f,foes,b,friends);if(!aim)return f;
 const distance=DIST(f,aim),reach=attackReach(f,MELEE_RANGE);
 if(reach>MELEE_RANGE&&distance>29){
  if(distance>reach-3)return moveToward(f,aim,step,reach-5);
  const ux=(f.x-aim.x)/distance,uy=(f.y-aim.y)/distance;
  return inside({x:f.x-f.orbitSign*uy*step*.55,y:f.y+f.orbitSign*ux*step*.55});
 }
 if(klass==='Assassin'){
  // Aim for the rear of the weakest Fate. Get around its collision badge
  // via an arc instead of trying to walk through it to the rear point.
  const current=bearing(aim,f),desired=aim.facing+Math.PI,turn=signedAngle(current,desired);
  const angle=current+clamp(turn,-.9,.9);
  const point=inside({x:aim.x+21*Math.cos(angle),y:aim.y+21*Math.sin(angle)});
  if(Math.abs(turn)>.27||distance>22.1){
   const end=inside({x:aim.x+21*Math.cos(desired),y:aim.y+21*Math.sin(desired)});
   if(DIST(aim,end)>=16||distance>MELEE_RANGE)return moveToward(f,point,step,1.5);
  }
 }
 if(distance<35){
  const dx=f.x-aim.x,dy=f.y-aim.y,d=Math.hypot(dx,dy)||1;
  const rx=dx/d,ry=dy/d,reach=MELEE_RANGE-2.7;
  const pull=clamp((reach-d)/6,-1.15,1.05);
  const tangent=f.orbitSign*(.60+f.temper*.17);
  const vx=rx*pull-ry*tangent,vy=ry*pull+rx*tangent;
  const m=Math.hypot(vx,vy)||1;const stride=step*.70/m;
  return inside({x:f.x+vx*stride,y:f.y+vy*stride});
 }
 return moveToward(f,aim,step,MELEE_RANGE-2);
}
function movement(b,delta){
 const sides=[live(b.a),live(b.e)],units=sides.flat();if(!units.length)return;
 // Fallen markers stay in place but no longer block movement.
 const occupied=units.filter(f=>f.tempKind!=='afterimage');
 const wishes=units.map(f=>{
  if(f.tempKind==='afterimage'||f.rootUntil>b.timeMs||tomeRoots(b,f))return f;
  const friends=sides[f.side],foes=sides[1-f.side];
  const step=(f.dashUntil>b.timeMs?1.75:1)*speedForItem(f)*celestialSpeed(b,f)*rareMoveSpeed(f)*infiniteSpeed(f)*eternalMove(f)*moveSpeed[fighterRole(f)]*(activeTherian(f)?(f.therianMode==='charge'?1.95:f.therianMode==='prowl'?1.7:1.38):1)*delta/1000;
  const desired=goal(f,friends,foes,step,b);
  if(!b.zones.length)return desired;
  const healing=classOf(f)==='Healer'&&friends.length>1;
  const target=healing?(healerFollowTarget(b,f,friends)??friends.filter(a=>a!==f&&a.cur<a.hp).sort(byNeed)[0]):
   f.crewRole?nearest(f,priorityFoes(foes,f,b)):preferredTarget(f,foes,b,friends,true);
  const range=healing?MEND_RANGE:f.crewRole?crewRange(f):backline(f)?WARD_RANGE:attackReach(f,MELEE_RANGE);
  return steerZones(f,desired,step,{zones:b.zones,timeMs:b.timeMs,inside,seekFlowers:f.seekingFlowers,
   blocked:p=>occupied.some(o=>o!==f&&overlaps(p,o)),objective:target?{target,range}:null});
 });
 const start=Math.floor(b.timeMs/320)%units.length;
 const maxTurn=delta*.0042;
 const angleDelta=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
 // Steering is rate-limited. If an obstacle blocks the path, turn smoothly
 // before walking, rather than swapping between left and right every frame.
 for(let n=0;n<units.length;n++){
  const i=(n+start)%units.length,f=units[i],desired=wishes[i];
  const dx=desired.x-f.x,dy=desired.y-f.y,len=Math.hypot(dx,dy);if(len<.018)continue;
  const wanted=Math.atan2(dy,dx),current=f.heading??wanted;
  const turn=clamp(angleDelta(current,wanted),-maxTurn,maxTurn);
  const steering=[turn,f.orbitSign*maxTurn,-f.orbitSign*maxTurn,0];
  let moved=false;
  for(const change of steering){
   const heading=current+change;
   const p=inside({x:f.x+Math.cos(heading)*len,y:f.y+Math.sin(heading)*len});
   if(Math.hypot(p.x-f.x,p.y-f.y)<.014)continue;
   const mid={x:(f.x+p.x)/2,y:(f.y+p.y)/2};
   if(occupied.some(o=>o!==f&&(overlaps(mid,o)||overlaps(p,o))))continue;
   f.x=p.x;f.y=p.y;f.heading=heading;moved=true;break;
  }
  if(!moved)f.heading=current+f.orbitSign*maxTurn;
 }

}
function screenBetween(guard,from,to,strict=true){
 const dx=to.x-from.x,dy=to.y-from.y,len=dx*dx+dy*dy;if(len<1)return false;
 const t=((guard.x-from.x)*dx+(guard.y-from.y)*dy)/len;
 return t>.05&&t<.95&&Math.hypot(guard.x-from.x-t*dx,guard.y-from.y-t*dy)<7&&(!strict||DIST(guard,from)<=MELEE_RANGE);
}
const usesKit=(b,f)=>b.basicActionKits===true&&!f.crewRole&&!f.starship&&(!b.galaxy||f.godFate);
const needy=(b,f,friends,range=Infinity)=>friends.filter(a=>a.cur>0&&a.cur<a.hp&&DIST(f,a)<=range&&!healingBlocked(b,a)).sort(byNeed);
const followsHealerKit=(b,f)=>b.healerFollow===true&&usesKit(b,f)&&classOf(f)==='Healer';
const realTeammate=(f,a)=>a!==f&&!a.tempKind;
const healerFollowTarget=(b,f,friends)=>{
 if(!followsHealerKit(b,f))return null;
 const allies=friends.filter(a=>realTeammate(f,a)&&a.cur>0&&!healingBlocked(b,a));
 return allies.filter(a=>a.cur<a.hp).sort(byNeed)[0]??
  allies.sort((a,c)=>DIST(f,a)-DIST(f,c)||a.id-c.id)[0]??null;
};
const healerPatients=(b,f,friends)=>{
 const patients=needy(b,f,friends,MEND_RANGE);
 if(!followsHealerKit(b,f))return patients;
 return patients.filter(a=>a.tempKind!=='afterimage').sort((a,c)=>Number(realTeammate(f,c))-Number(realTeammate(f,a))||byNeed(a,c));
};
const pressured=(f,foes)=>foes.filter(e=>e.attackTarget===f.id&&DIST(e,f)<=WARD_RANGE);
const healClass=f=>['Healer','Cleric','Priestess'].includes(classOf(f));
const nearestAny=(f,foes,filter=()=>true)=>nearest(f,foes.filter(filter));
const weakest=foes=>foes.reduce((best,e)=>!best||e.cur<best.cur||e.cur===best.cur&&e.id<best.id?e:best,null);
const strongest=foes=>foes.reduce((best,e)=>!best||attackPower(e)>attackPower(best)?e:best,null);
const healerThreat=(f,foes,friends)=>nearestAny(f,foes,e=>friends.some(a=>healClass(a)&&e.attackTarget===a.id)&&!e.skipActionBy&&!e.tempKind);
function chooseKit(f,friends,foes,b,canAim){
 const klass=classOf(f),attackers=foes.filter(canAim),party=alliesIn(f,friends,RADIUS.aid);
 const melee=attackers.filter(e=>DIST(f,e)<=MELEE_RANGE),near=nearest(f,melee);
 const ranged=attackers.filter(e=>DIST(f,e)<=WARD_RANGE),next=nearest(f,ranged);
 const action=(kind,to,basicAction,extra={})=>to?{kind,from:f,to,basicAction,...extra}:null;
 const shot=(to,name,extra={})=>{
  if(!to)return null;
  const kind=hasItem(f,'templar-crossbow')?'crossbow':'ward',radius=kind==='crossbow'?attackReach(f,MELEE_RANGE):WARD_RANGE;
  return DIST(f,to)<=radius?action(kind,to,name,{radius,...extra}):null;
 };
 const strike=(to,name,extra={})=>{
  if(!to)return null;
  if(hasItem(f,'templar-crossbow')&&klass!=='Cleric'&&klass!=='Assassin')return shot(to,name,extra);
  return action('hit',to,name,extra);
 };
 const target=near??(hasItem(f,'templar-crossbow')?nearestAny(f,attackers,e=>DIST(f,e)<=attackReach(f,MELEE_RANGE)):null);
 if(klass==='Healer'){
  const patients=healerPatients(b,f,friends),first=patients.find(canAim);
  if(first)return action('heal',first,'Twin Heal',{second:patients.find(a=>a!==first)??first,radius:MEND_RANGE});
  if(patients.length)return null;
  return shot(next,'Mercy Bolt');
 }
 if(klass==='Cleric'){
  if(!near)return null;
  const patients=needy(b,f,alliesIn(f,friends,RADIUS.cleric),RADIUS.cleric);
  const judgment=nearestAny(f,melee,e=>!e.tempKind&&!healingBlocked(b,e)&&e.cur<e.hp&&(healClass(e)||foes.some(x=>healClass(x)&&DIST(e,x)<=MEND_RANGE)));
  if(!patients.length&&(judgment||!healingBlocked(b,near)))return strike(judgment??near,'Judgment');
  return strike(near,'Mend Strike');
 }
 if(klass==='Priestess'){
  const patients=needy(b,f,friends,RADIUS.aid),first=patients.find(canAim);
  if(first)return action('heal',first,'Blessing',{radius:RADIUS.aid});
  if(patients.length)return null;
  return shot(weakest(ranged),'Curse Bolt');
 }
 if(klass==='Paladin'){
  const ally=party.find(a=>DIST(f,a)<=RADIUS.shield&&(a.cur<a.hp*.88||pressured(a,foes).length&&a.ward<a.hp*.03));
  return ally&&foes.some(e=>DIST(f,e)<=WARD_RANGE)?action('kit-shelter',ally,'Shelter',{radius:RADIUS.shield}):strike(target,'Shield Bash');
 }
 if(klass==='Templar'){
  const within=foes.filter(e=>DIST(f,e)<=RADIUS.weaken);
  if(within.length>=2&&!b.zones.some(z=>z.kind==='weaken'&&z.owner===f.id&&z.until>b.timeMs))return action('kit-ward',f,'Ward',{radius:RADIUS.weaken});
  if(celestial(f,'Horizon')&&next)return action('celestial-volley',next,'Sunder Armor',{radius:WARD_RANGE});
  return strike(target,'Sunder Armor');
 }
 if(klass==='Guardian'){
  const ally=alliesIn(f,friends,RADIUS.cover).find(a=>a.cur<a.hp*.63||pressured(a,foes).length>=2);
  if(ally&&(!f.kitGuard||f.kitGuard.until<=b.timeMs))return action('kit-intercede',ally,'Intercede');
  return strike(target,'Repel');
 }
 if(klass==='Knight'){
  const threat=healerThreat(f,melee,friends);
  return threat?action('interrupt',threat,'Intercept'):strike(target,'Silver Thrust');
 }
 if(klass==='Warrior'){
  const cluster=melee.length>1?melee:near?[near,...foes.filter(e=>e!==near&&DIST(f,e)<=MELEE_RANGE&&DIST(near,e)<=16)]:[];
  if(cluster.length>1)return action('hit',near,'Heavy Cleave',{others:cluster.filter(e=>e!==near)});
  return strike(strongest(melee)??target,'Challenge',{power:1.35});
 }
 if(klass==='Assassin'){
  const pressure=foes.filter(e=>DIST(f,e)<=RADIUS.shield);
  if(pressure.length&&(f.kitVanishAt??0)<=b.timeMs&&(f.cur<f.hp*.40||pressured(f,foes).length>=2||pressure.length>=2))return action('kit-vanish',f,'Vanish',{threat:nearest(f,pressure)});
  return action('backstab',weakest(melee),'Backstab');
 }
 return null;
}
const supportAction=action=>action.kind==='heal'||action.kind.startsWith('kit-');

function choose(f,friends,foes,b,{prepare=false,faced=false}={}){
 if(!foes.length)return null;
 const lock=lockedTarget(b,f,(from,to)=>rareVisible(b,from,[to]).length>0);
 foes=lock===undefined?priorityFoes(foes,f,b):lock?[lock]:[];
 const klass=classOf(f),canAim=u=>u&&(!faced||facingError(f,u)<=FACE_TOLERANCE+1e-8);
 if(f.starship){
  const foe=foes[0];
  return canAim(foe)&&DIST(f,foe)<=SHIP_RANGE?{kind:'ship-shot',from:f,to:foe,radius:SHIP_RANGE}:null;
 }
 if(f.crewRole){
  const enemy=nearest(f,foes.filter(canAim)),reach=crewRange(f);
  return enemy&&DIST(f,enemy)<=reach?{kind:'crew-shot',from:f,to:enemy,radius:reach}:null;
 }
 if(klass==='Therian'){
  if(!f.therianMode)planTherian(f);
  const inCone=foes.filter(canAim);
  const aim=preferredTarget(f,inCone,b,friends)??nearest(f,inCone);
  const near=nearest(f,inCone.filter(e=>DIST(f,e)<=MELEE_RANGE));
  if(f.therianMode==='roar'){
   const target=nearest(f,inCone.filter(e=>!e.tempKind&&!e.skipActionBy&&DIST(f,e)<=ROAR_RANGE));
   if(target)return {kind:'therian-roar',from:f,to:target,radius:ROAR_RANGE,...(usesKit(b,f)?{basicAction:'Dread Roar'}:{})};
  }
  const target=aim&&DIST(f,aim)<=MELEE_RANGE?aim:near;
  if(!target)return null;
  if(f.therianMode==='charge'&&!f.therianWindup)return {kind:'therian-windup',from:f,to:target,...(usesKit(b,f)?{basicAction:'Maul'}:{})};
  return {kind:f.therianMode==='charge'?'therian-charged':f.therianMode==='burst'?'therian-burst':'hit',from:f,to:target,...(usesKit(b,f)?{basicAction:'Maul'}:{})};
 }
 if(usesKit(b,f))return chooseKit(f,friends,foes,b,canAim);
 if(celestial(f,'Horizon')){
  const aim=nearest(f,foes.filter(canAim));
  return aim&&DIST(f,aim)<=WARD_RANGE?{kind:'celestial-volley',from:f,to:aim,radius:WARD_RANGE}:null;
 }
 if(klass==='Healer'&&friends.length>1){
  const patients=alliesIn(f,friends,RADIUS.heal);
  const first=patients.find(a=>a.cur<a.hp&&canAim(a));
  if(!first)return null;
  return {kind:'heal',from:f,to:first,second:patients.find(a=>a!==first),radius:RADIUS.heal};
 }
 if(!foes.length)return null;
 if(backline(f)){
  const enemy=nearest(f,foes.filter(canAim)),borrowedBow=(hasItem(f,'subclassing-textbook')||f.infItems?.some(c=>c.slug==='templar-crossbow'))&&hasItem(f,'templar-crossbow'),
   reach=borrowedBow?attackReach(f,RADIUS.ward):RADIUS.ward;
  return enemy&&DIST(f,enemy)<=reach?{kind:borrowedBow?'crossbow':'ward',from:f,to:enemy,radius:reach}:null;
 }
 const planned=preferredTarget(f,foes,b,friends);
 const strict=['Knight','Warrior','Assassin'].includes(klass);
 const candidates=strict?[planned]:foes;
 const reach=attackReach(f,MELEE_RANGE);
 const valid=candidates.filter(e=>canAim(e)&&DIST(f,e)<=reach);
 const aimed=valid.includes(planned)?planned:valid.reduce((best,e)=>!best||attackScore(f,e,foes)>attackScore(f,best,foes)?e:best,null);
 if(!b.classRedesign&&klass==='Knight'&&planned&&f.readyAt<=b.timeMs&&!planned.skipActionBy){
  const range=DIST(f,planned);
  if(canAim(planned)&&range<=RADIUS.charge){
   if(prepare&&range>MELEE_RANGE)f.dashUntil=b.timeMs+550;
   if(range<=MELEE_RANGE)return {kind:'interrupt',from:f,to:planned};
  }
 }
 if(!aimed){
  // A Cleric behind friendly badges can still land a weaker short-range hit.
  if(klass==='Cleric'&&b.timeMs-f.lastContribution>=2300){
   const e=nearest(f,foes.filter(canAim));if(e&&DIST(f,e)<=RADIUS.word)return {kind:'word',from:f,to:e,radius:RADIUS.word};
  }
  return null;
 }
 return {kind:klass==='Assassin'&&DIST(f,aimed)<=MELEE_RANGE&&offGuard(aimed,f)?'backstab':reach>MELEE_RANGE?'crossbow':'hit',from:f,to:aimed,radius:reach>MELEE_RANGE?reach:undefined};
}
function heal(f,amount){
 const actual=Math.min(f.hp-f.cur,amount);f.cur+=actual;return actual;
}
// Facing is separate from travel heading so a fighter can strafe while looking at a target.
export function faceUnits(b,delta){
 const sides=[live(b.a),live(b.e)],limit=TURN_SPEED*delta/1000;
 for(const [side,group] of sides.entries())for(const f of group){
  if(f.tempKind==='afterimage')continue;
  const foe=sides[1-side];
  const action=choose(f,group,foe,b,{prepare:true});
  const patient=classOf(f)==='Healer'&&group.length>1?group.filter(x=>x!==f&&x.cur<x.hp).sort(byNeed)[0]:null;
  const aim=action?.to??patient??(f.crewRole?nearest(f,foe.filter(targetable)):preferredTarget(f,foe,b,group));
  f.lookingAt=aim?.id??null;
  f.attackTarget=usesKit(b,f)&&action&&supportAction(action)?null:
   action&&action.kind!=='heal'?action.to.id:preferredTarget(f,foe,b,group)?.id??null;
  if(isBlinded(b,f))continue;
  if(aim&&aim.id!==f.id)f.facing+=clamp(signedAngle(f.facing,bearing(f,aim)),-limit,limit);
  else if(!aim&&!foe.some(targetable)&&Number.isFinite(f.heading))f.facing+=clamp(signedAngle(f.facing,f.heading),-limit,limit);
 }
}
export function actionCooldown(f,time){
 if(!f.cur)return 0;
 const stagger=f.staggerUntil>f.nextActAt,end=readyTime(f);
 const start=stagger?f.staggerAt:f.actAt;
 if(end<=time||end<=start)return 0;
 return clamp((end-time)/(end-start),0,1);
}
function putZone(b,from,anchor,kind,radius,duration){
 b.zones=b.zones.filter(z=>z.owner!==from.id||z.kind!==kind);
 b.zones.push({owner:from.id,side:from.side,x:anchor.x,y:anchor.y,kind,radius,until:b.timeMs+duration});
}
function refreshZones(b){
 b.zones=b.zones.filter(z=>z.until>b.timeMs&&(z.kind!=='banner'||(z.side===0?b.a:b.e).some(f=>f.cur&&f.bannerActs>0)));
 for(const z of b.zones){
  if(z.kind==='cover'||z.kitWard){
   const owner=(z.side===0?b.a:b.e).find(a=>a.id===z.owner);
   if(!owner?.cur)z.until=b.timeMs;
   else{z.x=owner.x;z.y=owner.y;}
  }
 }
 b.zones=b.zones.filter(z=>z.until>b.timeMs);
}
function actionReady(f,elapsed,kind){
 if(godItem(f,UNCOMMON_ITEMS.blindfold))f.ashenActions=(f.ashenActions??0)+1;
 const crossbowRate=kind==='crossbow'?effectFor(f,'templar-crossbow').crossbowFireRate:1;
 f.lastContribution=elapsed;f.actAt=elapsed;f.nextActAt=elapsed+Math.round((f.starship?1220:f.crewRole?crewCooldown(f):activeTherian(f)?therianCooldown(f,kind):CLASS_COOLDOWN_MS[classOf(f)])/(speedForItem(f)*eternalRate(f)*crossbowRate*(f.earthnectarSpeed??1)*(1+muletaBonus(elapsed,f))*(f.infStatBoost??(f.infDoubled?2:1))));
}
const covered=(b,f)=>b.zones.some(z=>z.kind==='shield-spike'&&z.side===f.side&&z.until>b.timeMs&&DIST(z,f)<=z.radius);
function charterEvent(b,kind,from,to,amount,meta={}){
 b.actions.push({kind,from:from.id,to:to.id,amount,hp:to.cur,at:b.timeMs,range:DIST(from,to),facingError:facingError(from,to),secondary:true,...meta});
}
function mythicRandom(b){
 b.mythicRandom=(Math.imul(b.mythicRandom,1664525)+1013904223)>>>0;
 return b.mythicRandom/4294967296;
}
const mythicDamage=(b,f,ratio)=>Math.max(1,Math.round(f.atk*ratio*tearDamage(b,f)*(1+mythicRingStrength(b,f))));
function evade(b,from,to){
 const extra=usesKit(b,to)&&(to.kitEvadeUntil??0)>b.timeMs?.30:0;
 const defend=extra+evasionChance(to,to.side===0?b.a:b.e,b)+muletaBonus(b.timeMs,to)+(activeTherian(to)?to.therianEvasion??.18:0);
 const chance=isBlinded(b,from)?(1+Math.min(1,defend))/2:defend;
 if(!chance||mythicRandom(b)>=chance)return false;
 charterEvent(b,'evaded',from,to,0);b.log=to.name+' evaded the hit.';return true;
}
function lockBlocker(b,from,to,absorbed){
 if(absorbed<=0||!from.cur||!isMythic(to,'Locksmith'))return;
 from.rootUntil=Math.max(from.rootUntil,b.timeMs+sv(b,to,MYTHIC.rootMs));
 charterEvent(b,'mythic-lock',to,from,0);
}
function wound(b,from,to,raw,checkedEvasion=false,revives=null,feast=null,shared=false){
 if(raw<=0||!to.cur||covered(b,to)||(!checkedEvasion&&evade(b,from,to)))return 0;
 if(to.tempKind==='afterimage'){to.cur=0;return 1;}
 if(b.eternal&&!shared){
  const targets=eternalShareDamage(b,to,raw);
  if(targets.length>1){
   for(const [ally,part] of targets.slice(1))if(part>0&&ally.cur){
    const amount=wound(b,from,ally,part,true,null,null,true);
    charterEvent(b,'eternal-ion-damage',from,ally,amount);
    if(amount&&!ally.cur)onDeath(b,ally,from);
   }
   raw=targets[0][1];
  }
 }
 const before=b.eternal?{cur:to.cur,bonusHp:to.bonusHp,celestialShield:to.celestialShield}:null;
 if(b.infEnabled)raw=Math.floor(raw*infiniteVulnerability(b,to));
 if(to.crewDefense)raw=Math.max(1,Math.round(raw*(1-to.crewDefense/100)));
 const shield=Math.min(to.celestialShield??0,raw);
 if(shield){to.celestialShield-=shield;if(!to.celestialShield)hushShieldBreak(b,from,to,charterEvent);}
 raw-=shield;
 const bonus=Math.min(to.bonusHp??0,raw);
 if(bonus)to.bonusHp-=bonus;
 let hit=Math.min(to.cur,raw-bonus);
 if(hit>=to.cur){
  const memorial=b.therianSignatures&&memnonRescue(b,to);
  if(memorial){
   trackMvp(b,memorial.owner,to,memorial.restored,'healing');trackMvp(b,from,to,bonus+shield,'damage');
   charterEvent(b,'therian-still-here',memorial.owner,to,memorial.restored,{buff:true});
   if(feast)feast.damage=bonus+shield;return bonus+shield;
  }
  const medic=!to.tempKind&&to.side===0&&b.a.find(f=>f!==to&&f.cur&&f.crewKey==='healthneedle'&&!f.savedFatal);
  if(medic){
   const restored=to.hp-to.cur;medic.savedFatal=true;to.cur=to.hp;
   trackMvp(b,medic,to,restored,'healing');trackMvp(b,from,to,bonus+shield,'damage');
   charterEvent(b,'emergency-heal',medic,to,restored,{buff:true});if(feast)feast.damage=bonus;return bonus;
  }
 }
 to.cur-=hit;
 if(!to.cur&&before&&(!to.coffinSealed||to.name==='Siphon'))eternalFatal(b,to,before,charterEvent);
 if(!to.cur&&memnonNeedsLastStand(b,to)){
  // Existing ally rescue wins over his passive. Direct executions bypass wound().
  const rescue=b.highHooks&&highSignatureRescue(b,to);
  if(rescue){
   if(!tryCoffinSeal(b,to,from,charterEvent,true)){
    rescue.owner.highRescueUsed=true;to.cur=rescue.hp;
    charterEvent(b,'eternal-rescue',rescue.owner,to,to.cur,{buff:true});
   }
  }else{
   to.cur=1;hit=Math.max(0,hit-1);
   if(!to.memnonLastStandShown){
    to.memnonLastStandShown=true;charterEvent(b,'therian-last-to-fall',to,to,0,{buff:true});
   }
  }
 }
 epicRelicHit(b,from,to,hit,charterEvent);
 trackMvp(b,from,to,hit+bonus+shield,'damage');
 if(feast)feast.damage=hit+bonus;
 if(!to.cur&&isMythic(to,'Undead')&&!to.mythicRevived&&!to.coffinSealed&&!tryCoffinSeal(b,to,from,charterEvent,true)){
  to.mythicRevived=true;to.cur=Math.max(1,Math.floor(to.hp*sv(b,to,.5)));
  if(revives)revives.push(to);else charterEvent(b,'mythic-revive',to,to,to.cur);
 }
 if(b.highHooks&&!to.cur){
  const rescue=highSignatureRescue(b,to);
  if(rescue&&!tryCoffinSeal(b,to,from,charterEvent,true)){
   rescue.owner.highRescueUsed=true;to.cur=rescue.hp;
   charterEvent(b,'eternal-rescue',rescue.owner,to,to.cur,{buff:true});
  }
 }
 if(b.galaxy&&to.side===0&&to.cur>0&&to.cur<=to.hp*.2){
  const bracer=b.a.find(f=>f!==to&&f.cur&&f.crewKey==='bracer'&&(f.bracerUses??0)<3);
  if(bracer){
   bracer.bracerUses=(bracer.bracerUses??0)+1;
   const restored=grantHealing(b,bracer,to,Math.round(to.hp*.50));
   charterEvent(b,'bracer-heal',bracer,to,restored,{buff:true});
  }
 }
 return hit+bonus+shield;
}
const rangedKinds=new Set(['crew-shot','ward','word','crossbow','handgun','ship-shot']);
function fireProjectile(b,action,raw){
 const {from,to,kind}=action;
 uncommonAttack(b,from,to,charterEvent,{lock:!action.first});
 const speed=kind==='crossbow'?effectFor(from,'templar-crossbow').crossbowArrowSpeed:
  ({'ship-shot':113,'crew-shot':145,ward:114,word:118,handgun:155,'mythic-shield':118,'mythic-arrow':135,'celestial-volley':142,'faithpiece-shot':140})[kind];
 const path=shotPath(action.origin??from,to,speed,from.starship?{lead:.62,radius:4.8}:{radius:4.3});
 if(isBlinded(b,from)){path.vx=Math.cos(from.facing)*speed;path.vy=Math.sin(from.facing)*speed;}
 else if(action.opening){
  const angle=mythicRandom(b)*Math.PI*2;
  path.vx=Math.cos(angle)*speed*.5;path.vy=Math.sin(angle)*speed*.5;
  path.scatter=160;path.homingSpeed=speed;path.remaining=1700;
 }
 const arrow=!action.first&&useArrowhead(from)?combatItemAbility(b,from,UNCOMMON_ITEMS.arrow):null;
 const pierce=arrow?{max:1+arrow.pierces,bonus:arrow.damage,hit:new Set(),count:0}:null;
 if(pierce)path.remaining=Math.max(path.remaining,145000/speed);
 (b.projectiles??=[]).push({...path,id:++b.shotSequence,action,raw,...(pierce&&{pierce})});
 b.actions.push({kind:kind+'-launch',from:from.id,to:to.id,amount:0,range:DIST(from,to),at:b.timeMs,hp:to.cur,radius:action.radius,facingError:facingError(from,to),
  projectileMs:Math.round(DIST(from,to)*1000/speed),secondary:kind==='handgun',...(action.basicAction?{basicAction:action.basicAction}:{})});
}
function projectileHit(b,shot){
 const {action,raw}=shot,{from,to,kind,radius}=action;
 if(rareReflect(b,shot,fireProjectile,charterEvent))return true;
 if(kind==='faithpiece-shot'){signatureDamage(b,from,to,raw,kind,true,true);return;}
 if(action.pierceIndex>0)charterEvent(b,'arrowhead-pierce',from,to,0);
 if(kind==='celestial-volley'){
  const victim=signatureDamage(b,from,to,raw,kind,true,true);
  if(victim?.cur&&action.basicAction==='Sunder Armor')sunderKitArmor(b,from,victim);
  if(victim?.cur&&action.pin&&!victim.tempKind){
   victim.staggerAt=b.timeMs;victim.staggerUntil=Math.max(victim.staggerUntil,b.timeMs+sv(b,from,1500));
   charterEvent(b,'celestial-stun',from,victim,0);
  }
  return;
 }
 if(kind.startsWith('mythic-')){resolveMythicShot(b,action,raw);return;}
 if(kind!=='handgun'){perform(b,action,raw);return;}
 if(evade(b,from,to))return;
 const shelter=covered(b,to),ritual=!shelter&&breakRitualShield(to),blocked=shelter||ritual;
 if(ritual)hushShieldBreak(b,from,to,charterEvent);
 const amount=blocked?0:wound(b,from,to,reduceProjectile(b,from,to,raw,charterEvent),true);
 lockBlocker(b,from,to,blocked?raw:0);
 charterEvent(b,kind,from,to,amount,{radius,absorbed:blocked?raw:0});
 if(amount)uncommonHit(b,from,to,raw,(...args)=>itemDirectDamage(b,...args),charterEvent);
 if(amount&&!to.cur)onDeath(b,to,from);
}
function itemDirectDamage(b,from,to,raw,kind){
 if(!to.cur)return;
 const amount=wound(b,from,to,Math.max(1,Math.floor(raw)),true);
 charterEvent(b,kind,from,to,amount);
 if(amount&&!to.cur)onDeath(b,to,from);
}
function infiniteHooks(b){
 return {emit:charterEvent,random:mythicRandom,place:placeFate,init:initItems,
  replacement:(f,r)=>b.infReplacement?.(f,r),
  damage:(from,to,raw,kind)=>signatureDamage(b,from,to,raw,kind),
  execute:(from,to)=>{
   const amount=to.cur,before={cur:to.cur,bonusHp:to.bonusHp,celestialShield:to.celestialShield};to.cur=0;
   if(b.eternal&&eternalFatal(b,to,before,charterEvent))return;
   trackMvp(b,from,to,amount,'damage');
   charterEvent(b,'infinite-ender',from,to,amount);onDeath(b,to,from);
  },
  initTwins:(_,owner)=>{
   const allies=partyOf(b,owner.side);
   if(!owner.infItems?.some(c=>c.slug==='magic-twin-chalice')||owner.cur<2||allies.some(f=>f.twinOf===owner.id&&f.cur))return;
   const at=rareFreeSpot(owner,owner,false,b);if(!at)return;
   const fraction=effectFor(owner,'magic-twin-chalice').twin;
   const twin={...owner,id:b.infSeq--,twinOf:owner.id,tempKind:'infinite-twin',tempUntil:Infinity,
    items:[],item:null,itemCopies:[],infItems:[],cur:Math.max(1,Math.floor(owner.cur*fraction))};
   owner.cur=Math.max(1,Math.ceil(owner.cur*fraction));
   placeFate(twin,allies.length,owner.side,at.x,at.y,owner.temper,b.timeMs+350);
   allies.push(twin);charterEvent(b,'infinite-mirror',owner,twin,0);
  }};
}
function signatureDamage(b,from,to,raw,kind,attack=false,projectile=false){
 if(!to.cur||evade(b,from,to))return null;
 const guarded=covered(b,to)||to.ritualShields>0?null:nearest(to,live(partyOf(b,to)).filter(g=>g!==to&&classOf(g)==='Guardian'&&b.zones.some(z=>z.kind==='cover'&&z.owner===g.id&&DIST(g,to)<=z.radius)));
 const victim=guarded??to;
 raw=Math.max(1,Math.floor(raw*(attack?1:tearDamage(b,from))));
 const cover=covered(b,victim),ritual=!cover&&breakRitualShield(victim),shielded=cover||ritual;
 if(ritual)hushShieldBreak(b,from,victim,charterEvent);
 if(projectile&&!shielded)raw=reduceProjectile(b,from,victim,raw,charterEvent);
 const blocked=shielded?raw:Math.min(raw,Math.floor(victim.ward));
 if(!shielded)victim.ward-=blocked;
 lockBlocker(b,from,victim,blocked);
 const amount=raw>blocked?wound(b,from,victim,raw-blocked,true):0;
 if(attack){celestialAttacked(b,from,victim,blocked);celestialHit(b,from,victim,amount,charterEvent);}
 if(amount&&attack)uncommonHit(b,from,victim,raw-blocked,(...args)=>itemDirectDamage(b,...args),charterEvent);
 charterEvent(b,kind,from,victim,amount,{absorbed:blocked});
 if(!victim.cur&&amount)onDeath(b,victim,from);
 return amount>0?victim:null;
}
function projectileMiss(b,{action}){
 const {from,to}=action;
 b.actions.push({kind:'projectile-miss',at:b.timeMs,from:from.id,to:to.id,amount:0,hp:to.cur});
 b.log=to.name+' evades the shot.';
}
function resolveMythicShot(b,action,raw){
 const {from,to,kind,first}=action;
 const shield=kind==='mythic-shield',opposing=live(from.side===0?b.e:b.a);
 const stopped=covered(b,to)||to.ritualShields>0;
 const guards=stopped?[]:opposing.filter(g=>g!==to&&classOf(g)==='Guardian'&&b.zones.some(z=>z.kind==='cover'&&z.owner===g.id&&DIST(g,to)<=z.radius));
 const recipient=nearest(to,guards)??to;
 if(!evade(b,from,recipient)){
  const armorScale=b.zones.some(z=>z.kind==='weaken'&&z.side!==recipient.side&&DIST(z,recipient)<=z.radius)?1-CLASS_EFFECTS.templarArmor:1;
  const cover=covered(b,recipient),ritual=!cover&&breakRitualShield(recipient),blocked=cover||ritual;
  if(ritual)hushShieldBreak(b,from,recipient,charterEvent);
  if(!blocked)raw=reduceProjectile(b,from,recipient,raw,charterEvent);
  const armor=blocked?raw:Math.min(raw,Math.floor(recipient.ward*armorScale));
  if(!blocked&&armor)recipient.ward=Math.max(0,recipient.ward-Math.ceil(armor/armorScale));
  lockBlocker(b,from,recipient,armor);
  const restores=[],amount=wound(b,from,recipient,raw-armor,true,restores);
  celestialAttacked(b,from,recipient,armor);celestialHit(b,from,recipient,amount,charterEvent);
  if(amount)uncommonHit(b,from,recipient,raw-armor,(...args)=>itemDirectDamage(b,...args),charterEvent);
  charterEvent(b,kind,from,recipient,amount,{absorbed:armor});
  for(const f of restores)charterEvent(b,'mythic-revive',f,f,f.cur);
  if(shield&&!blocked&&recipient.cur&&amount>0){
   recipient.staggerAt=b.timeMs;recipient.staggerUntil=Math.max(recipient.staggerUntil,b.timeMs+g(b,from,MYTHIC.shieldStun));
   charterEvent(b,'mythic-stun',from,recipient,0);
  }
  if(triggerCloak(to))charterEvent(b,'cloak',to,to,0);
  if(amount&&!recipient.cur)onDeath(b,recipient,from);
 }
 const maxBounces=g(b,from,1,'count');
 const hops=action.hops??(first?1:0);
 if(shield&&hops<maxBounces&&!action.pierceIndex){
  const visited=maxBounces>1?[...(action.visited??[]),to.id,recipient.id]:null;
  const next=nearest(to,opposing.filter(f=>f!==to&&f!==recipient&&!visited?.includes(f.id)&&targetable(f)&&DIST(to,f)<=MYTHIC.shieldRange));
  if(next)fireProjectile(b,{kind,from,to:next,origin:{x:to.x,y:to.y},first:to.id,...(visited&&{hops:hops+1,visited})},raw);
 }
}
function mythicEffects(b){
 for(const z of b.zones){
  if(z.kind!=='mythic-ring'||z.next>b.timeMs)continue;
  z.next+=1000;
  const party=z.side===0?b.a:b.e,owner=party.find(f=>f.id===z.owner);
  if(!owner)continue;
  for(const f of party)if(f.cur>0&&DIST(f,z)<=z.radius){
   const amount=grantHealing(b,owner,f,Math.max(1,Math.floor(f.hp*sv(b,owner,MYTHIC.ringHeal))));
   if(amount)charterEvent(b,'mythic-ring-heal',owner,f,amount);
  }
 }
 for(const f of [...live(b.a),...live(b.e)]){
  const shield=isMythic(f,'Rime'),arrow=isMythic(f,'Homeward');
  if((!shield&&!arrow)||f.mythicNextAt>b.timeMs||f.disarmUntil>b.timeMs||f.staggerUntil>b.timeMs||f.skipActionBy)continue;
  const range=shield?MYTHIC.shieldRange:MYTHIC.arrowRange;
  const lock=lockedTarget(b,f);
  const to=lock===undefined?nearest(f,(f.side===0?b.e:b.a).filter(e=>targetable(e)&&DIST(f,e)<=range)):lock;
  if(!to||DIST(f,to)>range)continue;
  f.mythicNextAt=b.timeMs+g(b,f,shield?MYTHIC.shieldMs:MYTHIC.arrowMs,'down');
  fireProjectile(b,{kind:shield?'mythic-shield':'mythic-arrow',from:f,to},mythicDamage(b,f,sv(b,f,shield?MYTHIC.shieldDamage:MYTHIC.arrowDamage)));
 }
}
function releaseCrewEffects(b){
 for(const f of b.a){
  if(!f.cur||!f.crewRole||f.tempKind)continue;
  const effect=charterCrewEffect(f.crewKey,f.lv);
  if(!effect||b.timeMs<(f.releaseCrewNext??effect.first))continue;
  if(effect.kind==='shot'){
   if(f.disarmUntil>b.timeMs||f.staggerUntil>b.timeMs||f.skipActionBy)continue;
   const targets=b.e.filter(e=>targetable(e)&&DIST(f,e)<=crewRange(f)).sort((a,b)=>DIST(f,a)-DIST(f,b)||a.id-b.id).slice(0,effect.count);
   if(!targets.length)continue;
   for(const to of targets)fireProjectile(b,{kind:'crew-shot',from:f,to},Math.max(1,Math.round(f.atk*effect.power)));
  }else{
   if(f.staggerUntil>b.timeMs||f.skipActionBy)continue;
   const allies=b.a.filter(a=>a.cur&&!a.tempKind&&(effect.kind==='guard'||a.cur<a.hp))
    .sort((a,b)=>a.cur/a.hp-b.cur/b.hp||a.id-b.id).slice(0,effect.count);
   if(!allies.length)continue;
   for(const ally of allies){
    const value=Math.round(ally.hp*effect.power);
    if(effect.kind==='guard'){
     const gain=Math.max(0,value-(ally.bonusHp??0));
     if(gain){ally.bonusHp=(ally.bonusHp??0)+gain;charterEvent(b,'crew-overhealth',f,ally,gain,{buff:true});}
    }else{
     const restored=grantHealing(b,f,ally,value);
     if(restored)charterEvent(b,'charter-crew-heal',f,ally,restored,{buff:true});
    }
   }
  }
  f.releaseCrewNext=b.timeMs+effect.every;
 }
}
function releaseGearEffects(b){
 const crew=b.a.filter(f=>f.crewRole&&!f.tempKind);
 const living=crew.filter(f=>f.cur>0);
 if(!living.length)return;
 const prioritized=fs=>fs.slice().sort((a,b)=>a.cur/a.hp-b.cur/b.hp||a.id-b.id);
 const holders=key=>living.flatMap(f=>{
  const perk=crewEquipment(f,key);
  return perk?.releaseGearPower?[{f,perk}]:[];
 }).sort((a,b)=>b.perk.releaseGearPower-a.perk.releaseGearPower||a.f.id-b.f.id);
 const healCrew=(key,from,to,power)=>{
  const amount=grantHealing(b,from,to,Math.round(to.hp*power/100));
  if(amount>0)charterEvent(b,key,from,to,amount,{buff:true});
 };
 if(b.timeMs===0)for(const {f,perk} of holders('softseal-harness')){
  const gain=Math.max(0,Math.round(f.hp*perk.releaseGearPower/100)-(f.bonusHp??0));
  if(gain){f.bonusHp=(f.bonusHp??0)+gain;charterEvent(b,'softseal-harness',f,f,gain,{buff:true});}
 }
 if(!b.rescueFlareSpent)for(const {f,perk} of holders('rescue-flare')){
  const ally=prioritized(living.filter(a=>a!==f&&a.cur/a.hp*100<=perk.releaseGearThreshold))[0];
  if(!ally)continue;
  b.rescueFlareSpent=true;healCrew('rescue-flare',f,ally,perk.releaseGearPower);break;
 }
 if(!b.widowglassSpent)for(const {f,perk} of holders('widowglass-lattice')){
  if(b.timeMs<perk.releaseGearDelay*1000)continue;
  const targets=prioritized(living.filter(a=>a!==f&&a.cur<a.hp)).slice(0,2);
  b.widowglassSpent=true;
  for(const ally of targets){
   const gain=Math.max(0,Math.round(ally.hp*perk.releaseGearPower/100)-(ally.bonusHp??0));
   if(gain){ally.bonusHp=(ally.bonusHp??0)+gain;charterEvent(b,'widowglass-lattice',f,ally,gain,{buff:true});}
  }
  break;
 }
 if(!b.lastLightSpent&&crew.length!==living.length){
  b.lastLightSpent=true;
  const source=holders('last-light-casket')[0];
  if(source)for(const to of prioritized(living.filter(f=>f.cur<f.hp)).slice(0,2))
   healCrew('last-light-casket',source.f,to,source.perk.releaseGearPower);
 }
}
function charterEffects(b){
 if(!b.galaxy)return;
 if(!b.shipDuel){releaseCrewEffects(b);releaseGearEffects(b);}
 for(const side of [b.a,b.e])for(const wearer of side){
  if(!wearer.cur||wearer.tempKind)continue;
  const kit=crewEquipment(wearer,'medkit');
  if(!kit)continue;
  const interval=kit.medkitIntervalMs??10000,next=wearer.medkitNextAt??interval;
  if(b.timeMs<next)continue;
  wearer.medkitNextAt=next+interval;
  for(const ally of side){
   if(!ally.cur||ally.tempKind||ally.cur>=ally.hp)continue;
   const percent=ally===wearer?(kit.medkitWearerPercent??20):(kit.medkitAllyPercent??10);
   const amount=grantHealing(b,wearer,ally,Math.round(ally.hp*percent/100));
   if(amount>0)charterEvent(b,'medkit-heal',wearer,ally,amount,{buff:true});
  }
 }

 for(const f of b.a)if(f.cur&&f.hapticRepair&&b.timeMs>=(f.hapticNextAt??1000)){
  f.hapticNextAt=(f.hapticNextAt??1000)+1000;
  const restored=heal(f,f.hp*.05);
  if(restored)charterEvent(b,'haptic-repair',f,f,restored,{buff:true});
 }
 for(const z of b.zones)if(z.kind==='danger-field'&&b.timeMs>=z.next){
  z.next+=1000;
  const owner=b.a.find(f=>f.id===z.owner);
  if(owner)for(const foe of b.e)if(foe.cur&&DIST(z,foe)<=z.radius){
   const amount=wound(b,owner,foe,Math.max(1,Math.round(foe.hp*.01)));
   if(amount)charterEvent(b,'danger-chip',owner,foe,amount,{radius:z.radius});
   if(amount&&!foe.cur)onDeath(b,foe,owner);
  }
 }
 for(const f of [...live(b.a),...live(b.e)]){
  if(f.burnNext&&b.timeMs>=f.burnNext&&f.burnNext<=f.burnUntil){
   const source=b.e.find(x=>x.id===f.burnBy)??f;
   f.burnNext+=BURN_TICK;
   const amount=wound(b,source,f,3);
   charterEvent(b,'burn',source,f,amount);
   if(amount&&!f.cur)onDeath(b,f,source);
  }
  if(!f.cur||!f.crewRole)continue;
  const foes=live(b.e).filter(targetable),near=nearest(f,foes);
  if(crewEquipment(f,'shield-spike')&&!f.spikeUsed&&near&&DIST(f,near)<=38){
   f.spikeUsed=true;putZone(b,f,f,'shield-spike',28,crewEquipment(f,'shield-spike')?.shieldMs??10000);
   charterEvent(b,'shield-spike',f,f,0,{radius:28,pulse:true});
  }
  if(crewEquipment(f,'relic-handgun')&&b.timeMs>=f.gearNextAt&&near&&DIST(f,near)<=gearRange&&facingError(f,near)<=FACE_TOLERANCE){
   f.gearNextAt=b.timeMs+HANDGUN_MS;
   const shot=crewEquipment(f,'relic-handgun')?.handgunDamage??7;
   fireProjectile(b,{kind:'handgun',from:f,to:near,radius:gearRange},shot);
  }
 }
}
function sunderKitArmor(b,from,to){
 const ward=to.ward??0,shield=to.celestialShield??0;
 to.ward=Math.floor(ward*.60);
 if(shield)to.celestialShield=Math.floor(shield*.60);
 const removed=ward+shield-to.ward-(to.celestialShield??0);
 if(removed)charterEvent(b,'kit-sunder',from,to,removed);
}
function repelKit(b,from,to){
 if(to.rootUntil>b.timeMs||tomeRoots(b,to))return;
 const angle=bearing(from,to),units=live([...b.a,...b.e]).filter(f=>f!==to&&f.tempKind!=='afterimage');
 for(const n of [9,6,3]){
  const p=inside({x:to.x+Math.cos(angle)*n,y:to.y+Math.sin(angle)*n});
  if(DIST(to,p)>.5&&units.every(f=>!overlaps(f,p))){Object.assign(to,p);charterEvent(b,'kit-repel',from,to,0);return;}
 }
}
const feastAttack=(b,from,stacks)=>Math.min(b.highSignatures?sv(b,from,MYTHIC.bloodFeastAttackCap):MYTHIC.bloodFeastAttackCap,sv(b,from,MYTHIC.bloodFeastAttack)*stacks);
function perform(b,action,resolvedRaw){
 const {kind,from,to,radius,basicAction}=action,klass=classOf(from),elapsed=b.timeMs,kit=usesKit(b,from);
 const friendly=live(from.side===0?b.a:b.e),opposing=live(from.side===0?b.e:b.a);
 const emit=(type,a,c,amount,extra={})=>b.actions.push({kind:type,from:a.id,to:c.id,amount,hp:c.cur,range:DIST(a,c),at:elapsed,facingError:facingError(a,c),...(basicAction?{basicAction}:{}),...extra});
 const healScale=elapsed>=60000?.45:elapsed>=36000?.70:1;
 let markedAlly=false;
 const healAlly=(type,ally,base,meta={})=>{
  if(!ally?.cur)return 0;
  const amount=grantHealing(b,from,ally,Math.max(1,Math.round(base*healScale)));emit(type,from,ally,amount,meta);
  if(amount>0&&ally!==from&&hasItem(from,'barbed-silver-jewelry'))markedAlly=true;
  return amount;
 };
 const healOnAttack=()=>{
  if(kit)return;
  if(!b.classRedesign&&klass==='Cleric'){
   const primary=alliesIn(from,friendly,RADIUS.aid).find(a=>a.cur<a.hp);
   healAlly('cleric-aid',primary,(from.heal||18)*.45,{radius:RADIUS.aid,secondary:true});
  }
  if(klass==='Priestess'){
   const inRange=alliesIn(from,friendly,RADIUS.aid),ally=inRange.find(a=>a.cur<a.hp)??inRange.find(a=>!a.blessing)??inRange[0];
   if(ally){
    healAlly('priestess-heal',ally,(from.heal||18)*.60,{radius:RADIUS.aid,secondary:true,buff:true});
    ally.blessing=Math.max(ally.blessing,CLASS_EFFECTS.priestessBonus);
   }
  }
 };
 const weakened=(unit,legacyOnly=false)=>b.zones.some(z=>z.kind==='weaken'&&(!legacyOnly||!z.kitWard)&&z.side!==unit.side&&DIST(z,unit)<=z.radius);
 let raw=resolvedRaw;
 if(raw===undefined){
 b.count++;actionReady(from,elapsed,kind);const itemDamage=spendItemAction(from);
 if(kind==='heal'){
  if(basicAction==='Blessing'){
   const restored=healAlly('priestess-heal',to,(from.heal||18)*.70,{radius,buff:true});
   if(!healingBlocked(b,to))to.blessing=Math.max(to.blessing,CLASS_EFFECTS.priestessBonus);
   b.log=from.name+' uses Blessing on '+to.name+' for '+wholeStat(restored)+' HP.';return;
  }
  const amount=healAlly('heal',to,from.heal||15,{radius});
  const second=healAlly('heal-echo',action.second,from.heal||15,{radius,secondary:true});
  if(basicAction==='Twin Heal'){b.log=from.name+' uses Twin Heal on '+to.name+(action.second===to?' twice':action.second?' and '+action.second.name:'')+' for '+wholeStat(amount+second)+' HP.';return;}
  b.log=from.name+' heals '+to.name+(action.second?' and '+action.second.name:'')+' for '+wholeStat(amount+second)+'.';return;
 }
 if(kind==='kit-shelter'){
  for(const ally of alliesIn(from,friendly,RADIUS.shield)){
   const ward=Math.max(ally.ward??0,Math.max(3,Math.round(ally.hp*.10)));
   emit('shield',from,ally,ward-(ally.ward??0),{radius,secondary:true});ally.ward=ward;
   if(ally.cur<ally.hp)healAlly('paladin-heal',ally,ally.hp*.045,{radius,secondary:true});
  }
  b.log=from.name+' uses Shelter to protect nearby allies.';return;
 }
 if(kind==='kit-ward'){
  putZone(b,from,from,'weaken',RADIUS.weaken,2750);b.zones.at(-1).kitWard=true;
  emit('weaken',from,from,0,{radius,secondary:true});b.log=from.name+' uses Ward to weaken nearby enemies.';return;
 }
 if(kind==='kit-intercede'){
  from.kitGuard={id:to.id,until:elapsed+3600};
  emit('kit-intercede',from,to,0,{secondary:true});b.log=from.name+' intercedes for '+to.name+'.';return;
 }
 if(kind==='kit-vanish'){
  const spot=action.threat&&rareFreeSpot(action.threat,from,true,b);
  if(spot&&from.rootUntil<=elapsed&&!tomeRoots(b,from)){Object.assign(from,spot);from.facing=bearing(from,action.threat);}
  from.cloakActs=Math.max(from.cloakActs??0,1);from.kitEvadeUntil=elapsed+1000;from.kitVanishAt=elapsed+5000;
  emit('kit-vanish',from,from,0,{secondary:true});b.log=from.name+' vanishes and evades.';return;
 }
 if(basicAction==='Backstab'&&!offGuard(to,from)&&from.rootUntil<=elapsed&&!tomeRoots(b,from)){
  const spot=rareFreeSpot(to,from,true,b);
  if(spot&&DIST(spot,to)<=MELEE_RANGE){Object.assign(from,spot);from.facing=bearing(from,to);}
 }
 if(kind==='therian-windup'){
  from.therianWindup=true;emit(kind,from,to,0,{secondary:true});b.log=from.name+' gathers force.';return;
 }
 if(kind==='therian-roar'){
  const stopped=!tryMuleta(b,to,from,charterEvent);
  if(stopped){to.skipActionBy=from.id;if(kit)from.kitEvadeUntil=elapsed+800;}
  emit(kind,from,to,0,{radius,secondary:true});b.log=from.name+(stopped?' roars, interrupting '+to.name+'.':' roars at '+to.name+'.');return;
 }
 if(kind==='interrupt'){
  if(!tryMuleta(b,to,from,charterEvent))to.skipActionBy=from.id;from.readyAt=elapsed+CLASS_EFFECTS.interruptCooldown;from.dashUntil=0;
  emit(kind,from,to,0);b.log=basicAction==='Intercept'?from.name+' intercepts '+to.name+'.':from.name+' gives up her attack to interrupt '+to.name+'.';return;
 }
 let mult=(elapsed>=60000?3:elapsed>=33000?2:1)*itemDamage*tearDamage(b,from);
 if(!kit&&klass==='Warrior'&&!from.crewRole&&!from.starship){
  from.streak=from.lastHit===to.id?Math.min(CLASS_EFFECTS.warriorMaxStacks,from.streak+1):0;
  from.lastHit=to.id;mult*=1+CLASS_EFFECTS.warriorPerHit*from.streak;
 }
 if(kind==='backstab'&&(!kit||offGuard(to,from)))mult*=1+CLASS_EFFECTS.assassinBack;
 if(action.power)mult*=action.power;
 if(kind==='therian-burst')mult*=.55;
 if(kind==='therian-charged')mult*=1.65;
 if(from.blessing){mult*=1+from.blessing;from.blessing=0;}
 if(weakened(from))mult*=1-CLASS_EFFECTS.templarDamage;
 mult*=1+mythicRingStrength(b,from);
 if(isMythic(from,'Vampire'))mult*=1+feastAttack(b,from,from.bloodFeastStacks??0);
 const base=kind==='ward'?Math.max(5,Math.round(from.atk*(klass==='Priestess'?.70:.73))):kind==='word'?Math.max(5,Math.round(from.atk*.55)):from.atk;
 raw=Math.max(1,Math.round(base*mult));
 if(action.others)action.kitCleaveRaw=raw;
 celestialAttack(b,from,to,charterEvent);
 if(kind==='celestial-volley'){
  const targets=godItem(from,UNCOMMON_ITEMS.blindfold)?[to]:[to,...opposing.filter(e=>e!==to&&targetable(e)&&!e.tempKind)].slice(0,g(b,from,3,'count'));
  const chosen=(from.volleyIndex??0)%targets.length;
  from.volleyIndex=(from.volleyIndex??0)+1;
  for(const [i,e] of targets.entries())fireProjectile(b,{kind,from,to:e,pin:i===chosen,pierceHidden:e===to&&action.pierceHidden,...(basicAction?{basicAction}:{})},raw);
  return;
 }
 if(rangedKinds.has(kind)){
  if(kind==='crossbow')raw=Math.max(1,Math.round(raw*effectFor(from,'templar-crossbow').crossbowDamage));
  fireProjectile(b,action,raw);healOnAttack();action.markedAlly=markedAlly;return;
 }
 }
 if(resolvedRaw===undefined)uncommonAttack(b,from,to,charterEvent);
 // A spell shield on the intended target stops the hit before any redirect.
 // A second shield check is only made if a different Fate takes the blow.
 if(tryInterpose(b,action,resolvedRaw))return;
 const shelter=covered(b,to);
 const stoppedAtTarget=shelter||to.ritualShields>0||to.tempKind==='afterimage';
 const protectors=stoppedAtTarget?[]:opposing.filter(g=>g!==to&&classOf(g)==='Guardian'&&(usesKit(b,g)?
   g.kitGuard?.id===to.id&&g.kitGuard.until>elapsed&&DIST(g,to)<=RADIUS.cover:
   b.zones.some(z=>z.kind==='cover'&&z.owner===g.id&&DIST(g,to)<=z.radius)));
 const recipient=nearest(to,protectors)??to;
 if(recipient!==to&&usesKit(b,recipient))recipient.kitGuard=null;
 if(evade(b,from,recipient)){if(resolvedRaw===undefined)healOnAttack();return;}
 const shielded=shelter||covered(b,recipient);
 const ritualBlocked=!shielded&&breakRitualShield(recipient);
 if(ritualBlocked)hushShieldBreak(b,from,recipient,charterEvent);
 if(resolvedRaw!==undefined&&rangedKinds.has(kind)&&!shielded&&!ritualBlocked)raw=reduceProjectile(b,from,recipient,raw,charterEvent);
 if(!usesKit(b,recipient)&&classOf(recipient)==='Guardian'){
  const eyes=friendly.filter(e=>e.attackTarget===recipient.id||e===from&&recipient===to).length;
  raw=Math.max(1,Math.round(raw*(1-Math.min(CLASS_EFFECTS.guardianMax,CLASS_EFFECTS.guardianPerEnemy*eyes))));
 }
 const armorEffect=weakened(recipient,true)?1-CLASS_EFFECTS.templarArmor:1;
 const absorbed=ritualBlocked||shielded?raw:Math.min(raw,Math.floor(recipient.ward*armorEffect));
 if(absorbed&&!ritualBlocked&&!shielded)recipient.ward=Math.max(0,recipient.ward-Math.ceil(absorbed/armorEffect));
 lockBlocker(b,from,recipient,absorbed);
 const feast=isMythic(from,'Vampire')&&from!==recipient&&from.side!==recipient.side&&!recipient.tempKind?{damage:0}:null;
 const restores=[],amount=wound(b,from,recipient,raw-absorbed,true,restores,feast);
 if(amount)uncommonHit(b,from,recipient,raw-absorbed,(...args)=>itemDirectDamage(b,...args),charterEvent);
 celestialAttacked(b,from,recipient,absorbed);celestialHit(b,from,recipient,amount,charterEvent);
 if(amount>0&&isMythic(from,'Ring')&&mythicRandom(b)<g(b,from,MYTHIC.ringChance)){
  putZone(b,from,to,'mythic-ring',MYTHIC.ringRadius,g(b,from,MYTHIC.ringMs));
  b.zones.at(-1).next=elapsed+1000;
  emit('mythic-ring',from,to,0,{secondary:true});
 }
 if(amount>0&&recipient.cur&&isMythic(from,'Shatter')&&mythicRandom(b)<g(b,from,MYTHIC.disarmChance)){
  recipient.disarmUntil=Math.max(recipient.disarmUntil,elapsed+sv(b,from,MYTHIC.disarmMs));
  emit('mythic-disarm',from,recipient,0,{secondary:true});
 }
 if(from.kindles&&amount>0&&recipient.cur&&!(recipient.side===0&&b.burnImmune)){
  if(!recipient.burnNext||recipient.burnNext>recipient.burnUntil)recipient.burnNext=elapsed+BURN_TICK;
  recipient.burnUntil=elapsed+BURN_MS;recipient.burnBy=from.id;
 }
 emit(kind,from,to,recipient===to?amount:0,{absorbed:recipient===to?absorbed:0,radius,redirected:recipient!==to});
 if(recipient!==to){
  trackMvp(b,recipient,to,amount+absorbed,'protection');
  emit('redirect',recipient,to,amount,{secondary:true,recipient:recipient.id,absorbed});
 }
 for(const f of restores)charterEvent(b,'mythic-revive',f,f,f.cur);
 if(ritualBlocked)emit('ritual-break',recipient,recipient,0,{secondary:true});
 if(triggerCloak(to))emit('cloak',to,to,0,{secondary:true});
 b.log=recipient!==to?recipient.name+' takes the hit for '+to.name+'.':basicAction?from.name+' uses '+basicAction+' on '+to.name+' for '+wholeStat(amount)+'.':
  from.name+(kind==='backstab'?' catches ': ' hits ')+to.name+(kind==='backstab'?' from behind for ':' for ')+wholeStat(amount)+'.';
 const deaths=[];
 if(!recipient.cur&&amount>0)deaths.push([recipient,from]);
 if(amount>0&&recipient.barbs&&from.cur>0){
  const fraction=recipient.barbFraction||ITEM_RULES.reflectFraction;
  recipient.barbs=false;recipient.barbFraction=0;
  const reflected=covered(b,from)||breakRitualShield(from)?0:wound(b,recipient,from,Math.floor(amount*fraction));
  emit('reflect',recipient,from,reflected,{secondary:true});
  if(!from.cur&&reflected>0)deaths.push([from,recipient]);
 }
 // A simultaneous reflected blow can stop the attacker's surviving aura,
 // but its original hit and the death triggers are still processed.
 if(!from.cur){for(const [fallen,killer] of deaths)onDeath(b,fallen,killer);return;}
 if(feast?.damage>0){
  const healed=grantHealing(b,from,from,Math.round(feast.damage*sv(b,from,MYTHIC.bloodFeastHeal)));
  if(healed>0)emit('blood-feast-heal',from,from,healed,{secondary:true});
  const stacks=from.bloodFeastStacks??0;
  if(stacks<MYTHIC.bloodFeastMaxStacks){
   from.bloodFeastStacks=stacks+1;
   emit('blood-feast-power',from,from,feastAttack(b,from,from.bloodFeastStacks)*100,{secondary:true});
  }
 }
 if(resolvedRaw===undefined)healOnAttack();
 if(kit&&!ritualBlocked&&!shielded&&!recipient.tempKind){
  if(basicAction==='Mend Strike'){
   for(const ally of needy(b,from,alliesIn(from,friendly,RADIUS.cleric)))healAlly('cleric-heal',ally,(from.heal||18)*.44,{radius:RADIUS.cleric,secondary:true});
  }
  if(basicAction==='Judgment'&&recipient.cur){recipient.sacrilegeUntil=Math.max(recipient.sacrilegeUntil??0,elapsed+1800);emit('kit-judgment',from,recipient,0,{secondary:true});}
  if(basicAction==='Sunder Armor'&&recipient.cur)sunderKitArmor(b,from,recipient);
  if(basicAction==='Repel'&&recipient.cur)repelKit(b,from,recipient);
 }
 if(!kit&&b.classRedesign&&klass==='Cleric'&&amount>0&&!recipient.tempKind){
  const power=Math.max(1,from.heal||18);from.healBank=Math.min(power*2,(from.healBank??0)+Math.max(1,Math.round(power*.5)));
 }
 if(!kit&&!b.classRedesign&&klass==='Cleric'&&amount>0){
  const group=friendly.filter(a=>DIST(a,from)<=RADIUS.cleric&&a.cur<a.hp);
  group.forEach((ally,i)=>healAlly('cleric-heal',ally,(from.heal||18)*.28,{radius:RADIUS.cleric,pulse:i===0,secondary:true}));
 }
 if(!kit&&klass==='Paladin'){
  alliesIn(from,friendly,RADIUS.shield).forEach((ally,i)=>{
   const shield=Math.max(3,Math.round(ally.hp*.10)),gained=Math.max(0,shield-ally.ward);
   ally.ward=Math.max(ally.ward,shield);
   if(gained||i===0)emit('shield',from,ally,gained,{radius:RADIUS.shield,pulse:i===0,secondary:true});
   if(ally.cur<ally.hp)healAlly('paladin-heal',ally,ally.hp*.045,{radius:RADIUS.shield,secondary:true});
  });
 }
 if(!kit&&amount>0&&klass==='Templar'){
  const mark=b.classRedesign?'sanctuary-break':'weaken';
  putZone(b,from,b.classRedesign?recipient:to,mark,RADIUS.weaken,b.classRedesign?4000:2750);
  emit(mark,from,b.classRedesign?recipient:to,0,{radius:RADIUS.weaken,secondary:true});
 }
 if(!kit&&amount>0&&klass==='Guardian'&&from.cur>0){
  putZone(b,from,from,'cover',RADIUS.cover,3350);
  emit('cover',from,from,0,{radius:RADIUS.cover,secondary:true});
 }
 if(amount>0&&!markedAlly&&!action.markedAlly&&hasItem(from,'barbed-silver-jewelry')){
  const ally=alliesIn(from,friendly,RADIUS.aid)[0];
  if(grantBarbs(from,ally))emit('barbs',from,ally,0,{secondary:true});
 }
 for(const [fallen,killer] of deaths)onDeath(b,fallen,killer);
 if(b.highHooks)highSignatureHit(b,from,recipient,amount,b.highHooks);
}
function delayClassAction(b,f,ms){
 f.staggerAt=b.timeMs;f.staggerUntil=Math.max(f.staggerUntil,b.timeMs+ms);
}
function tryInterpose(b,{kind,from,to},resolvedRaw){
 if(b.basicActionKits||!b.classRedesign||resolvedRaw!==undefined||!['hit','backstab','therian-burst','therian-charged'].includes(kind)||!backline(to)||to.tempKind||
    covered(b,to)||to.ritualShields>0)return false;
 const knight=live(partyOf(b,to.side)).filter(f=>f!==to&&!f.tempKind&&classOf(f)==='Knight'&&
   (f.interposeAt??0)<=b.timeMs&&f.rootUntil<=b.timeMs&&f.staggerUntil<=b.timeMs&&
   f.disarmUntil<=b.timeMs&&DIST(f,to)<=RADIUS.aid).sort((a,c)=>DIST(a,to)-DIST(c,to)||a.id-c.id)[0];
 if(!knight)return false;
 knight.interposeAt=b.timeMs+8000;
 const spot=rareFreeSpot(to,knight,false,b);
 if(spot&&DIST(spot,to)<DIST(knight,to)){knight.x=spot.x;knight.y=spot.y;}
 knight.facing=bearing(knight,from);
 if(!tryMuleta(b,from,knight,charterEvent))delayClassAction(b,from,Math.max(0,from.nextActAt-b.timeMs)+900);
 charterEvent(b,'interpose',knight,to,0);
 b.log=knight.name+' parries the hit meant for '+to.name+'.';
 return true;
}
function trySanctuaryBreak(b,f){
 if(b.basicActionKits||!b.classRedesign||f.tempKind)return false;
 const index=b.zones.findIndex(z=>z.kind==='sanctuary-break'&&z.side!==f.side&&z.until>b.timeMs&&DIST(z,f)<=z.radius);
 if(index<0)return false;
 const [z]=b.zones.splice(index,1),owner=(z.side===0?b.a:b.e).find(c=>c.id===z.owner);
 if(!breakRitualShield(f)){
  if(f.celestialShield>0)f.celestialShield=0;
  else f.ward=0;
 }
 delayClassAction(b,f,1000);
 if(owner)charterEvent(b,'sanctuary-delay',owner,f,0);
 return true;
}
function releaseComebackHealing(b){
 if(!b.classRedesign)return;
 for(const group of [b.a,b.e])for(const cleric of group){
  if(!cleric.cur||usesKit(b,cleric)||cleric.tempKind||!cleric.healBank||classOf(cleric)!=='Cleric')continue;
  const ally=alliesIn(cleric,live(group),RADIUS.aid).find(f=>f.cur<=f.hp*.35);
  if(!ally)continue;
  const scaling=b.timeMs>=60000?.45:b.timeMs>=36000?.70:1;
  const amount=grantHealing(b,cleric,ally,Math.max(1,Math.round(cleric.healBank*scaling)));
  if(amount>0){cleric.healBank=0;charterEvent(b,'comeback-heal',cleric,ally,amount,{radius:RADIUS.aid,buff:true});}
 }
}
function act(b){
 const parties=[b.a,b.e],first=b.turn;
 let any=false;
 // Check each eligible fighter, not one shared attack slot. Interleave sides
 // and rotate which side goes first when a time step contains valid actions.
 for(let i=0;i<Math.max(b.a.length,b.e.length);i++)for(const side of [first,1-first]){
  const group=parties[side];if(i>=group.length)continue;
  const f=group[(b.cursor[side]+i)%group.length];
  if(!f.cur||f.tempKind==='afterimage'||b.timeMs<readyTime(f))continue;
  // Try the best legal action already in the facing cone. If no target
  // is in range and faced, movement and turning continue while at READY.
  const action=choose(f,live(group),live(parties[1-side]),b,{faced:true});
  if(!action){
   // If neither side can target the other, invisibility still expires by
   // spending the invisible Fate's normal actions waiting in place.
   if(f.cloakActs>0&&!live(parties[1-side]).some(targetable)){actionReady(f,b.timeMs);spendItemAction(f);any=true;}
   continue;
  }
  if(f.skipActionBy){
   f.skipActionBy=null;actionReady(f,b.timeMs,action.kind);spendItemAction(f);
   b.count++;b.actions.push({kind:'interrupted',from:f.id,to:f.id,amount:0,range:0,facingError:0,at:b.timeMs,hp:f.cur});
   b.log=f.name+' loses her action.';any=true;continue;
  }
  const supportive=usesKit(b,f)?supportAction(action):action.kind==='heal';
  if(f.disarmUntil>b.timeMs&&!supportive&&action.kind!=='interrupt')continue;
  if(trySanctuaryBreak(b,f)){any=true;continue;}
  if(b.infEnabled&&!supportive&&action.kind!=='interrupt'&&!infiniteBeforeAttack(b,f,infiniteHooks(b))){any=true;continue;}
  if(!supportive&&rareSpendVision(b,f,action.to)){action.pierceHidden=true;charterEvent(b,'black-glass-sight',f,action.to,0);}
  perform(b,action);
  if(action.kitCleaveRaw&&f.cur)for(const other of action.others)if(other.cur&&other.side!==f.side&&DIST(f,other)<=MELEE_RANGE)
   perform(b,{kind:'hit',from:f,to:other,basicAction:'Heavy Cleave'},Math.max(1,Math.round(action.kitCleaveRaw*.65)));
  if(godItem(f,UNCOMMON_ITEMS.blindfold))uncommonAction(b,f,(...args)=>itemDirectDamage(b,...args));any=true;
 }
 if(any){
  b.turn=1-first;
  for(const side of [0,1])if(parties[side].length)b.cursor[side]=(b.cursor[side]+1)%parties[side].length;
 }
}
function rareFreeSpot(anchor,exclude=null,rear=false,b){
 const occupied=[...b.a,...b.e].filter(f=>f.cur&&f!==exclude&&f!==anchor&&f.tempKind!=='afterimage');
 const heading=rear?anchor.facing+Math.PI:0;
 const offsets=rear?[0,.35,-.35,.65,-.65,.95,-.95,1.2,-1.2,1.45,-1.45]:[0,.75,-.75,1.5,-1.5,2.2,-2.2,Math.PI];
 for(const range of rear?[21,24,27]:[21,28,37,48])for(const offset of offsets){
  const point=inside({x:anchor.x+Math.cos(heading+offset)*range,y:anchor.y+Math.sin(heading+offset)*range});
  if((!rear||Math.abs(signedAngle(heading,bearing(anchor,point)))<Math.PI/2)&&
      !overlaps(anchor,point)&&occupied.every(f=>!overlaps(f,point)))return point;
 }
 return null;
}
const healthShare=party=>{const side=party.filter(f=>!f.tempKind||f.tempKind==='eternal-astral');return side.reduce((n,f)=>n+f.cur,0)/side.reduce((n,f)=>n+f.hp,0);};
export function stepSpatial(b,ms){
 b.actions=[];
 let rest=clamp(Number.isFinite(ms)?ms:0,0,1000);
 while(rest>0){
  let delta=Math.min(40,rest);
  for(const f of [...b.a,...b.e]){
   const deadline=readyTime(f)-b.timeMs;
   if(f.cur&&deadline>1e-7&&deadline<delta)delta=deadline;
  }
  const before=b.actions.length;
  const shots=b.projectiles??[],movingTargets=shots.some(shot=>shot.pierce)?[...b.a,...b.e]:shots.map(({action:{to}})=>to);
  const positions=new Map(movingTargets.map(to=>[to.id,{x:to.x,y:to.y}]));
  rest-=delta;b.timeMs+=delta;
  if(b.eternal)b.eternalRealTime=(b.eternalRealTime??0)+delta;
  infiniteExpire(b);celestialExpire(b);
  if(b.shipDuel)flyStarships(b,delta);else movement(b,delta);
  refreshZones(b);pulseGraveCandles(b,charterEvent);pulseFlowers(b);faceUnits(b,delta);
  if(b.projectiles?.length)moveProjectiles(b,delta,positions,shot=>projectileHit(b,shot),shot=>projectileMiss(b,shot));
  if(b.rareEnabled)rareTick(b,{place:placeFate,freeSpot:(a,x,r)=>rareFreeSpot(a,x,r,b),
   damage:(f,e,raw,kind,attack)=>signatureDamage(b,f,e,raw,kind,attack),emit:charterEvent});
  releaseSaintsThread(b,charterEvent);
  charterEffects(b);mythicEffects(b);act(b);
  if(b.therianCombat&&b.therianSignatures)therianSignatureTick(b,{emit:charterEvent,damage:(f,to,raw,kind)=>signatureDamage(b,f,to,raw,kind),targetable});
  if(b.astralGodItems)astralTick(b,{emit:charterEvent,heal:grantHealing,damage:(f,to,raw,kind)=>signatureDamage(b,f,to,raw,kind),targetable,distance:DIST});
  if(b.mythicGodItems)mythicRelicTick(b,{emit:charterEvent,heal:grantHealing,damage:(f,to,raw,kind)=>signatureDamage(b,f,to,raw,kind),targetable,distance:DIST});
  if(b.legendaryGodItems)legendaryRelicTick(b,{emit:charterEvent,heal:grantHealing,damage:(f,to,raw,kind)=>signatureDamage(b,f,to,raw,kind),targetable,distance:DIST});
  if(b.epicGodItems)epicRelicTick(b,{emit:charterEvent,heal:grantHealing,damage:(f,to,raw,kind)=>signatureDamage(b,f,to,raw,kind),targetable,distance:DIST});
   if(b.highHooks)highSignatureTick(b,b.highHooks);
  celestialTick(b,{place:placeFate,emit:charterEvent,damage:(f,e,raw,kind)=>signatureDamage(b,f,e,raw,kind)});
  releaseComebackHealing(b);
  if(b.infEnabled){
   const hooks=infiniteHooks(b);infiniteTick(b,hooks);
   for(const side of [0,1])infiniteRescue(b,side,hooks);
  }
  if(b.eternal){
   eternalTick(b,{emit:charterEvent,place:placeFate,init:initItems,death:onDeath,heal:grantHealing,healBlocked:healingBlocked,random:()=>mythicRandom(b)});
   if(applyRewind(b,rewindBoost,charterEvent)){
    if((b.eternalRealTime??0)>=MAX_FIGHT_MS)return healthShare(b.a)>healthShare(b.e)?'win':'loss';
    return null;
   }
   rewindFrame(b);
  }
  if(b.actions.length>before)captureItemUses(b,b.actions.slice(before));
  if(!(b.infEnabled?teamAlive(b,0):b.a.some(f=>f.cur&&(!f.tempKind||f.tempKind==='eternal-astral')))&&!rarePending(b,0))return 'loss';
  if(!(b.infEnabled?teamAlive(b,1):b.e.some(f=>f.cur&&(!f.tempKind||f.tempKind==='eternal-astral')))&&!rarePending(b,1)){if(!nextWave(b))return 'win';}
  if(b.infEnabled){
   const deadline=infiniteDeadline(b);if(deadline.length===1)return deadline[0]===0?'win':'loss';
  }

  if((b.eternalRealTime??b.timeMs)>=MAX_FIGHT_MS&&!rarePending(b,0)&&!rarePending(b,1))return healthShare(b.a)>healthShare(b.e)?'win':'loss';
 }
 return null;
}
