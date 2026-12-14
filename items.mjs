export const ITEMS=Object.freeze([
 ['magic-twin-chalice','Magic Twin Chalice','♜','Healer only. Starts battle as two copies, each at half health.'],
 ['yellow-funeral-flowers','Yellow Funeral Flowers','✿','When an enemy falls, it leaves a healing circle for the rest of the battle. Wounded allies move to it.'],
 ['barbed-silver-jewelry','Barbed Silver Jewelry','✧','Heals mark allies to reflect half the damage from their next hit. A damaging attack that heals no one marks the lowest-health nearby ally instead.'],
 ['kept-promise-ring','Kept Promise Ring','◈','Each fallen ally adds 100% of her base health, attack, and healing.'],
 ['templar-crossbow','Templar Crossbow','⌁','Normal attacks reach at least 45 range.'],
 ['ritual-shield-scroll','Ritual Shield Scroll','▤','Whenever anyone falls, living allies gain three orbiting shields. Each blocks one hit.'],
 ['white-war-banner','White War Banner','⚑','When an enemy falls, a banner boosts allies’ movement, action speed, and damage for their next three actions.'],
 ['bloodied-iron-mask','Bloodied Iron Mask','◐','When she defeats an enemy, she deals 35% more damage for her next five actions.'],
 ['tattered-black-cloak','Tattered Black Cloak','◭','When attacked, she cannot be targeted for her next three actions.']
].map(([id,name,icon,description])=>Object.freeze({id,name,icon,description})));
export const itemById=new Map(ITEMS.map(item=>[item.id,item]));

export const CHALICE='magic-twin-chalice';
export const canEquipItem=(slug,klass)=>slug!==CHALICE||klass==='Healer';
const progress=level=>(Math.min(99,Math.max(1,Number(level)||1))-1)/98;
export function scaledItem(level){
 const t=progress(level);
 return {twin:.50+.25*t,flowerRadius:28+7*t,flowerRecover:.05+.05*t,reflectFraction:.5+.25*t,
  vowBoost:1+.5*t,crossbowRange:45+13*t,shieldCount:3+Math.floor(2*t),
  bannerActions:3+Math.floor(2*t),bannerDamage:.25+.20*t,bannerSpeed:1.25+.20*t,
  maskActions:5+Math.floor(3*t),maskDamage:.35+.25*t,cloakActions:3+Math.floor(2*t)};
}
export function itemDescription(copy){
 const e=scaledItem(copy.lv),pct=n=>Math.round(n*100)+'%';
 switch(copy.slug){
  case CHALICE:return 'Healer only. Splits into two at battle start. Each starts at '+Number((e.twin*100).toFixed(2))+'% health.';
  case 'yellow-funeral-flowers':return 'Fallen enemies leave a permanent healing circle. It has '+Math.round(e.flowerRadius)+' range and restores '+pct(e.flowerRecover)+' health per pulse.';
  case 'barbed-silver-jewelry':return 'A heal marks its target to reflect '+pct(e.reflectFraction)+' of the next hit. If an attack heals no one, it marks the lowest-health nearby ally instead.';
  case 'kept-promise-ring':return 'Each fallen ally adds '+pct(e.vowBoost)+' of her base health, attack, and healing.';
  case 'templar-crossbow':return 'Normal attacks reach at least '+Math.round(e.crossbowRange)+' range.';
  case 'ritual-shield-scroll':return 'When anyone falls, living allies gain '+e.shieldCount+' shields. Each blocks one hit.';
  case 'white-war-banner':return 'When an enemy falls, allies gain '+pct(e.bannerDamage)+' damage and '+pct(e.bannerSpeed-1)+' speed for their next '+e.bannerActions+' actions.';
  case 'bloodied-iron-mask':return 'After defeating an enemy, she deals '+pct(e.maskDamage)+' more damage for her next '+e.maskActions+' actions.';
  case 'tattered-black-cloak':return 'When attacked, she cannot be targeted for her next '+e.cloakActions+' actions.';
  default:return itemById.get(copy.slug)?.description??'';
 }
}
