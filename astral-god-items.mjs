const p=v=>+(v*100).toFixed(1)+'%';
const s=v=>+(v/1000).toFixed(2)+'s';
const C=[
 ['northstar-compass','Northstar Compass','✦',{cooldown:8900,power:.18},v=>'Every '+s(v.cooldown)+', heals her and the most wounded other ally for '+p(v.power)+' of their own max HP.'],
 ['moon-of-glass','Moon of Glass','☾',{cooldown:11500,power:.38,range:35},v=>'Frees the most wounded ally within '+v.range+' range from a standard root or stagger and cuts their remaining action wait by '+p(v.power)+'. '+s(v.cooldown)+' cooldown.'],
 ['eclipse-tripod','Eclipse Tripod','◈',{cooldown:9900,power:.24,range:40,cap:.34},v=>'Every '+s(v.cooldown)+', steals '+p(v.power)+' of the current armor of the most armored visible enemy within '+v.range+' range. Cannot raise her armor above '+p(v.cap)+' of her max HP.'],
 ['chalice-of-orbit','Chalice of Orbit','♜',{cooldown:9000,power:.46,cap:.23},v=>'Healing an ally adds armor to the most wounded other ally equal to '+p(v.power)+' of the HP restored, capped at '+p(v.cap)+' of their max HP. '+s(v.cooldown)+' cooldown.'],
 ['sky-sextant','Sky Sextant','△',{cooldown:11800,duration:1150,range:43},v=>'Every '+s(v.cooldown)+', disarms the visible enemy with the highest attack within '+v.range+' range for '+s(v.duration)+'. Cannot immediately reapply.'],
 ['twin-lunar-spindle','Twin Lunar Spindle','✧',{power:.30,alt:.23},v=>'At battle start, gives the ally with the lowest max HP '+p(v.power)+' max HP as armor, and the ally with the highest max HP '+p(v.alt)+' max HP as overhealth. Does not stack.'],
 ['starwake-lantern','Starwake Lantern','✺',{power:.29},v=>'When the first ally falls, heals the surviving allies for '+p(v.power)+' of each ally’s missing HP. Once per squad.'],
 ['deadstar-balance','Deadstar Balance','◉',{delay:3500,threshold:.36,power:1.05,range:54},v=>'After '+s(v.delay)+', strikes the most wounded visible enemy at '+p(v.threshold)+' HP or lower within '+v.range+' range for '+p(v.power)+' of her attack. Once per battle.'],
 ['pearl-crescent','Pearl Crescent','♛',{threshold:.55,cooldown:10800,power:.38},v=>'When another ally heals her while she is at '+p(v.threshold)+' HP or lower, cuts both Fates’ remaining action waits by '+p(v.power)+'. '+s(v.cooldown)+' cooldown.']
];
const E=[
 ['last-hourglass','Last Hourglass','⌛',{threshold:.21,power:.49,alt:.65},v=>'Once per battle, at '+p(v.threshold)+' HP or lower, heals her for '+p(v.power)+' of max HP and cuts her remaining action wait by '+p(v.alt)+'. Cannot revive.'],
 ['ivory-eclipse','Ivory Eclipse','◉',{power:.31,range:58},v=>'When she falls, frees the surviving allies within '+v.range+' range from standard roots and staggers and raises their overhealth to '+p(v.power)+' of max HP if lower. Once per squad.'],
 ['fracture-stone','Fracture Stone','◇',{cooldown:8100,power:.30,cap:.30},v=>'Every '+s(v.cooldown)+', transfers '+p(v.power)+' of her current armor to the most wounded other ally, capped at '+p(v.cap)+' of their max HP.'],
 ['ungiven-universe','Ungiven Universe','✧',{cooldown:11200,power:.43},v=>'When another ally heals her, heals the rest of the squad for '+p(v.power)+' of the HP restored. '+s(v.cooldown)+' cooldown.'],
 ['thorns-of-absence','Thorns of Absence','♛',{cooldown:9500,duration:1300,range:49},v=>'When staggered, reflects a '+s(v.duration)+' stagger to the farthest visible enemy within '+v.range+' range. '+s(v.cooldown)+' cooldown. Cannot reflect a reflection.'],
 ['deathless-bell','Deathless Bell','♬',{delay:5200,power:.85,cap:1.28,range:54},v=>'After '+s(v.delay)+', uses up to '+p(v.power)+' of her overhealth to strike the closest visible enemy within '+v.range+' range. Damage is capped at '+p(v.cap)+' of her attack. Once per battle.'],
 ['void-circuit','Void Circuit','⊚',{power:.32,duration:2000},v=>'When the first enemy falls, heals her for '+p(v.power)+' of her max HP and disarms the strongest remaining visible enemy for '+s(v.duration)+'. Once per squad.'],
 ['teardrop-of-dawn','Teardrop of Dawn','♜',{threshold:.42,power:.31},v=>'Once per squad, when surviving allies average '+p(v.threshold)+' HP or lower, raises their overhealth to '+p(v.power)+' of their max HP if lower.'],
 ['unwritten-reliquary','Unwritten Reliquary','✺',{delay:9200,power:1.16,range:60},v=>'After '+s(v.delay)+', strikes the most armored and highest-attack visible enemies within '+v.range+' range for '+p(v.power)+' of her attack. Each target is hit once; triggers once per battle.']
];
const entries=[...C.map(e=>[...e,6]),...E.map(e=>[...e,7])];
const map=new Map(entries.map(e=>[e[0],e]));
export const CELESTIAL_RELICS=Object.freeze(C.map(e=>e[0]));
export const ETERNAL_RELICS=Object.freeze(E.map(e=>e[0]));
export const isAstralGodItem=id=>map.has(id);
export const astralGodRarity=id=>map.get(id)?.[5];
const labels={threshold:'Trigger HP',delay:'Arms after',cooldown:'Cooldown',duration:'Effect duration',range:'Range',power:'Effect strength',alt:'Secondary effect',cap:'Cap'};
export function astralGodValues(copy){
 const entry=map.get(copy?.slug);if(!entry)return null;
 const t=(Math.max(1,Math.min(99,Number(copy.lv)||1))-1)/98,asc=entry[5]===6&&copy.r>=7?.04:0;
 return Object.fromEntries(Object.entries(entry[3]).map(([k,v])=>[k,
  k==='cooldown'||k==='delay'?Math.round(v*(1-.17*t-asc)):
  k==='range'?Math.round(v+8*t+50*asc):
  k==='duration'?Math.round(v*(1+.26*t+asc)):
  k==='threshold'?Math.min(.70,v+.09*t+asc):Math.min((copy.slug==='deathless-bell'&&k==='power')?.99:1.65,v*(1+.25*t+asc))
 ]));
}
export function astralGodDetails(copy){
 const v=astralGodValues(copy);if(!v)return null;
 return [map.get(copy.slug)[4](v),Object.entries(v).map(([k,n])=>[labels[k],k==='range'?n:['delay','cooldown','duration'].includes(k)?s(n):p(n)])];
}
const catalog=(rarity)=>Object.freeze(entries.filter(e=>e[5]===rarity).map(([id,name,icon])=>Object.freeze({id,name,icon,r:rarity,description:astralGodDetails({slug:id,r:rarity,lv:1})[0]})));
export const CELESTIAL_GOD_ITEMS=catalog(6);
export const ETERNAL_GOD_ITEMS=catalog(7);
export const ASTRAL_GOD_ITEMS=Object.freeze([...CELESTIAL_GOD_ITEMS,...ETERNAL_GOD_ITEMS]);
