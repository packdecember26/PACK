import {ASTRAL_GOD_ITEMS} from './astral-god-items.mjs?v=0.1.188';
import {MYTHIC_GOD_ITEMS} from './mythic-god-items.mjs?v=0.1.187';
import {LEGENDARY_GOD_ITEMS} from './legendary-god-items.mjs?v=0.1.186';
import {EPIC_GOD_ITEMS} from './epic-god-items.mjs?v=0.1.185';
// Item activations are separate from ordinary combat numbers and damage rules.
const uses={
 ...Object.fromEntries([...EPIC_GOD_ITEMS,...LEGENDARY_GOD_ITEMS,...MYTHIC_GOD_ITEMS,...ASTRAL_GOD_ITEMS].map(({id})=>[id,[id,'Relic triggered']])),
 'hush-nail':['hush-nail','Blocked new shields'],
 'votive-salt':['votive-salt','Reduced projectile damage'],
 'saints-thread':['saints-thread','Freed and healed a rooted ally'],
 'black-glass-sight':['black-glass-eyes','Targeted an invisible enemy'],
 'shadow-powder':['shadow-powder','Teleported and backstabbed'],
 'earthnectar-heal':['earthnectar','Restored health and boosted stats'],
 'hourglass-spider':['widowed-hourglass','Summoned spiders'],
 faithpiece:['faithpiece','Absorbed and returned a projectile'],
 'sacrilege-whip':['sacrilege-whip','Struck and blocked healing'],
 'necromancy-revive':['necromancy-skull','Revived an ally'],
 'coffin-seal':['coffin-latch','Sealed against resurrection'],
 'sun-wax-blind':['sun-wax','Blinded an attacker'],
 'muleta-evade':['decorated-muleta','Evaded an interrupt'],
 'grave-candle-spawn':['grave-candles','Lit a grave candle'],
 'grave-candle-heal':['grave-candles','Restored health'],
 'grave-candle-root':['grave-candles','Trapped an enemy'],
 'arrowhead-pierce':['godsteel-arrowhead','Pierced a target'],
 'knell-echo':['tongueless-knell','Damaged an illusion’s caster'],
 'ashen-burn':['ashen-blindfold','Burned the marked target'],
 twin:['magic-twin-chalice','Created a twin'],
 'supply-backpack':['supply-backpack','Granted starting bonus health','crew'],
 vow:['kept-promise-ring','Stats increased'],
 flowers:['yellow-funeral-flowers','Created a healing circle'],
 banner:['white-war-banner','Boosted allies'],
 mask:['bloodied-iron-mask','Gained bonus damage'],
 cloak:['tattered-black-cloak','Turned invisible'],
 'ritual-shield':['ritual-shield-scroll','Shielded the team'],
 barbs:['barbed-silver-jewelry','Prepared damage reflection'],
 reflect:['barbed-silver-jewelry','Reflected a hit'],
 'crossbow-launch':['templar-crossbow','Fired a ranged attack'],
 'shield-spike':['shield-spike','Deployed a protection field','crew'],
 'medkit-heal':['medkit','Restored health','crew'],
 'handgun-launch':['relic-handgun','Fired a bonus shot','crew'],
 'softseal-harness':['softseal-harness','Cushioned the wearer','crew'],
 'rescue-flare':['rescue-flare','Treated a wounded crewmate','crew'],
 'widowglass-lattice':['widowglass-lattice','Shielded crewmates','crew'],
 'last-light-casket':['last-light-casket','Treated survivors','crew']
};
const titles={
 ...Object.fromEntries([...EPIC_GOD_ITEMS,...LEGENDARY_GOD_ITEMS,...MYTHIC_GOD_ITEMS,...ASTRAL_GOD_ITEMS].map(({id,name})=>[id,name])),
 'hush-nail':'Hush Nail','votive-salt':'Votive Salt','saints-thread':'Saint’s Thread',
 'black-glass-eyes':'Black Glass Eyes','shadow-powder':'Shadow Powder',earthnectar:'Earthnectar',
 'widowed-hourglass':'Widowed Hourglass',faithpiece:'Faithpiece','sacrilege-whip':'Sacrilege Whip',
 'coffin-latch':'Coffin Latch','necromancy-skull':'Necromancy Skull','subclassing-textbook':'Subclassing Textbook',

 'sun-wax':'Sun Wax','decorated-muleta':'Decorated Muleta','grave-candles':'Grave Candles',
 'godsteel-arrowhead':'Godsteel Arrowhead','tongueless-knell':'Tongueless Knell','ashen-blindfold':'Ashen Blindfold',
 'magic-twin-chalice':'Magic Twin Chalice','supply-backpack':'Supply Backpack','kept-promise-ring':'Kept Promise Ring',
 'yellow-funeral-flowers':'Yellow Funeral Flowers','white-war-banner':'White War Banner','bloodied-iron-mask':'Bloodied Iron Mask',
 'tattered-black-cloak':'Tattered Black Cloak','ritual-shield-scroll':'Ritual Shield Scroll','barbed-silver-jewelry':'Barbed Silver Jewelry',
 'softseal-harness':'Softseal Harness','rescue-flare':'Rescue Flare','widowglass-lattice':'Widowglass Lattice','last-light-casket':'Last-Light Casket',
 'templar-crossbow':'Templar Crossbow','shield-spike':'Shield Spike',medkit:'Medkit','relic-handgun':'Relic Handgun'
};
export function captureItemUses(b,events){
 const units=new Map([...b.a,...b.e].map(f=>[f.id,f]));
 for(const event of events){
  const use=Object.hasOwn(uses,event.kind)?uses[event.kind]:null;
  const actor=units.get(event.itemOwner??event.from);
  if(!use||!actor)continue;
  const [slug,effect,crew]=use,key=actor.id+':'+event.kind;
  const list=b.itemNotices??=[];
  // One notice for a team-wide application; retain a short readable history.
  if(list.some(n=>n.key===key&&event.at-n.at<650))continue;
  list.unshift({id:(b.itemNoticeSequence??0)+1,key,at:event.at,actor:actor.id,actorName:actor.name,title:titles[slug],effect,art:(crew?'charter-fates/':'items/')+slug+'.webp'});
  b.itemNoticeSequence=list[0].id;
  if(list.length>3)list.pop();
 }
}
