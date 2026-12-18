const entries=[
 ['crown-of-ash','Crown of Ash','♛',{threshold:.30,power:.40}],
 ['saintbreaker-seal','Saintbreaker Seal','✷',{cooldown:11000,duration:2900}],
 ['aureole-spindle','Aureole Spindle','✧',{cooldown:11000,power:.57}],
 ['widows-scepter','Widow’s Scepter','⚜',{power:.38}],
 ['chalice-of-noon','Chalice of Noon','♜',{cooldown:7200,power:.42}],
 ['last-oath','Last Oath','⛓',{power:.53}],
 ['gilded-aegis','Gilded Aegis','⬡',{power:.32}],
 ['eclipsing-orrery','Eclipsing Orrery','◉',{cooldown:10000,power:.78,range:42}],
 ['iron-psalm','Iron Psalm','♬',{delay:6700,power:.70,range:44,targets:2}]
];
const bases=new Map(entries.map(([id,,,values])=>[id,values]));
export const LEGENDARY_RELICS=Object.freeze(entries.map(([id])=>id));
const legendary=new Set(LEGENDARY_RELICS);
export const isLegendaryGodItem=id=>legendary.has(id);
export function legendaryGodValues(copy){
 const rules=bases.get(copy?.slug);if(!rules)return null;
 const lv=Math.max(1,Math.min(99,Number(copy?.lv)||1)),t=(lv-1)/98;
 const grade=Math.min(3,Math.max(0,(Number(copy?.r)||4)-4));
 return Object.fromEntries(Object.entries(rules).map(([key,v])=>[key,
  key==='cooldown'||key==='delay'?Math.round(v*(1-.19*t-.03*grade)):
  key==='duration'?Math.min(4200,Math.round(v*(1+.24*t+.04*grade))):
  key==='range'?Math.round(v+8*t+2*grade):
  key==='targets'?v+Math.floor((lv-1)/65):
  key==='threshold'?Math.min(.46,v+.08*t+.018*grade):
  Math.min(copy.slug==='eclipsing-orrery'?.96:copy.slug==='iron-psalm'?1.1:.9,v*(1+.24*t+.07*grade))
 ]));
}
const pct=n=>+(n*100).toFixed(1)+'%';
const sec=n=>+(n/1000).toFixed(2)+'s';
export function legendaryGodDetails(copy){
 const v=legendaryGodValues(copy);if(!v)return null;
 switch(copy.slug){
  case 'crown-of-ash':return ['Once per battle, when she reaches '+pct(v.threshold)+' HP or lower, raises her armor to '+pct(v.power)+' of her max HP if it is lower. Does not revive.',[['Trigger HP',pct(v.threshold)],['Emergency armor',pct(v.power)]]];
  case 'saintbreaker-seal':return ['Every '+sec(v.cooldown)+', seals the most wounded visible enemy against healing for '+sec(v.duration)+'. Seals do not stack or reapply immediately.',[['Seal interval',sec(v.cooldown)],['Healing blocked',sec(v.duration)]]];
  case 'aureole-spindle':return ['When another ally heals her, reduces that ally’s remaining action wait by '+pct(v.power)+'. '+sec(v.cooldown)+' cooldown.',[['Remaining wait reduced',pct(v.power)],['Cooldown',sec(v.cooldown)]]];
  case 'widows-scepter':return ['When the first enemy falls, restores '+pct(v.power)+' of max HP to the most wounded other ally. Once per squad.',[['Ally max HP restored',pct(v.power)]]];
  case 'chalice-of-noon':return ['When she heals another ally, also restores '+pct(v.power)+' of that healing to herself. '+sec(v.cooldown)+' cooldown.',[['Healing returned',pct(v.power)],['Cooldown',sec(v.cooldown)]]];
  case 'last-oath':return ['When the first other ally falls, reduces the surviving allies’ remaining action waits by '+pct(v.power)+'. Once per squad.',[['Remaining waits reduced',pct(v.power)]]];
  case 'gilded-aegis':return ['At battle start, grants the other ally with the lowest max HP armor equal to '+pct(v.power)+' of their max HP. Does not stack.',[['Starting ally armor',pct(v.power)]]];
  case 'eclipsing-orrery':return ['Every '+sec(v.cooldown)+', strips '+pct(v.power)+' of the remaining armor from the most armored visible enemy within '+v.range+' range.',[['Interval',sec(v.cooldown)],['Armor removed',pct(v.power)],['Range',v.range]]];
  case 'iron-psalm':return ['After '+sec(v.delay)+', strikes up to '+v.targets+' visible enemies within '+v.range+' range for '+pct(v.power)+' of her attack each, once per battle.',[['Arms after',sec(v.delay)],['Targets',v.targets],['Range',v.range],['Attack damage',pct(v.power)]]];
 }
}
export const LEGENDARY_GOD_ITEMS=Object.freeze(entries.map(([id,name,icon])=>Object.freeze({
 id,name,icon,r:4,description:legendaryGodDetails({slug:id,r:4,lv:1})[0]
})));
