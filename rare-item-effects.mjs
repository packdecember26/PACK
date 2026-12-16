import {hasItem,targetable} from './item-effects.mjs?v=0.1.117';
import {grantHealing,tomeRoots} from './celestial-fates.mjs?v=0.1.114';
import {combatItemAbility} from './item-ability-scaling.mjs?v=0.1.105';
const side=(b,n)=>n===0?b.a:b.e;
const distance=(a,c)=>Math.hypot(a.x-c.x,a.y-c.y);
const regular=f=>f&&!f.tempKind&&!f.crewRole&&!f.starship&&!f.charterEnemy;
const worn=(f,id)=>regular(f)&&hasItem(f,id);
const hidden=f=>f.cur>0&&f.tempKind!=='afterimage'&&(f.cloakActs>0||f.celestialHidden);
function visionAvailable(b,f){
 if(!b||!worn(f,'black-glass-eyes'))return false;
 const {cooldownMs}=combatItemAbility(b,f,'black-glass-eyes');
 return b.timeMs>=(f.blackEyesNext??cooldownMs)||(f.blackEyesRemaining??0)>0;
}
export function rareVisible(b,from,foes){
 // A private action window: no global reveal and no extra action.
 if(visionAvailable(b,from)){
  const targets=foes.filter(hidden);
  if(targets.length)return targets;
 }
 return foes.filter(targetable);
}
export function rareSpendVision(b,from,to){
 if(!hidden(to)||!visionAvailable(b,from))return false;
 const {cooldownMs,actions}=combatItemAbility(b,from,'black-glass-eyes');
 if(b.timeMs>=(from.blackEyesNext??cooldownMs)){
  from.blackEyesNext=b.timeMs+cooldownMs;
  from.blackEyesRemaining=actions;
 }
 from.blackEyesRemaining--;
 return true;
}
export function rareStart(b){
 if(![...b.a,...b.e].some(f=>regular(f)&&['black-glass-eyes','shadow-powder','earthnectar','widowed-hourglass','faithpiece',
  'sacrilege-whip','coffin-latch','necromancy-skull'].some(id=>worn(f,id))))return;
 b.rareEnabled=true;b.rareResurrections=[];b.rareFirstDeath=[false,false];b.rareTempId=-90000;
}
export function rareHeal(b,from,to,emit){
 if(!b.rareEnabled||from===to||from.side!==to.side||!from.cur||!worn(from,'earthnectar')||
    !(from.earthnectarReady||!from.earthnectarRooted&&(from.rootUntil>b.timeMs||tomeRoots(b,from))))return;
 from.earthnectarReady=false;
 // Consume this continuous bout of rooting; subsequent heals won't re-arm it.
 if(from.rootUntil>b.timeMs||tomeRoots(b,from))from.earthnectarRooted=true;
 const effect=combatItemAbility(b,from,'earthnectar'),mult=1+effect.stats;
 to.hp=Math.round(to.hp*mult);to.atk=Math.round(to.atk*mult);to.heal=Math.round((to.heal??0)*mult);
 to.earthnectarSpeed=(to.earthnectarSpeed??1)*mult;
 // This bonus is part of the original heal event, not a second proc chain.
 const restored=Math.max(0,Math.min(to.hp-to.cur,Math.round(to.hp*effect.heal)));to.cur+=restored;
 emit(b,'earthnectar-heal',from,to,restored,{buff:true});
}
export const rareMoveSpeed=f=>(f.rareRevived?(f.rareReviveSpeed??.6):1)*(f.earthnectarSpeed??1);
export function tryCoffinSeal(b,fallen,killer,emit,innate=false){
 if(!b.rareEnabled||!regular(fallen)||killer?.side===fallen.side||!worn(killer,'coffin-latch')||fallen.coffinSealed)return false;
 const effect=combatItemAbility(b,killer,'coffin-latch');
 if((innate&&!effect.blocksUndead)||(killer.coffinCount??0)>=effect.sealed)return false;
 killer.coffinCount=(killer.coffinCount??0)+1;fallen.coffinSealed=true;
 emit?.(b,'coffin-seal',killer,fallen,0);return true;
}
export function rareDeath(b,fallen,killer,emit){
 if(!b.rareEnabled||!regular(fallen))return;
 tryCoffinSeal(b,fallen,killer,emit);
 const n=fallen.side;
 if(b.rareFirstDeath[n])return;
 b.rareFirstDeath[n]=true;
 const source=side(b,n).find(f=>worn(f,'necromancy-skull')&&(f.cur||f===fallen));
 if(source&&!fallen.coffinSealed&&!fallen.rareRevived){
  const effect=combatItemAbility(b,source,'necromancy-skull');
  b.rareResurrections.push({unit:fallen,source,due:b.timeMs+effect.delayMs,effect});
 }
}
export const rarePending=(b,n)=>b.rareResurrections?.some(x=>x.unit.side===n&&x.unit.cur<=0)??false;
export function rareReflect(b,shot,launch,emit){
 if(!b.rareEnabled)return false;
 const {from,to}=shot.action;
 if(!from.cur||!to.cur||to.cur<to.hp||to.faithpieceSpent||!worn(to,'faithpiece')||!(shot.raw>0))return false;
 to.faithpieceSpent=true;
 emit(b,'faithpiece',to,to,0,{buff:true,absorbed:shot.raw});
 launch(b,{from:to,to:from,kind:'faithpiece-shot'},shot.raw*combatItemAbility(b,to,'faithpiece').reflected);
 return true;
}
export function rareTick(b,{place,freeSpot,damage,emit}){
 if(!b.rareEnabled)return;
 for(let i=b.rareResurrections.length-1;i>=0;i--){
  const {unit,source,due,effect=combatItemAbility(b,source,'necromancy-skull')}=b.rareResurrections[i];if(b.timeMs<due)continue;
  b.rareResurrections.splice(i,1);
  if(unit.cur||unit.coffinSealed)continue;
  const base=unit.itemBase;
  unit.hp=Math.max(1,Math.round(base.hp*effect.stats));unit.cur=unit.hp;unit.atk=Math.max(1,Math.round(base.atk*effect.stats));unit.heal=Math.round(base.heal*effect.stats);
  unit.rareRevived=true;unit.rareReviveSpeed=1-effect.slow;unit.nextActAt=b.timeMs;unit.staggerUntil=0;unit.rootUntil=0;unit.ward=0;unit.bonusHp=0;
  const point=freeSpot(unit);if(point)Object.assign(unit,point);
  emit(b,'necromancy-revive',source,unit,unit.cur,{buff:true});
 }
 for(const f of [...b.a,...b.e]){
  if(!f.cur||!regular(f))continue;
  if(worn(f,'earthnectar')){
   const rooted=f.rootUntil>b.timeMs||tomeRoots(b,f);
   if(rooted&&!f.earthnectarRooted)f.earthnectarReady=true;
   f.earthnectarRooted=rooted;
  }
  const hourglass=worn(f,'widowed-hourglass')?combatItemAbility(b,f,'widowed-hourglass'):null;
  if(hourglass&&b.timeMs>=hourglass.summonMs&&!f.hourglassSpent){
   f.hourglassSpent=true;
   const allies=side(b,f.side);
   for(let i=0;i<hourglass.count;i++){
    const point=freeSpot(f);if(!point)break;
    const hp=Math.max(1,Math.round(f.hp*hourglass.stats)),atk=Math.max(1,Math.round(f.atk*hourglass.stats));
    while([...b.a,...b.e,...(b.reinforcements??[])].some(x=>x.id===b.rareTempId))b.rareTempId--;
    const spider={id:b.rareTempId--,name:'Widow Spider',symbol:'✺',klass:'Warrior',role:'Damage',r:f.r,hp,cur:hp,atk,heal:Math.round((f.heal??0)*hourglass.stats),tempKind:'spider',tempUntil:Infinity,tempOwner:f.id};
    place(spider,allies.length,f.side,point.x,point.y,f.temper,b.timeMs);allies.push(spider);
    emit(b,'hourglass-spider',f,spider,0,{buff:true});
   }
  }
  if(f.staggerUntil>b.timeMs||f.disarmUntil>b.timeMs)continue;
  const foes=side(b,1-f.side).filter(targetable);
  const powder=worn(f,'shadow-powder')?combatItemAbility(b,f,'shadow-powder'):null;
  if(powder&&b.timeMs>=(f.shadowPowderNext??powder.cooldownMs)&&foes.length){
   const to=foes.slice().sort((a,c)=>distance(f,a)-distance(f,c)||a.id-c.id).find(enemy=>freeSpot(enemy,f,true));
   if(to){
    const point=freeSpot(to,f,true);
    Object.assign(f,point);f.facing=Math.atan2(to.y-f.y,to.x-f.x);
    f.shadowPowderNext=b.timeMs+powder.cooldownMs;damage(f,to,(1+powder.damage)*f.atk,'shadow-powder',true);
   }
  }
  const whip=worn(f,'sacrilege-whip')?combatItemAbility(b,f,'sacrilege-whip'):null;
  if(whip&&b.timeMs>=(f.sacrilegeNext??whip.cooldownMs)){
   const to=foes.filter(x=>distance(f,x)<=23).sort((a,c)=>distance(f,a)-distance(f,c)||a.id-c.id)[0];
   if(to){
    f.sacrilegeNext=b.timeMs+whip.cooldownMs;
    const victim=damage(f,to,f.atk,'sacrilege-whip',true);
    if(victim?.cur)victim.sacrilegeUntil=Math.max(victim.sacrilegeUntil??0,b.timeMs+whip.blockMs);
   }
  }
 }
}
