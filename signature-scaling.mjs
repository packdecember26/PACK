import {INFINITE_TEXT} from './infinite-signatures.mjs?v=0.1.134';
// Signature coefficients gain up to 5% of their original value by level 99.
export const signatureLevelFactor=level=>1+(Math.max(1,Math.min(99,Math.floor(Number(level)||1)))-1)/1960;
export const signatureValue=(battle,owner,base)=>battle?.signatureScaling?base*signatureLevelFactor(owner?.lv):base;
const part=(base,unit='%')=>({base,unit});
const s=(base)=>part(base,'s');
const mythic={
 Vampire:['Blood Feast · Direct hits heal him for ',part(20),' of the HP or overhealth he takes and increase his attack by ',part(5),' for the rest of battle, up to +50%.'],
 Ring:['Her damaging hits have a 25% chance to create a rotating ring for 5 seconds. Allies inside heal ',part(3),' of max HP per second and deal ',part(20),' more damage.'],
 Shatter:['Her damaging hits have a 20% chance to disable the enemy’s weapon for ',s(2),'.'],
 Undead:['The first time she falls in combat, she comes back with ',part(50),' of her max HP.'],
 Locksmith:['When she blocks damage, the attacker is locked in place for ',s(1.5),'.'],
 Rime:['Every 5 seconds she can throw a shield that ricochets once. Each hit deals ',part(75),' of her attack and stuns a different enemy for 0.75 seconds.'],
 Homeward:['At the start of combat, she fires 3 arrows in different directions that home in on one enemy, each dealing ',part(40),' of her attack. She fires a bonus arrow for ',part(60),' of her attack every 4 seconds when an enemy is in range.'],
 Silk:['While Silk is alive, other allies have a ',part(5),' chance to evade a hit. Silk has a ',part(10),' chance. Evaded hits deal no damage.']
};
const celestial={
 Splitter:['Opens a flashing tear at the center for 10s at the start of battle. Inside, allies deal ',part(100),' more damage and heal for ',part(100),' more. Enemies deal half damage and receive half healing.'],
 Tome:['At match start, roots one enemy until Tome dies or an enemy falls. The rooted enemy can still act.'],
 Fade:['After attacking, turns invisible for up to 2.5s, moves ',part(35),' faster, and leaves a targetable afterimage for 5s. Up to 3 afterimages.'],
 Hex:['When attacked, pushes her attacker toward the wall behind them and dashes along that line, dealing ',part(250),' attack to enemies in her path. 20s cooldown.'],
 Divinity:['On a successful block, traces a ricocheting beam through enemies and off the arena walls. At full strength, each pulse deals ',part(24),' of her attack to enemies and grants allies ',part(2.5),' of their max HP as armor. Both effects fade over 5s. 20s cooldown.'],
 Frontline:['When any Fate falls, plants a banner for 10s. Allies gain a shield worth ',part(50),' max HP; enemies move 40% slower anywhere in the arena.'],
 Moonlife:['While she lives, allied attacks heal the attacker for ',part(50),' of damage dealt plus ',part(50),' of Moonlife’s healing. Excess healing adds up to 50% max HP as overhealth.'],
 Soulsword:['After an attack, summons a ',part(50),'-strength astral copy of the target for 5s. Up to 3 copies per Soulsword, even of the same Fate.'],
 Horizon:['Fires small projectiles at up to 3 enemies at once and picks one to stun for ',s(1.5),' on hit. While she lives, stunned enemies cannot receive healing.']
};
const format=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
export function abilityDescription(fate){
 if(Object.hasOwn(INFINITE_TEXT,fate?.name))return {tier:'Infinite',parts:[{text:INFINITE_TEXT[fate.name],scales:false}]};
 const tier=Object.hasOwn(mythic,fate?.name)?'Mythic':Object.hasOwn(celestial,fate?.name)?'Celestial':null;
 if(!tier)return null;
 return {tier,parts:(tier==='Mythic'?mythic:celestial)[fate.name].map(p=>typeof p==='string'
  ?{text:p,scales:false}:{text:format.format(p.base*signatureLevelFactor(fate.lv))+p.unit,scales:true})};
}
