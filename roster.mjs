export const THERIAN_TYPE='Therian';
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
 ['Whisper','whisper','Cleric',5],['Splitter','splitter-celestial','Priestess',6],['Everwake','everwake','Guardian',7],
 ['String','string','Assassin',5],['Ring','ring','Priestess',5],['Shatter','shatter','Warrior',5],['Undead','undead','Knight',5],['Locksmith','locksmith','Guardian',5],['Rime','rime','Paladin',5],['Homeward','homeward','Templar',5],['Silk','silk','Healer',5],
 ['Tome','tome-celestial','Cleric',6],['Fade','fade-celestial','Assassin',6],['Soulsword','soulsword-celestial','Warrior',6],['Hex','hex-celestial','Knight',6],['Divinity','divinity-celestial','Guardian',6],['Frontline','frontline-celestial','Paladin',6],['Horizon','horizon-celestial','Templar',6],['Moonlife','moonlife-celestial','Healer',6],
 ['Afterlight','afterlight','Cleric',7],['Last Silence','last-silence','Assassin',7],['Stillhour','stillhour','Priestess',7],['Final Dawn','final-dawn','Warrior',7],['Nevernight','nevernight','Knight',7],['Deathless','deathless','Paladin',7],['Endsong','endsong','Templar',7],['First Breath','first-breath','Healer',7],
 ['Darksilver','darksilver','Knight',3,THERIAN_TYPE],['Voidhunter','voidhunter','Warrior',3,THERIAN_TYPE],
 ['Bloodcarver','bloodcarver','Assassin',3,THERIAN_TYPE],['Darktitan','darktitan','Warrior',4,THERIAN_TYPE],
 ['Blackregent','blackregent','Assassin',4,THERIAN_TYPE],['Starbeast','starbeast','Knight',3,THERIAN_TYPE,4],
 ['Starghost','starghost','Assassin',4,THERIAN_TYPE],['Triumph','triumph','Warrior',4,THERIAN_TYPE],
 ['Vampire','vampire','Warrior',5,THERIAN_TYPE],
 ['Sunder','sunder-infinite','Healer',8],['Reality','reality-infinite','Priestess',8],
 ['Parallel','parallel-infinite','Assassin',8],['Endline','endline-infinite','Warrior',8],
 ['Atmost','atmost-infinite','Guardian',8],['Player','player-infinite','Cleric',8],
 ['Seer','seer-infinite','Templar',8],['Ender','ender-infinite','Knight',8],['Every','every-infinite','Paladin',8],
 // Append so cached roster indices and archived seeded matches stay compatible.
 ['Lifethread','lifethread','Healer',2],['Moonhook','moonhook','Knight',2],
 ['Revelation','revelation','Priestess',2],['Exalt','exalt','Templar',2],
 ['Aura','aura','Healer',4],
 ['Bell','bell','Cleric',4],
 ['Omen','omen','Priestess',4],
 ['Solarshield','solarshield','Paladin',4],
 ['Warguard','warguard','Templar',4],
 ['Sunqueen','sunqueen','Guardian',4],
 ['Royal','royal','Knight',4],
 ['Guilt','guilt','Warrior',4],
 ['Harrow','harrow','Assassin',4],
 ['Ambition','ambition-eternal','Warrior',7],
 ['Influence','influence-eternal','Knight',7],
 ['Relica','relica-eternal','Templar',7],
 ['Rebefore','rebefore-eternal','Priestess',7],
 ['Siphon','siphon-eternal','Paladin',7],
 ['Epiphany','epiphany-eternal','Assassin',7],
 ['Source','source-eternal','Healer',7],
 ['Space','space-eternal','Guardian',7],
 ['Ion','ion-eternal','Cleric',7],
 // Season 0 Therian additions; preserve every existing roster index.
 ['Griefhound','griefhound','Knight',0,THERIAN_TYPE],
 ['Shardmaw','shardmaw','Warrior',1,THERIAN_TYPE],
 ['Hollowcrown','hollowcrown','Assassin',2,THERIAN_TYPE],
 ['Reliquary','therian-reliquary','Guardian',6,THERIAN_TYPE],
 ['Nullwake','nullwake','Warrior',8,THERIAN_TYPE],
 ['Memnon','memnon','Guardian',7,THERIAN_TYPE],
]);
const seasonZeroTherians=new Set(['Griefhound','Shardmaw','Hollowcrown','Reliquary','Nullwake','Memnon']);
export const isSeasonZeroTherian=name=>seasonZeroTherians.has(name);
const originalEternals=new Set(['Ambition','Influence','Relica','Rebefore','Siphon','Epiphany','Source','Space','Ion']);
export const isOriginalEternal=name=>originalEternals.has(name);
const rareExpansionNames=new Set(['Lifethread','Moonhook','Revelation','Exalt']);
export const isRareExpansionFate=name=>rareExpansionNames.has(name);
const legendaryExpansionNames=new Set(['Aura', 'Bell', 'Omen', 'Solarshield', 'Warguard', 'Sunqueen', 'Royal', 'Guilt', 'Harrow']);
export const isLegendaryExpansionFate=name=>legendaryExpansionNames.has(name);
const formerly=Object.freeze({'Vesper': 'Whisper', 'Hushwire': 'String', 'Litany': 'Ring', 'Ruin': 'Shatter', 'Oathbreaker': 'Undead', 'Keystone': 'Locksmith', 'Gilded': 'Rime', 'Thornmass': 'Homeward', 'Mercyveil': 'Silk', 'Parallax': 'Splitter', 'Ephemeris': 'Tome', 'Aphelion': 'Fade', 'Perihelion': 'Soulsword', 'Umbra': 'Hex', 'Meridian': 'Divinity', 'Solstice': 'Frontline', 'Asterion': 'Horizon', 'Lagrange': 'Moonlife'});
export const canonicalFateName=name=>Object.hasOwn(formerly,name)?formerly[name]:name;
export const byFateName=new Map(ROSTER.map(([name,slug,klass,tier,type])=>[name,{name,slug,klass,tier,...(type?{type}:{})}]));
export const isTherian=card=>card?.type===THERIAN_TYPE||byFateName.get(canonicalFateName(card?.name))?.type===THERIAN_TYPE;
export const therianFirst=(a,b)=>Number(isTherian(b))-Number(isTherian(a));
export const byFateSlug=new Map([...byFateName.values()].map(f=>[f.slug,f]));
for(const f of byFateName.values())if(f.tier===6)byFateSlug.set(f.slug.replace(/-celestial$/,''),f);
for(const [old,name] of Object.entries(formerly))byFateSlug.set(old.toLowerCase(),byFateName.get(name));
export const rarityPools=Object.freeze(Array.from({length:9},(_,tier)=>Object.freeze(ROSTER.flatMap((entry,i)=>!isRareExpansionFate(entry[0])&&!isOriginalEternal(entry[0])&&entry[4]!==THERIAN_TYPE&&entry[3]===(tier===4?0:tier)?[i]:[]))));

// Archived battle and Reality pools above preserve their seeded behavior.
export const standardOrdinaryPools=Object.freeze(Array.from({length:9},(_,tier)=>Object.freeze(ROSTER.flatMap((entry,i)=>entry[4]!==THERIAN_TYPE&&entry[3]===tier&&(tier!==7||isOriginalEternal(entry[0]))?[i]:[]))));
export const battleRarityPool=(tier,rareExpanded=false,legendaryExpanded=false,eternalExpanded=false)=>
 (tier===7?eternalExpanded:tier===4?legendaryExpanded:rareExpanded)&&standardOrdinaryPools[tier]?.length?standardOrdinaryPools[tier]:rarityPools[tier];
export const standardPackPools=Object.freeze(standardOrdinaryPools.map((pool,tier)=>Object.freeze([
 ...pool,...ROSTER.flatMap((entry,i)=>entry[4]===THERIAN_TYPE&&entry[3]===tier?[i]:[])
])));
export const STANDARD_THERIAN_CHANCE=0.10;
export function standardPackFateAt(tier,random){
 const strict=standardOrdinaryPools[tier],all=standardPackPools[tier];
 // Unfilled ordinary tiers fall back to a genuine Common. Keep the existing
 // Therian ticket slice in its native tier, rather than inflating its rate.
 const ordinary=strict.length?strict:standardOrdinaryPools[0];
 const split=1-STANDARD_THERIAN_CHANCE,count=all.length-strict.length;
 if(!count||random<split){
  const pick=count?random/split:random;
  return ordinary[Math.min(ordinary.length-1,Math.floor(pick*ordinary.length))];
 }
 return all[strict.length+Math.min(count-1,Math.floor((random-split)*count/STANDARD_THERIAN_CHANCE))];
}

// Original rarity colors are reserved for Fate borders.
export const RARITY_BORDER=Object.freeze(["#bcbcc5","#78d5a3","#76aaff","#c398ff","#f5d18a","#fb6889","#6df1f4","#faf7ff","#d5eaff"]);

// Preserve persisted rarity IDs while displaying Infinite below Eternal.
export const GOD_RARITY_ORDER=Object.freeze([0,1,2,3,4,5,6,8,7]);
export const godRarityRank=r=>r===7?8:r===8?7:r??0;
export const previousGodRarity=r=>GOD_RARITY_ORDER[Math.max(0,godRarityRank(r)-1)]??0;
