import {therianSignatureDetails} from './therian-signatures.mjs?v=0.1.202';
import {originalEternalDetails} from './original-eternals.mjs?v=0.1.201';
import {goddessNumber,signatureLevelFactor} from './ability-values.mjs?v=0.1.160';
import {NEW_SIGNATURES} from './high-signatures.mjs?v=0.1.181';
export {signatureLevelFactor};
export const signatureValue=(battle,owner,base)=>battle?.signatureScaling?base*signatureLevelFactor(owner?.lv):base;
const part=(base,unit='%',direction='up')=>({base,unit,direction});
const n=base=>part(base,'','count'),s=(base,direction)=>part(base,'s',direction);
const mythic={
 Vampire:['Blood Feast · Direct hits heal him for ',part(20),' of the HP or overhealth he takes and increase his attack by ',part(5),' for the rest of battle, up to +',part(50),'.'],
 Ring:['Her damaging hits have a ',part(25),' chance to create a rotating ring for ',s(5),'. Allies inside heal ',part(3),' of max HP per second and deal ',part(20),' more damage.'],
 Shatter:['Her damaging hits have a ',part(20),' chance to disable the enemy’s weapon for ',s(2),'.'],
 Undead:['The first time she falls in combat, she comes back with ',part(50),' of her max HP.'],
 Locksmith:['When she blocks damage, the attacker is locked in place for ',s(1.5),'.'],
 Rime:['Every ',s(5,'down'),', she throws a shield that can ricochet ',n(1),' time(s). Each hit deals ',part(75),' of her attack and stuns a different enemy for ',s(.75),'.'],
 Homeward:['At battle start, ',n(3),' arrows home in on an enemy, each dealing ',part(40),' of her attack. She fires a bonus arrow for ',part(60),' of her attack every ',s(4,'down'),' when an enemy is in range.'],
 Silk:['While Silk lives, other allies have a ',part(5),' chance to evade a hit. Silk has a ',part(10),' chance. Evaded hits deal no damage.']
};
const celestial={
 Splitter:['Opens a flashing tear at battle start for ',s(10),'. Inside, allies deal ',part(100),' more damage and receive ',part(100),' more healing from allies inside. Enemies deal ',part(50),' less damage and receive that much less healing.'],
 Tome:['At battle start, roots up to ',n(1),' enemies until Tome dies or an enemy falls. Rooted enemies can still act.'],
 Fade:['After attacking, becomes invisible for up to ',s(2.5),', moves ',part(35),' faster, and leaves a decoy that lasts ',s(5),'. Decoys can be targeted while she’s hidden. Up to ',n(3),' decoys.'],
 Hex:['When attacked, pushes her attacker toward the wall and dashes along that line, dealing ',part(250),' attack to enemies in her path. ',s(20,'down'),' cooldown.'],
 Divinity:['On a block, traces a ricocheting beam for ',s(5),'. At full strength, each pulse deals ',part(24),' of her attack to enemies and grants allies ',part(2.5),' of max HP as armor. ',s(20,'down'),' cooldown.'],
 Frontline:['When a Fate falls, plants a banner for ',s(10),'. Allies gain a shield worth ',part(50),' max HP; enemies move ',part(40),' slower.'],
 Moonlife:['While she lives, allied hits heal the attacker for ',part(50),' of damage dealt plus ',part(50),' of Moonlife’s healing. Excess healing adds up to ',part(50),' max HP as overhealth.'],
 Soulsword:['After attacking, creates a ',part(50),'-strength astral copy of her target for ',s(5),'. Up to ',n(3),' copies.'],
 Horizon:['Fires at up to ',n(3),' enemies at once and picks a target to stun for ',s(1.5),' on hit. While she lives, stunned enemies cannot receive healing.']
};
const infinite={
 Sunder:['Once per match, when the last ally falls, revives the original team at full health, multiplies combat stats by ',part(2,'×'),', and refreshes other once-per-match abilities.'],
 Reality:['Every ',s(20,'down'),', transforms a random enemy into a lower-rarity Fate for ',s(10),', with ',part(20),' lower stats.'],
 Parallel:['At battle start, mirrors enemies as permanent ',part(50),'-strength astral allies. When a mirror dies, its killer is rooted for ',s(10),'.'],
 Endline:['If the battle reaches ',s(80,'down'),', her side wins.'],
 Atmost:['Starts with a field around every ally. Enemies inside move ',part(50),' slower and fight with ',part(50),' lower stats. Fields shrink to nothing over ',s(40),'.'],
 Player:['Copies allied item powers and their levels for ',s(20),' at battle start. Each enemy death grants its equipped powers for ',s(5),'.'],
 Seer:['Roots enemies for ',s(10),' at battle start. The first enemy to attack after the lock ends is struck for ',part(5,'×'),' Seer’s attack.'],
 Ender:['While Ender is alive, enemies take ',part(2),' more damage per second of battle elapsed. At ',s(50,'down'),', executes the enemy with the most current health.'],
 Every:['When an ally falls, up to ',n(2),' random enemies switch sides for ',s(20),'.']
};
const format=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
export function abilityDescription(fate){
 const therian=therianSignatureDetails(fate);if(therian)return therian;
 const original=originalEternalDetails(fate);if(original)return original;
 const added=Object.hasOwn(NEW_SIGNATURES,fate?.name)?NEW_SIGNATURES[fate.name]:null;
 if(added){
  const parts=added.copy(added.values).map(p=>typeof p==='string'?{text:p,scales:false}:
   {text:format.format(goddessNumber({fullGoddessScaling:true},fate,p.base,p.direction))+p.unit,scales:true});
  return {tier:added.tier,title:added.title,parts};
 }
 const tier=Object.hasOwn(mythic,fate?.name)?'Mythic':Object.hasOwn(celestial,fate?.name)?'Celestial':Object.hasOwn(infinite,fate?.name)?'Infinite':null;
 if(!tier)return null;
 return {tier,parts:({Mythic:mythic,Celestial:celestial,Infinite:infinite})[tier][fate.name].map(p=>typeof p==='string'
   ?{text:p,scales:false}:{text:format.format(fate.name==='Vampire'?p.base*signatureLevelFactor(fate.lv):goddessNumber({fullGoddessScaling:true},fate,p.base,p.direction))+p.unit,scales:true})};
}
