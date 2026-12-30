import {tomeRoots,healingBlocked} from './celestial-fates.mjs?v=0.1.215';
import {wholeStat} from './display-stats.mjs?v=0.1.6';
import {GOD_POINT} from './charter.mjs?v=0.1.218';

export const BUFF_LABELS=Object.freeze({
 'infinite-weakened':'Atmost · Halved Stats','infinite-charm':'Switched Sides',
 'celestial-tear':'Tear · Heal & Damage','celestial-tear-foe':'Tear · Weakened','celestial-root':'Locked in Place','celestial-heal-block':'Healing Blocked','celestial-slow':'Slowed',
 'mythic-ring':'Ring · Heal & Damage','mythic-disarm':'Weapon Disabled','mythic-lock':'Locked in Place',overhealth:'Bonus HP',armor:'Armor Up',ritual:'Ritual Shields',protect:'Protected',guard:'Guarded',
 blessing:'Attack Up',banner:'Attack & Speed Up',mask:'Damage Up',vow:'Stats Up',barbs:'Reflect Ready',
 'sun-wax-blind':'Blinded','muleta-boost':'Evasion & Attack Speed Up',cloak:'Invisible',flowers:'Healing Circle',weaken:'Weakened','sanctuary-break':'Sanctuary Break',burn:'Burning',interrupt:'Interrupted'
});
export function healthStatus(f){
 const max=Math.max(1,f.hp),alive=f.cur>0,pct=value=>Math.min(100,Math.max(0,value/max*100));
 const bonus=alive?Math.max(0,f.bonusHp??0):0,armor=alive?Math.max(0,(f.ward??0)+(f.celestialShield??0)):0,ritual=alive?Math.max(0,f.ritualShields??0):0;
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
 if(zone('cover',true)||b.basicActionKits&&[...(b.a??[]),...(b.e??[])].some(a=>a.cur&&a.side===f.side&&a.kitGuard?.id===f.id&&a.kitGuard.until>b.timeMs&&Math.hypot(a.x-f.x,a.y-f.y)<=31))keys.push('guard');
 if(f.blessing>0)keys.push('blessing');
 if(f.bannerActs>0)keys.push('banner');
 if(f.maskActs>0)keys.push('mask');
 if(f.vows>0)keys.push('vow');
 if(f.barbs)keys.push('barbs');
 if(f.sunWaxBlindUntil>b.timeMs)keys.push('sun-wax-blind');
 if(f.muletaBoostUntil>b.timeMs)keys.push('muleta-boost');
 if(f.cloakActs>0||f.celestialHidden)keys.push('cloak');
 if(zone('flowers',true))keys.push('flowers');
 if(zone('weaken',false))keys.push('weaken');
 if(zone('sanctuary-break',false))keys.push('sanctuary-break');
 if(f.burnNext&&f.burnUntil>b.timeMs)keys.push('burn');
 if(zone('mythic-ring',true))keys.push('mythic-ring');
 if(f.disarmUntil>b.timeMs)keys.push('mythic-disarm');
 if(f.rootUntil>b.timeMs)keys.push('mythic-lock');
 if(tomeRoots(b,f))keys.push('celestial-root');
 if(healingBlocked(b,f))keys.push('celestial-heal-block');
 if(zone('celestial-tear',true))keys.push('celestial-tear');
 if(zone('celestial-tear',false))keys.push('celestial-tear-foe');
 if(zone('celestial-banner',false))keys.push('celestial-slow');
 if(f.infWeakened)keys.push('infinite-weakened');
 if(f.infCharm)keys.push('infinite-charm');
 if(f.skipActionBy)keys.push('interrupt');
 return keys;
}
export const zoneTone=Object.freeze({'eternal-space':'celestial-root','infinite-atmost':'infinite','celestial-tear':'celestial-tear','celestial-banner':'celestial-banner',cover:'guard',weaken:'weaken','sanctuary-break':'weaken',flowers:'flowers','shield-spike':'protect',banner:'banner','mythic-ring':'mythic-ring','danger-field':'burn','grave-candle':'burn'});
export function combatCaption(action){
 const {kind,amount}=action,n=Number.isFinite(amount)?wholeStat(amount):0;
 const infiniteLabels={'infinite-root':'Locked in Place','infinite-reality':'Reality Rewritten','infinite-mirror':'Astral Ally',
  'infinite-player':'Items Copied','infinite-charm':'Switched Sides','infinite-revive':'Revived · Stats Boosted','infinite-ender':'Executed','infinite-seer':'Judgment −'+n};
 const eternalLabels={'eternal-rewind':'Time Rewound','eternal-ambition':'Limits Broken','eternal-influence':'Sides Switched','eternal-release':'Allegiance Restored','eternal-siphon-guard':'Death Denied','eternal-astral':'Astral Ally','eternal-ion-retaliation':'Retaliation','eternal-relica':'Relic Granted','eternal-source':'Overflow +'+n};
 if(Object.hasOwn(eternalLabels,kind))return {label:eternalLabels[kind],tone:'celestial-root'};
 if(Object.hasOwn(infiniteLabels,kind))return {label:infiniteLabels[kind],tone:'infinite'};
 if(kind==='kit-intercede')return {label:'Intercede · Guarded',tone:'guard'};
 if(kind==='kit-repel')return {label:'Repel',tone:'guard'};
 if(kind==='kit-judgment')return {label:'Judgment · Healing Blocked',tone:'interrupt'};
 if(kind==='kit-sunder')return {label:'Sunder Armor −'+n,tone:'armor'};
 if(kind==='kit-vanish')return {label:'Vanish',tone:'cloak'};
 if(kind==='interpose')return {label:'Interpose · Parry',tone:'guard'};
 if(kind==='sanctuary-delay')return {label:'Sanctuary Break',tone:'interrupt'};
 if(kind==='comeback-heal'&&n>0)return {label:'Comeback Heal +'+n,tone:'heal'};
 if(kind==='blood-feast-heal'&&n>0)return {label:'Blood Feast +'+n+' HP',tone:'heal'};
 if(kind==='blood-feast-power')return {label:'Blood Feast +'+(+amount.toFixed(2))+'% ATK',tone:'attack'};
 const heal=kind==='haptic-repair'||kind.includes('heal')||kind==='cleric-aid';
 if(heal){
  if(kind==='haptic-repair')return {label:'Hull Repair +'+n,tone:'heal'};
  if(kind==='emergency-heal')return {label:'Rescue · Full HP',tone:'heal'};
  return amount>0?{label:'Heal +'+n,tone:kind==='flower-heal'?'flowers':'heal'}:null;
 }
 if(kind==='faithpiece')return {label:'Projectile Reflected',tone:'armor',atActor:true};
 if(kind==='necromancy-revive')return {label:'Revived',tone:'mythic-ring'};
 if(kind==='coffin-seal')return {label:'Resurrection Sealed',tone:'mythic-lock'};
 if(kind==='hourglass-spider')return {label:'Widow Spider',tone:'mythic-ring'};
 if(kind==='black-glass-sight')return {label:'Invisible Target',tone:'mythic-lock'};
 if(kind==='sacrilege-whip'||kind==='shadow-powder')return n>0?{label:(kind==='shadow-powder'?'Backstab −':'Whip −')+n,tone:'attack'}:null;
 if(kind==='ashen-burn')return n>0?{label:'Burn −'+n,tone:'burn'}:null;
 if(kind==='ashen-brand')return {label:'Marked to Burn',tone:'burn'};
 if(kind==='grave-candle-root')return {label:'Grave Candle · Root',tone:'mythic-lock'};
 if(kind==='muleta-evade')return {label:'Interrupt Evaded',tone:'armor',atActor:true};
 if(kind==='evaded'||kind==='projectile-miss')return {label:'Evaded',tone:'armor'};
 if(kind==='mythic-revive')return {label:'Revived · Half HP',tone:'mythic-ring'};
 const celestialLabels={
  'celestial-tear':'Tear Opened','celestial-root':'Locked in Place','celestial-image':'Afterimage','celestial-fade':'Invisible',
  'celestial-astral':'Astral Ally','celestial-hex':'Hex Dash','celestial-beam':'Ricochet Beam','celestial-stun':'Stunned',
  'celestial-banner':'Banner Planted','celestial-shield':'Overshield +'+n
 };
 if(Object.hasOwn(celestialLabels,kind))return {label:celestialLabels[kind],tone:'celestial-tear'};
 if(kind==='mythic-stun')return {label:'Stunned',tone:'interrupt'};
 if(kind==='mythic-disarm'||kind==='mythic-lock'||kind==='mythic-ring')return null;
 if(kind==='redirect')return {label:amount>0?'Guard −'+n:'Guard · Block',tone:'guard',atActor:true};
 if(kind==='therian-windup')return {label:'Charging',tone:'attack'};
 if(kind==='therian-cryptward')return {label:'Cryptward',tone:'shield'};
 if(kind==='therian-dead-air')return {label:amount>0?'Dead Air · '+wholeStat(amount):'Dead Air',tone:'interrupt'};
 if(kind==='therian-last-to-fall')return {label:'Last to Fall',tone:'shield'};
 if(kind==='therian-still-here')return {label:'Still Here',tone:'heal'};
 if(kind==='therian-roar')return {label:'Roar',tone:'interrupt'};
 if(kind==='interrupt'||kind==='interrupted')return {label:'Interrupt',tone:'interrupt'};
 if(kind==='ritual-break')return {label:'Shield · Block',tone:'ritual'};
 if(kind==='shield')return amount>0?{label:'Armor +'+n,tone:'armor'}:null;
 if(['cover','weaken','flowers','banner','vow','mask','cloak','shield-spike','barbs','ritual-shield'].includes(kind))return null;
 if(action.redirected)return null;
 if(!amount&&action.absorbed)return {label:'Defend · Block',tone:'armor'};
 if(!amount)return null;
 return {label:(kind==='therian-burst'?'Burst':kind==='therian-charged'?'Charged strike':kind==='backstab'?'Backstab':kind==='reflect'?'Reflect':kind==='burn'?'Burn':kind==='crossbow'?'Crossbow':kind==='handgun'?'Bonus Shot':kind==='mythic-shield'?'Ricochet':kind==='mythic-arrow'?'Arrow':'Attack')+' −'+n,tone:kind==='reflect'?'barbs':kind==='burn'?'burn':'attack'};
}
