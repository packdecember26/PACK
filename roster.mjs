// Name, portrait filename stem, original class, and drop tier.
export const ROSTER=Object.freeze([
 ['Sister','sister','Cleric',0],['Mercenary','mercenary','Assassin',0],['Crimson','crimson','Priestess',0],
 ['Greyblade','greyblade','Warrior',0],['Eclipse','eclipse','Knight',0],['Chapel','chapel','Guardian',0],
 ['Faith','faith','Paladin',0],['Rosary','rosary','Templar',0],['Ivory','ivory','Healer',0],
 ['Silence','silence','Assassin',1],['Nocturne','nocturne','Knight',1],['Staroath','staroath','Paladin',1],
 ['Prayer','prayer','Cleric',1],['Lightspider','lightspider','Healer',1],['Prophetess','prophetess','Priestess',1],
 ['Higher','higher','Templar',1],['Norsword','norsword','Warrior',1],['Protection','protection','Guardian',1],
 ['Dagger','dagger','Assassin',2],['Testament','testament','Paladin',2],['Song','song','Cleric',2],
 ['Deuces','deuces','Warrior',2],['Sanctuary','sanctuary','Guardian',2],
 ['Sender','sender','Assassin',3],['Castle','castle','Knight',3],['Angel','angel','Paladin',3],
 ['Timer','timer','Priestess',3],['Heartfelt','heartfelt','Healer',3],['Fortress','fortress','Guardian',3],
 ['Organ','organ','Cleric',3],['Holyreaper','holyreaper','Templar',3],['Dancer','dancer','Warrior',3],
 ['Vesper','vesper','Cleric',5],['Parallax','parallax','Priestess',6],['Everwake','everwake','Guardian',7]
]);
export const byFateName=new Map(ROSTER.map(([name,slug,klass,tier])=>[name,{name,slug,klass,tier}]));
export const byFateSlug=new Map([...byFateName.values()].map(f=>[f.slug,f]));
export const rarityPools=Object.freeze(Array.from({length:8},(_,tier)=>Object.freeze(ROSTER.flatMap((entry,i)=>entry[3]===(tier===4?0:tier)?[i]:[]))));

// Original rarity colors are reserved for Fate borders.
export const RARITY_BORDER=Object.freeze(["#bcbcc5","#78d5a3","#76aaff","#c398ff","#f5d18a","#fb6889","#6df1f4","#faf7ff"]);
