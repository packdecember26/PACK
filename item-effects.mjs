// In-battle items live on the battle copy only. Nothing here changes a saved Fate.
export const ITEM_RULES=Object.freeze({
 flowerRadius:28,flowerPulseMs:750,flowerRecover:.05,flowerSeek:.55,flowerStop:.72,
 crossbowRange:45,reflectFraction:.50,shieldCount:3,bannerActions:3,bannerDamage:.25,
 bannerSpeed:1.25,maskActions:5,maskDamage:.35,cloakActions:3
});
const live=side=>side.filter(f=>f.cur>0);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const targetable=f=>f.cur>0&&!f.cloakActs;
export const hasItem=(f,id)=>f?.items?.includes(id)??(f?.item===id);
export const attackReach=(f,normal)=>hasItem(f,'templar-crossbow')?Math.max(normal,ITEM_RULES.crossbowRange):normal;
export function initItems(f){
 Object.assign(f,{itemBase:{hp:f.hp,atk:f.atk,heal:f.heal??0},vows:0,barbs:false,ritualShields:0,bannerActs:0,maskActs:0,cloakActs:0});
}
export function speedForItem(f){return f.bannerActs>0?ITEM_RULES.bannerSpeed:1;}
export function spendItemAction(f){
 let damage=1;
 if(f.bannerActs>0){f.bannerActs--;damage*=1+ITEM_RULES.bannerDamage;}
 if(f.maskActs>0){f.maskActs--;damage*=1+ITEM_RULES.maskDamage;}
 if(f.cloakActs>0)f.cloakActs--;
 return damage;
}
export function breakRitualShield(f){
 if(!f.ritualShields)return false;
 f.ritualShields--;return true;
}
export function triggerCloak(f){
 if(f.cur&&hasItem(f,'tattered-black-cloak')&&!f.cloakActs){f.cloakActs=ITEM_RULES.cloakActions;return true;}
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
export function pulseFlowers(b){
 if(b.timeMs<(b.nextFlowerPulse??0)||!b.zones.some(z=>z.kind==='flowers'))return;
 b.nextFlowerPulse=b.timeMs+ITEM_RULES.flowerPulseMs;
 for(const f of [...b.a,...b.e]){
  if(!f.cur||f.cur>=f.hp)continue;
  const z=b.zones.find(z=>z.kind==='flowers'&&z.side===f.side&&distance(f,z)<=z.radius);
  if(!z)continue;
  const amount=Math.min(f.hp-f.cur,Math.max(1,Math.round(f.hp*ITEM_RULES.flowerRecover)));f.cur+=amount;
  b.actions.push({kind:'flower-heal',from:f.id,to:f.id,amount,at:b.timeMs,secondary:true});
 }
}
export function grantBarbs(wearer,ally){
 if(!ally?.cur||!hasItem(wearer,'barbed-silver-jewelry'))return false;
 ally.barbs=true;return true;
}
export function triggerDeathItems(b,defeated,killer){
 const parties=[b.a,b.e],friends=live(parties[defeated.side]),foes=live(parties[1-defeated.side]);
 const emit=(kind,f,amount)=>b.actions.push({kind,from:f.id,to:f.id,amount,at:b.timeMs,secondary:true});
 for(const f of friends){
  if(!hasItem(f,'kept-promise-ring'))continue;
  f.vows++;const previousHp=f.hp,percent=f.cur/previousHp;
  f.hp=f.itemBase.hp*(1+f.vows);f.atk=f.itemBase.atk*(1+f.vows);f.heal=f.itemBase.heal*(1+f.vows);
  f.cur=Math.max(1,Math.min(f.hp,Math.round(f.hp*percent)));emit('vow',f,f.vows);
 }
 for(const whose of [friends,foes]){
  if(whose.some(f=>hasItem(f,'ritual-shield-scroll'))){
   for(const f of whose){f.ritualShields+=ITEM_RULES.shieldCount;emit('ritual-shield',f,ITEM_RULES.shieldCount);}
  }
 }
 for(const f of foes){
  if(hasItem(f,'yellow-funeral-flowers')){
   b.zones.push({owner:f.id,side:f.side,kind:'flowers',x:defeated.x,y:defeated.y,radius:ITEM_RULES.flowerRadius,until:Infinity});
   emit('flowers',f,0);
  }
  if(hasItem(f,'white-war-banner')){
   b.zones=b.zones.filter(z=>z.kind!=='banner'||z.owner!==f.id);
   b.zones.push({owner:f.id,side:f.side,kind:'banner',x:f.x,y:f.y,radius:0,until:Infinity});
   for(const ally of foes)ally.bannerActs=Math.max(ally.bannerActs,ITEM_RULES.bannerActions);
   emit('banner',f,0);
  }
 }
 if(killer?.cur&&hasItem(killer,'bloodied-iron-mask')&&killer.side!==defeated.side){
  killer.maskActs=ITEM_RULES.maskActions;emit('mask',killer,0);
 }
}
