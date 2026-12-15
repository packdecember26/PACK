import {wholeStat} from './display-stats.mjs?v=0.1.6';
import {GOD_POINT} from './charter.mjs?v=0.1.3';

export const BUFF_LABELS=Object.freeze({
 'mythic-ring':'Ring · Heal & Damage','mythic-disarm':'Weapon Disabled','mythic-lock':'Locked in Place',overhealth:'Bonus HP',armor:'Armor Up',ritual:'Ritual Shields',protect:'Protected',guard:'Guarded',
 blessing:'Attack Up',banner:'Attack & Speed Up',mask:'Damage Up',vow:'Stats Up',barbs:'Reflect Ready',
 cloak:'Invisible',flowers:'Healing Circle',weaken:'Weakened',burn:'Burning',interrupt:'Interrupted'
});
export function healthStatus(f){
 const max=Math.max(1,f.hp),alive=f.cur>0,pct=value=>Math.min(100,Math.max(0,value/max*100));
 const bonus=alive?Math.max(0,f.bonusHp??0):0,armor=alive?Math.max(0,f.ward??0):0,ritual=alive?Math.max(0,f.ritualShields??0):0;
 return {hp:wholeStat(f.cur),max:wholeStat(max),bonus:wholeStat(bonus),armor:wholeStat(armor),ritual,
  hpWidth:pct(f.cur),bonusWidth:pct(bonus),armorWidth:pct(armor)};
}
export const healthPoints=(f,amount)=>f.godFate?wholeStat(amount/GOD_POINT)+' GP':wholeStat(amount).toLocaleString('en-US');
export function activeBattleBuffs(f,b){
 if(!f.cur||b.done)return [];
 const keys=[];
 const zone=(kind,friendly)=>b.zones?.some(z=>z.kind===kind&&((z.side===f.side)===friendly)&&z.until>b.timeMs&&Math.hypot(z.x-f.x,z.y-f.y)<=z.radius&&(kind!=='cover'||z.owner!==f.id));
 if(zone('shield-spike',true))keys.push('protect');
 if(f.ward>0)keys.push('armor');
 if(f.ritualShields>0)keys.push('ritual');
 if(f.bonusHp>0)keys.push('overhealth');
 if(zone('cover',true))keys.push('guard');
 if(f.blessing>0)keys.push('blessing');
 if(f.bannerActs>0)keys.push('banner');
 if(f.maskActs>0)keys.push('mask');
 if(f.vows>0)keys.push('vow');
 if(f.barbs)keys.push('barbs');
 if(f.cloakActs>0)keys.push('cloak');
 if(zone('flowers',true))keys.push('flowers');
 if(zone('weaken',false))keys.push('weaken');
 if(f.burnNext&&f.burnUntil>b.timeMs)keys.push('burn');
 if(zone('mythic-ring',true))keys.push('mythic-ring');
 if(f.disarmUntil>b.timeMs)keys.push('mythic-disarm');
 if(f.rootUntil>b.timeMs)keys.push('mythic-lock');
 if(f.skipActionBy)keys.push('interrupt');
 return keys;
}
export const zoneTone=Object.freeze({cover:'guard',weaken:'weaken',flowers:'flowers','shield-spike':'protect',banner:'banner','mythic-ring':'mythic-ring'});
export function combatCaption(action){
 const {kind,amount}=action,n=Number.isFinite(amount)?wholeStat(amount):0;
 const heal=kind.includes('heal')||kind==='cleric-aid';
 if(heal){
  if(kind==='emergency-heal')return {label:'Rescue · Full HP',tone:'heal'};
  return amount>0?{label:'Heal +'+n,tone:kind==='flower-heal'?'flowers':'heal'}:null;
 }
 if(kind==='evaded'||kind==='projectile-miss')return {label:'Evaded',tone:'armor'};
 if(kind==='mythic-revive')return {label:'Revived · Half HP',tone:'mythic-ring'};
 if(kind==='mythic-stun')return {label:'Stunned',tone:'interrupt'};
 if(kind==='mythic-disarm'||kind==='mythic-lock'||kind==='mythic-ring')return null;
 if(kind==='redirect')return {label:amount>0?'Guard −'+n:'Guard · Block',tone:'guard',atActor:true};
 if(kind==='interrupt'||kind==='interrupted')return {label:'Interrupt',tone:'interrupt'};
 if(kind==='ritual-break')return {label:'Shield · Block',tone:'ritual'};
 if(kind==='shield')return amount>0?{label:'Armor +'+n,tone:'armor'}:null;
 if(['cover','weaken','flowers','banner','vow','mask','cloak','shield-spike','barbs','ritual-shield'].includes(kind))return null;
 if(action.redirected)return null;
 if(!amount&&action.absorbed)return {label:'Defend · Block',tone:'armor'};
 if(!amount)return null;
 return {label:(kind==='backstab'?'Backstab':kind==='reflect'?'Reflect':kind==='burn'?'Burn':kind==='crossbow'?'Crossbow':kind==='handgun'?'Bonus Shot':kind==='mythic-shield'?'Ricochet':kind==='mythic-arrow'?'Arrow':'Attack')+' −'+n,tone:kind==='reflect'?'barbs':kind==='burn'?'burn':'attack'};
}
