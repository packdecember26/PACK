import {ASTRAL_GOD_ITEMS,astralGodDetails} from './astral-god-items.mjs?v=0.1.188';
import {MYTHIC_GOD_ITEMS,mythicGodDetails} from './mythic-god-items.mjs?v=0.1.187';
import {LEGENDARY_GOD_ITEMS,legendaryGodDetails} from './legendary-god-items.mjs?v=0.1.186';
import {EPIC_GOD_ITEMS,epicGodDetails} from './epic-god-items.mjs?v=0.1.185';
import {levelledItemDetails} from './item-ability-scaling.mjs?v=0.1.175';
import {NEW_GOD_ITEMS,graveCandleCount,SUBCLASS_BOOK,subclassAllowance} from './god-item-additions.mjs?v=0.1.188';
import {itemRarity} from './ascension.mjs?v=0.1.188';
import {wholeStat,wholePercent} from './display-stats.mjs?v=0.1.6';
export const COMMON_GOD_ITEMS=Object.freeze([
 ['magic-twin-chalice','Magic Twin Chalice','♜','Healer only. Starts battle as two copies, each at half health.'],
 ['yellow-funeral-flowers','Yellow Funeral Flowers','✿','When an enemy falls, it leaves a healing circle for the rest of the battle. Wounded allies move to it.'],
 ['barbed-silver-jewelry','Barbed Silver Jewelry','✧','Heals mark allies to reflect half the damage from their next hit. A damaging attack that heals no one marks the lowest-health nearby ally instead.'],
 ['kept-promise-ring','Kept Promise Ring','◈','Each fallen ally adds 100% of her base health, attack, and healing.'],
 ['templar-crossbow','Templar Crossbow','⌁','Templar only. Fires bolts for 100% attack damage at 45 range.'],
 ['ritual-shield-scroll','Ritual Shield Scroll','▤','Whenever an ally falls, living allies gain three orbiting shields. Each blocks one hit.'],
 ['white-war-banner','White War Banner','⚑','When an enemy falls, a banner boosts allies’ movement, action speed, and damage for their next three actions.'],
 ['bloodied-iron-mask','Bloodied Iron Mask','◐','When she defeats an enemy, she deals 35% more damage for her next five actions.'],
 ['tattered-black-cloak','Tattered Black Cloak','◭','When attacked, she cannot be targeted for her next three actions.']
].map(([id,name,icon,description])=>Object.freeze({id,name,icon,description})));
export const ITEMS=Object.freeze([...COMMON_GOD_ITEMS,...NEW_GOD_ITEMS,...EPIC_GOD_ITEMS,...LEGENDARY_GOD_ITEMS,...MYTHIC_GOD_ITEMS,...ASTRAL_GOD_ITEMS]);
export const itemById=new Map(ITEMS.map(item=>[item.id,item]));

export const CHALICE='magic-twin-chalice';
export const CROSSBOW='templar-crossbow';
export const canEquipItem=(slug,klass)=>slug===CHALICE?klass==='Healer':slug===CROSSBOW?klass==='Templar':true;
// The textbook spends a normal unlocked slot. It changes class access only.
export function validGodItemSlots(klass,copies,maxRarity=7){
 const seen=new Set(),eligible=copies.map(copy=>{
  if(!copy||!itemById.has(copy.slug)||itemRarity(copy)>maxRarity||seen.has(copy.slug))return null;
  seen.add(copy.slug);return copy;
 });
 const textbook=eligible.find(c=>c?.slug===SUBCLASS_BOOK);
 let exceptions=textbook?subclassAllowance(textbook.lv):0;
 return eligible.map(copy=>copy&&(canEquipItem(copy.slug,klass)||exceptions-->0)?copy:null);
}

const progress=level=>(Math.min(99,Math.max(1,Number(level)||1))-1)/98;
export function scaledItem(level,rarity=0){
 const t=progress(level),r=itemRarity({r:rarity}),boost=1.12**r;
 const bounded=x=>1-(1-x)*.88**r;
 return {twin:bounded(.50+.25*t),flowerRadius:(28+7*t)*boost,flowerRecover:(.05+.05*t)*boost,reflectFraction:bounded(.5+.25*t),
  vowBoost:(1+.5*t)*boost,crossbowRange:(45+13*t)*boost,crossbowFireRate:(1+.60*t)*boost,crossbowArrowSpeed:(125+125*t)*boost,crossbowDamage:(1+.50*t)*boost,shieldCount:3+Math.floor(2*t)+r,
  bannerActions:3+Math.floor(2*t)+r,bannerDamage:(.25+.20*t)*boost,bannerSpeed:1+(.25+.20*t)*boost,
  maskActions:5+Math.floor(3*t)+r,maskDamage:(.35+.25*t)*boost,cloakActions:3+Math.floor(2*t)+r};
}
export function itemDescription(copy){
 const e=scaledItem(copy.lv,copy.r),pct=wholePercent;
 switch(copy.slug){
  case 'grave-candles':return 'When anyone falls, spawn '+graveCandleCount(copy.lv)+' grave '+(graveCandleCount(copy.lv)===1?'candle':'candles')+'. Each candle heals the first ally to approach for 50% max HP or roots the first enemy for 2 seconds, then is consumed.';
  case SUBCLASS_BOOK:return 'Equip up to '+subclassAllowance(copy.lv)+' class-restricted '+(subclassAllowance(copy.lv)===1?'item':'items')+' from outside the wearer’s class. Each uses a normal equipment slot and must match the wearer’s rarity or lower.';
  case CHALICE:return 'Healer only. Splits into two at battle start. Each starts at '+pct(e.twin)+' health.';
  case 'yellow-funeral-flowers':return 'Fallen enemies leave a permanent healing circle. It has '+wholeStat(e.flowerRadius)+' range and restores '+pct(e.flowerRecover)+' health per pulse.';
  case 'barbed-silver-jewelry':return 'A heal marks its target to reflect '+pct(e.reflectFraction)+' of the next hit. If an attack heals no one, it marks the lowest-health nearby ally instead.';
  case 'kept-promise-ring':return 'Each fallen ally adds '+pct(e.vowBoost)+' of her base health, attack, and healing.';
  case CROSSBOW:return 'Templar only. Fires a bolt for '+pct(e.crossbowDamage)+' of attack damage at up to '+wholeStat(e.crossbowRange)+' range. Fire rate: '+pct(e.crossbowFireRate)+' of normal. Bolt speed: '+wholeStat(e.crossbowArrowSpeed)+' range/s.';
  case 'ritual-shield-scroll':return 'When an ally falls, living allies gain '+e.shieldCount+' shields. Each blocks one hit.';
  case 'white-war-banner':return 'When an enemy falls, allies gain '+pct(e.bannerDamage)+' damage and '+pct(e.bannerSpeed-1)+' speed for their next '+e.bannerActions+' actions.';
  case 'bloodied-iron-mask':return 'After defeating an enemy, she deals '+pct(e.maskDamage)+' more damage for her next '+e.maskActions+' actions.';
  case 'tattered-black-cloak':return 'When attacked, she cannot be targeted for her next '+e.cloakActions+' actions.';
  default:return astralGodDetails(copy)?.[0]??mythicGodDetails(copy)?.[0]??legendaryGodDetails(copy)?.[0]??epicGodDetails(copy)?.[0]??levelledItemDetails(copy)?.[0]??itemById.get(copy.slug)?.description??'';
 }
}

// Compare endpoint descriptions, not just the current and next level: rounded values
// still scale even when the next level lands on the same displayed number.
export function itemDescriptionParts(copy){
 const pattern=/\b\d[\d,]*(?:\.\d+)?(?:%|s\b)?/g;
 const current=itemDescription(copy),low=[...itemDescription({...copy,lv:1}).matchAll(pattern)],high=[...itemDescription({...copy,lv:99}).matchAll(pattern)],now=[...current.matchAll(pattern)];
 if(low.length!==high.length||now.length!==low.length){
  if(copy.slug==='coffin-latch'&&now.length===1&&now[0][0]==='2')return [{text:current.slice(0,now[0].index),scales:false},{text:'2',scales:true},{text:current.slice(now[0].index+1),scales:false}];
  return [{text:current,scales:false}];
 }
 let at=0;const parts=[];
 now.forEach((number,i)=>{
  parts.push({text:current.slice(at,number.index),scales:false},{text:number[0],scales:low[i][0]!==high[i][0]});
  at=number.index+number[0].length;
 });
 parts.push({text:current.slice(at),scales:false});return parts;
}
export function itemEffectStats(copy){
 const e=scaledItem(copy.lv,copy.r),pct=wholePercent,n=wholeStat;
 switch(copy.slug){
  case 'grave-candles':return [['Candles per fallen Fate',graveCandleCount(copy.lv)]];
  case SUBCLASS_BOOK:return [['Off-class items allowed',subclassAllowance(copy.lv)]];
  case CHALICE:return [['Starting health per twin',pct(e.twin)]];
  case 'yellow-funeral-flowers':return [['Health per pulse',pct(e.flowerRecover)],['Healing radius',n(e.flowerRadius)]];
  case 'barbed-silver-jewelry':return [['Damage reflected',pct(e.reflectFraction)]];
  case 'kept-promise-ring':return [['Stat boost per fallen ally',pct(e.vowBoost)]];
  case CROSSBOW:return [['Bolt damage',pct(e.crossbowDamage)+' of attack'],['Attack range',n(e.crossbowRange)],['Fire rate',pct(e.crossbowFireRate)+' of normal'],['Bolt speed',n(e.crossbowArrowSpeed)+' range/s']];
  case 'ritual-shield-scroll':return [['Shields per ally',e.shieldCount]];
  case 'white-war-banner':return [['Damage bonus',pct(e.bannerDamage)],['Speed bonus',pct(e.bannerSpeed-1)],['Duration (actions)',e.bannerActions]];
  case 'bloodied-iron-mask':return [['Damage bonus',pct(e.maskDamage)],['Duration (actions)',e.maskActions]];
  case 'tattered-black-cloak':return [['Untargetable (actions)',e.cloakActions]];
  default:return astralGodDetails(copy)?.[1]??mythicGodDetails(copy)?.[1]??legendaryGodDetails(copy)?.[1]??epicGodDetails(copy)?.[1]??levelledItemDetails(copy)?.[1]??[];
 }
}
