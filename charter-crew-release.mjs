// Native Charter crew; do not pass these multipliers to God/Ranked combat.
export const CHARTER_RELEASE_CREW=Object.freeze([
 {key:'keelglass',name:'Blue',role:'Pilot',rarity:'Rare',weight:1,scale:2.45,stats:{navigation:8},description:'A mirror-visored courier who cuts through tight jump lanes. Travels 8% faster at level 1.'},
 {key:'vesperlace',name:'Spooler',role:'Medic',rarity:'Rare',weight:1,scale:2.45,effect:{kind:'heal',first:5500,every:5500,power:.16,count:1}},
 {key:'patchbay',name:'Wireright',role:'Engineer',rarity:'Rare',weight:1,scale:2.45,stats:{recon:7},description:'Raises extra scan chance by 7 percentage points at level 1. On your active starship, she lets you solve derelict carrier terminals for double rewards.'},
 {key:'blackwake',name:'Nightway',role:'Warfighter',rarity:'Rare',weight:1,scale:2.3,effect:{kind:'shot',first:3900,every:6200,power:.62,count:1}},
 {key:'ghostchord',name:'Scion',role:'Pilot',rarity:'Epic',weight:.425,scale:2.9,stats:{navigation:7,sideChance:10},description:'Follows phantom echoes into uncharted pockets. Travels 7% faster and raises side-objective chance by 10% at level 1.'},
 {key:'mercycoil',name:'Seatbelt',art:'mercycoil-bob.webp',role:'Medic',rarity:'Epic',weight:.425,scale:2.85,effect:{kind:'guard',first:0,every:9000,power:.13,count:2}},
 {key:'stitchdrive',name:'Fextra',role:'Engineer',rarity:'Epic',weight:.425,scale:2.85,stats:{sideSalvage:16,survey:6},description:'Stitches salvage into working instruments. Earns 16% more side-objective Units and 6% more voyage XP at level 1.'},
 {key:'railvow',name:'Vowrail',role:'Warfighter',rarity:'Epic',weight:.425,scale:2.55,effect:{kind:'shot',first:4000,every:7600,power:.46,count:2}},
 {key:'eventide-helm',name:'Evening',role:'Pilot',rarity:'Legendary',weight:.075,scale:3.4,stats:{navigation:13,survey:10},description:'Charts routes along the edge of collapsing suns. Travels 13% faster and earns 10% more voyage XP at level 1.'},
 {key:'lifeline-crown',name:'Sundust',art:'sundust.webp',role:'Medic',rarity:'Legendary',weight:.075,scale:3.25,effect:{kind:'heal',first:6000,every:7200,power:.20,count:2}},
 {key:'vaultsmith',name:'Worlder',role:'Engineer',rarity:'Legendary',weight:.075,scale:3.3,stats:{salvage:11,sideSalvage:20},description:'Rebuilds derelict vaults into cargo rigs. Earns 11% more expedition Units and 20% more side-objective Units at level 1.'},
 {key:'lastwatch',name:'Gone',role:'Warfighter',rarity:'Legendary',weight:.075,scale:2.85,effect:{kind:'shot',first:2700,every:5600,power:.82,count:1}}
]);
const byKey=new Map(CHARTER_RELEASE_CREW.map(c=>[c.key,c]));
export function charterCrewEffect(key,level=1){
 const effect=byKey.get(key)?.effect;if(!effect)return null;
 const progress=(Math.max(1,Math.min(99,Number(level)||1))-1)/98;
 return {...effect,first:Math.round(effect.first*(1-.08*progress)),every:Math.round(effect.every*(1-.08*progress)),power:effect.power*(1+.15*progress)};
}
const seconds=n=>(n/1000).toFixed(2).replace(/\.?0+$/,'')+'s';
const percent=n=>+(n*100).toFixed(1)+'%';
export function charterCrewCopy(key,level){
 const card=byKey.get(key),effect=charterCrewEffect(key,level);if(!effect)return card?.description;
 const {kind,first,every,count,power}=effect;
 const lead=first?'After '+seconds(first)+' and every '+seconds(every)+' after that':'At battle start and every '+seconds(every);
 const target=count===2?'up to two':'one';
 if(kind==='heal')return lead+', restores '+percent(power)+' max HP to '+target+' of the most wounded allies.';
 if(kind==='guard')return lead+', gives '+target+' of the most wounded allies '+percent(power)+' max HP as overhealth. Does not stack.';
 return lead+', fires on '+target+' of the closest enemies in range for '+percent(power)+' of her attack each.';
}
