// Native ship parts preserve the old common pool and the overall part-card odds.
export const CHARTER_PART_RARITY_ODDS=Object.freeze({
 Common:75, Uncommon:17, Rare:6, Epic:1.7, Legendary:.3
});
const definitions=[
 ['needle-drive','Needle Drive','Uncommon',{navigation:26},null,'A twin-needle drive dedicated entirely to trimming jump time.'],
 ['ghost-aerial','Ghost Aerial','Uncommon',{sideChance:16},null,'Hears faint distress signals that ordinary scanners miss.'],
 ['lockbox-spine','Lockbox Spine','Uncommon',{sideSalvage:20},[4,7],'An armored freight rack with more cargo space and a smaller side-objective payout bonus than a Cargo Deck.'],
 ['mirage-fins','Mirage Fins','Rare',{navigation:25,recon:5},null,'Mirrored guide vanes shorten jumps and make hidden route signals easier to pick up.'],
 ['siren-array','Siren Array','Rare',{sideChance:18,survey:10},null,'Decodes side-objective signals and extracts extra voyage XP from their telemetry.'],
 ['drift-crucible','Drift Crucible','Rare',{salvage:14,sideSalvage:25},null,'Refines debris into Units on either route, with an extra bonus for side objectives.'],
 ['eventide-engine','Eventide Engine','Epic',{navigation:34,sideChance:10},null,'A nested-ring drive that speeds up jumps and listens for side signals along the way.'],
 ['black-orrery','Black Orrery','Epic',{recon:12,survey:18},null,'Plots hidden objectives by their gravitational signatures and boosts expedition XP.'],
 ['miser-vault','Miser Vault','Legendary',{sideSalvage:46},[6,10],'A gold-latched vault with the largest native cargo expansion and a bonus to Units from side objectives.'],
 ['vesper-gyroscope','Vesper Gyroscope','Epic',{navigation:12,salvage:24},null,'A counterweighted gyroscope that steadies cargo for better Units on expeditions and quicker jumps.'],
 ['parallax-engine','Parallax Engine','Legendary',{navigation:40,survey:18},null,'A twin-plane drive that specializes in fast travel and voyage XP.'],
 ['oracle-spindle','Oracle Spindle','Legendary',{sideChance:28,recon:15},null,'A black-chrome spindle built to pick out hidden side routes in noisy space.'],
];
export const NEW_CHARTER_PARTS=Object.freeze(definitions.map(([key,name,rarity,stats,cargo,description])=>Object.freeze({
 key,name,rarity,stats:Object.freeze(stats),description,kind:'part',role:'Ship Part',icon:'✣',art:key+'.webp',
 ...(cargo?{cargo:Object.freeze(cargo)}:{})
})));
export function nativePartCargo(item,progress){
 return item.cargo?{cargoSlots:item.cargo[0]+Math.floor(progress*(item.cargo[1]-item.cargo[0])/98)}:undefined;
}
export function charterPartOdds(commons){
 const tiers=Object.entries(CHARTER_PART_RARITY_ODDS);
 return Object.freeze(tiers.flatMap(([rarity,percent])=>{
  const keys=rarity==='Common'?commons:NEW_CHARTER_PARTS.filter(c=>c.rarity===rarity).map(c=>c.key);
  return keys.map(key=>Object.freeze({key,chance:percent/keys.length}));
 }));
}
