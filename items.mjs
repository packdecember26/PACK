export const ITEMS=Object.freeze([
 ['magic-twin-chalice','Magic Twin Chalice','Healer','♜','Starts battle as two copies, each at half health.'],
 ['yellow-funeral-flowers','Yellow Funeral Flowers','Cleric','✿','When an enemy falls, it leaves a healing circle for the rest of the battle. Wounded allies move to it.'],
 ['barbed-silver-jewelry','Barbed Silver Jewelry','Priestess','✧','The next hit on an ally she heals reflects half its damage.'],
 ['kept-promise-ring','Kept Promise Ring','Paladin','◈','Each fallen ally adds 100% of her base health, attack, and healing.'],
 ['templar-crossbow','Templar Crossbow','Templar','⌁','Her normal attack reaches 45 range.'],
 ['ritual-shield-scroll','Ritual Shield Scroll','Guardian','▤','Whenever anyone falls, living allies gain three orbiting shields. Each blocks one hit.'],
 ['white-war-banner','White War Banner','Knight','⚑','When an enemy falls, a banner boosts allies’ movement, action speed, and damage for their next three actions.'],
 ['bloodied-iron-mask','Bloodied Iron Mask','Warrior','◐','When she defeats an enemy, she deals 35% more damage for her next five actions.'],
 ['tattered-black-cloak','Tattered Black Cloak','Assassin','◭','When attacked, she cannot be targeted for her next three actions.']
].map(([id,name,klass,icon,description])=>Object.freeze({id,name,klass,icon,description})));
export const itemById=new Map(ITEMS.map(item=>[item.id,item]));
export const itemByClass=new Map(ITEMS.map(item=>[item.klass,item]));
