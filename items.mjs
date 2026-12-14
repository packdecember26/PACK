export const ITEMS=Object.freeze([
 ['magic-twin-chalice','Magic Twin Chalice','♜','Starts battle as two copies, each at half health.'],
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
