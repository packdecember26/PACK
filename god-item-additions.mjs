import {ASTRAL_GOD_ITEMS} from './astral-god-items.mjs?v=0.1.188';
import {MYTHIC_GOD_ITEMS} from './mythic-god-items.mjs?v=0.1.187';
import {LEGENDARY_GOD_ITEMS} from './legendary-god-items.mjs?v=0.1.186';
import {EPIC_GOD_ITEMS} from './epic-god-items.mjs?v=0.1.185';
// The innate rarity and player-facing level-one rules for Charter loot.
const define=(r,records)=>records.map(([id,name,icon,description])=>Object.freeze({id,name,icon,description,r}));
export const SUBCLASS_BOOK='subclassing-textbook';
export const graveCandleCount=lv=>1+Math.floor((Math.max(1,Math.min(99,Math.floor(Number(lv)||1)))-1)/25);
export const subclassAllowance=lv=>Number(lv)>=99?3:1;
export const NEW_GOD_ITEMS=Object.freeze([
 ...define(1,[
  ['sun-wax','Sun Wax','☀','After healing an ally, the next enemy to attack them is blinded for 3 seconds. Blinded enemies are 50% less accurate and keep aiming in their last direction.'],
  ['decorated-muleta','Decorated Muleta','◈','Once every 10 seconds, evade an interrupt instead and gain 20% evasion and attack speed for 3 seconds.'],
  ['grave-candles','Grave Candles','♨','When anyone falls, spawn a grave candle. The first ally to approach recovers 50% max HP, or the first enemy is rooted for 2 seconds. Each candle is consumed on use. Higher levels spawn more candles.'],
  ['godsteel-arrowhead','Godsteel Arrowhead','➶','Ranged attacks pierce through up to two enemies, gaining 50% damage after each enemy pierced.'],
  ['tongueless-knell','Tongueless Knell','♧','Attacking an illusion, including an afterimage, also deals 40% of the attack’s damage to its caster.'],
  ['ashen-blindfold','Ashen Blindfold','◭','Focus on one enemy until they fall. Four wearer actions after the first hit on that target, burn them for 10% of the wearer’s attack.']
 ]),
 ...define(2,[
  ['black-glass-eyes','Black Glass Eyes','◉','Once every 5 seconds, target an invisible enemy for one action. Other allies still cannot see that enemy.'],
  ['shadow-powder','Shadow Powder','✦','Every 30 seconds, teleport behind an enemy and backstab them for 100% more damage.'],
  ['earthnectar','Earthnectar','✚','When rooted, empower the next ally you heal: restore 75% of their max HP and give them 20% bonus to all stats.'],
  ['widowed-hourglass','Widowed Hourglass','⌛','At 30 seconds, summon three spiders that attack enemies with half the wearer’s stats.'],
  ['faithpiece','Faithpiece','◈','Once per battle while at full health, absorb an incoming projectile and fire it back at the attacker for double damage.'],
  [SUBCLASS_BOOK,'Subclassing Textbook','▤','Equip one class-restricted item from another class, or up to three at level 99. Each item uses its own slot and still obeys rarity requirements.'],
  ['sacrilege-whip','Sacrilege Whip','↝','Every 5 seconds, strike a nearby enemy and block their healing for 1 second.'],
  ['coffin-latch','Coffin Latch','⚿','The first enemy the wearer defeats cannot be brought back by necromancy.'],
  ['necromancy-skull','Necromancy Skull','☠','Revive the first ally who falls after 3 seconds with 75% of their original stats and 40% less movement speed.']
 ]),
 ...define(1,[
  ['hush-nail','Hush Nail','✦','After breaking an enemy shield, prevent new shields for 3s. 10s cooldown.'],
  ['votive-salt','Votive Salt','◇','The first unblocked projectile deals 40% less damage. Rearms after 12s.'],
  ['saints-thread','Saint’s Thread','✧','Remove a nearby ally’s timed root and restore 10% of their max HP. 12s cooldown.'],
 ])
]);
const baseRarities=new Map([...NEW_GOD_ITEMS,...EPIC_GOD_ITEMS,...LEGENDARY_GOD_ITEMS,...MYTHIC_GOD_ITEMS,...ASTRAL_GOD_ITEMS].map(item=>[item.id,item.r]));
export const innateGodItemRarity=id=>baseRarities.get(id)??0;
