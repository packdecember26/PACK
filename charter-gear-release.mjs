// Native crew equipment sold in the Charter Merchant, never in pack pools.
const entries=[
 ['sliprail-spurs','Sliprail Spurs','Uncommon',{navigation:9,recon:3},null,'Magnetic heel rails improve jump travel and signal scans.'],
 ['softseal-harness','Softseal Harness','Uncommon',null,{power:18},'Emergency air pads cushion the wearer.'],
 ['wakeglass-sextant','Wakeglass Sextant','Rare',{sideChance:11,survey:7},null,'Finds side routes and converts their telemetry into useful voyage data.'],
 ['rescue-flare','Rescue Flare','Rare',null,{power:26,threshold:35},'A compact distress beacon activates only when another crewmate needs it.'],
 ['parallax-spool','Parallax Spool','Epic',{sideSalvage:22,recon:6},null,'A telescoping salvage reel retrieves extra cargo from side objectives.'],
 ['widowglass-lattice','Widowglass Lattice','Epic',null,{power:20,delay:6},'A folding shield lattice protects the two most exposed allies.'],
 ['silver-wake-ledger','Silver Wake Ledger','Legendary',{salvage:13,survey:15},null,'An old flight recorder grades salvage and extracts extra voyage XP.'],
 ['last-light-casket','Last-Light Casket','Legendary',null,{power:24},'An emergency triage case releases its payload when a crewmate falls.']
];
export const NEW_CHARTER_GEAR=Object.freeze(entries.map(([key,name,rarity,stats,gear,description])=>Object.freeze({
 key,name,rarity,stats:stats&&Object.freeze(stats),gear:gear&&Object.freeze(gear),description,kind:'gear',role:'Crew Gear',icon:'✦',art:key+'.webp',releaseGear:true
})));
export const GEAR_RARITY_PERCENT=Object.freeze({Common:58,Uncommon:23,Rare:12,Epic:5,Legendary:2});
const round=n=>+n.toFixed(2);
export function nativeGearValues(gear,progress,ascension=0){
 if(!gear)return undefined;
 const buffs=(1+.22*progress)*(1+.1*ascension);
 return {releaseGearPower:round(Math.min(46,gear.power*buffs)),
  ...(gear.threshold?{releaseGearThreshold:round(Math.min(50,gear.threshold+8*progress+2*ascension))}:{}),
  ...(gear.delay?{releaseGearDelay:round(Math.max(3,gear.delay-1.5*progress-.25*ascension))}:{})};
}
export function nativeGearCopy(item,stats,perks){
 const {releaseGearPower:power,releaseGearThreshold:threshold,releaseGearDelay:delay}=perks??{};
 const stat=(key,what)=>'+'+stats[key]+'% '+what;
 switch(item.key){
  case 'sliprail-spurs':return stat('navigation','jump speed')+' and '+stat('recon','extra scan chance')+'.';
  case 'softseal-harness':return 'Starts combat with '+power+'% max HP as overhealth for the wearer. Does not stack.';
  case 'wakeglass-sextant':return stat('sideChance','side-objective discovery chance')+' and '+stat('survey','voyage XP')+'.';
  case 'rescue-flare':return 'Once per battle, when another crew member drops to '+threshold+'% HP or lower, heals her for '+power+'% of her max HP.';
  case 'parallax-spool':return stat('sideSalvage','side-objective Units')+' and '+stat('recon','extra scan chance')+'.';
  case 'widowglass-lattice':return 'After '+delay+'s, grants up to two wounded allies '+power+'% max HP as overhealth. Does not stack.';
  case 'silver-wake-ledger':return stat('salvage','expedition Units')+' and '+stat('survey','voyage XP')+'.';
  case 'last-light-casket':return 'When the first crewmate falls, heals up to two wounded survivors for '+power+'% of their max HP. Does not revive.';
  default:return item.description;
 }
}
