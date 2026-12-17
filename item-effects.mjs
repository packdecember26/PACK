import {activeBattleItemCopy} from './infinite-signatures.mjs?v=0.1.160';
import {grantHealing} from './celestial-fates.mjs?v=0.1.175';
// In-battle items live on the battle copy only. Nothing here changes a saved Fate.
import {scaledItem,CROSSBOW,canEquipItem} from './items.mjs?v=0.1.175';
import {classOf} from './classes.mjs?v=0.1.164';
export const ITEM_RULES=Object.freeze({...scaledItem(1),flowerPulseMs:750,flowerSeek:.55,flowerStop:.72});
export const effectFor=(f,slug)=>{const copy=activeBattleItemCopy(f,slug);return scaledItem(copy?.lv??1,copy?.r??0);};
const live=side=>side.filter(f=>f.cur>0);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const targetable=f=>f.cur>0&&!f.cloakActs&&!f.celestialHidden&&(f.tempKind!=='afterimage'||f.decoyActive);
export const hasItem=(f,id)=>Boolean((f?.items?.includes(id)??(f?.item===id))||f?.infItems?.some(c=>c.slug===id));
export const attackReach=(f,normal)=>hasItem(f,CROSSBOW)&&(canEquipItem(CROSSBOW,classOf(f))||hasItem(f,'subclassing-textbook')||f?.infItems?.some(c=>c.slug===CROSSBOW))?Math.max(normal,effectFor(f,CROSSBOW).crossbowRange):normal;
export function initItems(f){
 Object.assign(f,{itemBase:{hp:f.hp,atk:f.atk,heal:f.heal??0},vows:0,barbs:false,barbFraction:0,ritualShields:0,bannerActs:0,bannerDamage:ITEM_RULES.bannerDamage,bannerSpeed:ITEM_RULES.bannerSpeed,maskActs:0,maskDamage:ITEM_RULES.maskDamage,cloakActs:0});
}
export function speedForItem(f){return f.bannerActs>0?f.bannerSpeed:1;}
export function spendItemAction(f){
 let damage=1;
 if(f.bannerActs>0){f.bannerActs--;damage*=1+f.bannerDamage;}
 if(f.maskActs>0){f.maskActs--;damage*=1+f.maskDamage;}
 if(f.cloakActs>0)f.cloakActs--;
 return damage;
}
export function breakRitualShield(f){
 if(!f.ritualShields)return false;
 f.ritualShields--;return true;
}
export function triggerCloak(f){
 if(f.cur&&hasItem(f,'tattered-black-cloak')&&!f.cloakActs&&!f.celestialHidden&&(f.tempKind!=='afterimage'||f.decoyActive)){f.cloakActs=effectFor(f,'tattered-black-cloak').cloakActions;return true;}
 return false;
}
export function flowerDestination(b,f){
 if(f.cur/f.hp>=ITEM_RULES.flowerSeek&&!f.seekingFlowers||f.cur/f.hp>=ITEM_RULES.flowerStop){
  f.seekingFlowers=false;return null;
 }
 const zones=b.zones.filter(z=>z.kind==='flowers'&&z.side===f.side);
 const nearest=zones.reduce((a,z)=>!a||distance(f,z)<distance(f,a)?z:a,null);
 f.seekingFlowers=Boolean(nearest);return nearest;
}
const sideOwner=(b,z)=>(z.side===0?b.a:b.e).find(f=>f.id===z.owner);
export function pulseFlowers(b){
 if(b.timeMs<(b.nextFlowerPulse??0)||!b.zones.some(z=>z.kind==='flowers'))return;
 b.nextFlowerPulse=b.timeMs+ITEM_RULES.flowerPulseMs;
 for(const f of [...b.a,...b.e]){
  if(!f.cur||f.cur>=f.hp)continue;
  const z=b.zones.filter(z=>z.kind==='flowers'&&z.side===f.side&&distance(f,z)<=z.radius).sort((a,b)=>(b.recover??0)-(a.recover??0))[0];
  if(!z)continue;
  const source=sideOwner(b,z)??f;
  const amount=grantHealing(b,source,f,Math.max(1,Math.round(f.hp*(z.recover??ITEM_RULES.flowerRecover))));
  if(!amount)continue;
  b.actions.push({kind:'flower-heal',from:source.id,to:f.id,amount,at:b.timeMs,secondary:true});
 }
}
export function grantBarbs(wearer,ally){
 if(!ally?.cur||!hasItem(wearer,'barbed-silver-jewelry'))return false;
 ally.barbs=true;ally.barbFraction=Math.max(ally.barbFraction??0,effectFor(wearer,'barbed-silver-jewelry').reflectFraction);return true;
}
export function triggerDeathItems(b,defeated,killer){
 const parties=[b.a,b.e],friends=live(parties[defeated.side]),foes=live(parties[1-defeated.side]);
 const emit=(kind,f,amount,extra={})=>b.actions.push({kind,from:f.id,to:f.id,amount,at:b.timeMs,secondary:true,...extra});
 for(const f of friends){
  if(!hasItem(f,'kept-promise-ring'))continue;
  f.vows++;const previousHp=f.hp,percent=f.cur/previousHp,mult=1+f.vows*effectFor(f,'kept-promise-ring').vowBoost;
  f.hp=f.itemBase.hp*mult;f.atk=f.itemBase.atk*mult;f.heal=f.itemBase.heal*mult;
  f.cur=Math.max(1,Math.min(f.hp,Math.round(f.hp*percent)));emit('vow',f,f.vows);
 }
 for(const whose of b.legacyRitualScroll?[friends,foes]:[friends]){
  const source=whose.filter(f=>hasItem(f,'ritual-shield-scroll')).reduce((best,f)=>
   !best||effectFor(f,'ritual-shield-scroll').shieldCount>effectFor(best,'ritual-shield-scroll').shieldCount?f:best,null);
  const count=source?effectFor(source,'ritual-shield-scroll').shieldCount:0;
  if(count)for(const f of whose){if((f.hushShieldUntil??0)>b.timeMs)continue;f.ritualShields+=count;emit('ritual-shield',f,count,{itemOwner:source.id});}
 }
 for(const f of foes){
  if(hasItem(f,'yellow-funeral-flowers')){
   const e=effectFor(f,'yellow-funeral-flowers');
   b.zones.push({owner:f.id,side:f.side,kind:'flowers',x:defeated.x,y:defeated.y,radius:e.flowerRadius,recover:e.flowerRecover,until:Infinity});
   emit('flowers',f,0);
  }
  if(hasItem(f,'white-war-banner')){
   b.zones=b.zones.filter(z=>z.kind!=='banner'||z.owner!==f.id);
   b.zones.push({owner:f.id,side:f.side,kind:'banner',x:f.x,y:f.y,radius:0,until:Infinity});
   const e=effectFor(f,'white-war-banner');
   for(const ally of foes){
    if(!ally.bannerActs||e.bannerDamage>=ally.bannerDamage){ally.bannerDamage=e.bannerDamage;ally.bannerSpeed=e.bannerSpeed;}
    ally.bannerActs=Math.max(ally.bannerActs,e.bannerActions);
   }
   emit('banner',f,0);
  }
 }
 if(killer?.cur&&hasItem(killer,'bloodied-iron-mask')&&killer.side!==defeated.side){
  const e=effectFor(killer,'bloodied-iron-mask');killer.maskActs=e.maskActions;killer.maskDamage=e.maskDamage;emit('mask',killer,0);
 }
}
