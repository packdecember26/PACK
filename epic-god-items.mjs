const entries=[
 ['amber-hour-key','Amber Hour Key','⌛',{threshold:.40,hasten:.60}],
 ['mothglass-brooch','Mothglass Brooch','✦',{cooldown:8500,power:.10}],
 ['mourning-lantern','Mourning Lantern','♨',{power:.20}],
 ['choir-needle','Choir Needle','♬',{cooldown:9000,power:.13}],
 ['quiet-orbit','Quiet Orbit','◈',{cooldown:13000}],
 ['bastion-lens','Bastion Lens','◉',{power:.21}],
 ['carrion-astrolabe','Carrion Astrolabe','✥',{delay:4200,power:.58,range:42}],
 ['severance-chisel','Severance Chisel','⌁',{cooldown:7500,power:.60}],
 ['black-sun-reliquary','Black Sun Reliquary','☀',{threshold:.28,power:.24}]
];
const base=new Map(entries.map(([id,, ,values])=>[id,values]));
export const EPIC_RELICS=Object.freeze(entries.map(([id])=>id));
const epic=new Set(EPIC_RELICS);
export const isEpicGodItem=id=>epic.has(id);
export function epicGodValues(copy){
 const rules=base.get(copy?.slug);if(!rules)return null;
 const t=(Math.min(99,Math.max(1,Number(copy.lv)||1))-1)/98;
 const grade=Math.min(4,Math.max(0,(Number(copy.r)||3)-3));
 return Object.fromEntries(Object.entries(rules).map(([key,v])=>[key,
  key==='cooldown'||key==='delay'?Math.round(v*(1-.18*t-.035*grade)):
  key==='range'?v+8*t+grade*2:
  key==='threshold'?Math.min(.59,v+.08*t+.02*grade):
  key==='hasten'?Math.min(.92,v+.17*t+.02*grade):
  Math.min(.9,v*(1+.25*t+.07*grade))
 ]));
}
const pct=n=>+(n*100).toFixed(1)+'%';
const secs=n=>+(n/1000).toFixed(2)+'s';
export function epicGodDetails(copy){
 const v=epicGodValues(copy);if(!v)return null;
 switch(copy.slug){
  case 'amber-hour-key':return ['Once per battle, at '+pct(v.threshold)+' HP or lower, shortens the remaining wait for her next action by '+pct(v.hasten)+'.',[['Trigger HP',pct(v.threshold)],['Remaining wait reduced',pct(v.hasten)]]];
  case 'mothglass-brooch':return ['Every '+secs(v.cooldown)+', restores '+pct(v.power)+' max HP to the most wounded other ally.',[['Healing interval',secs(v.cooldown)],['Ally max HP restored',pct(v.power)]]];
  case 'mourning-lantern':return ['When the first other ally falls, gives the most wounded survivor '+pct(v.power)+' max HP as overhealth. Does not stack.',[['Survivor overhealth',pct(v.power)]]];
  case 'choir-needle':return ['When she heals another ally, gives them '+pct(v.power)+' max HP as a shield. '+secs(v.cooldown)+' cooldown. Does not stack.',[['Shield',pct(v.power)],['Cooldown',secs(v.cooldown)]]];
  case 'quiet-orbit':return ['Clears a root, stagger, or action interrupt on the wearer. '+secs(v.cooldown)+' cooldown.',[['Cooldown',secs(v.cooldown)]]];
  case 'bastion-lens':return ['At battle start, gives the other ally with the highest max HP '+pct(v.power)+' max HP as a shield. Does not stack.',[['Starting shield',pct(v.power)]]];
  case 'carrion-astrolabe':return ['After '+secs(v.delay)+', strikes the first enemy within '+Math.round(v.range)+' range for '+pct(v.power)+' of her attack, once per battle.',[['Arms after',secs(v.delay)],['Range',Math.round(v.range)],['Attack damage',pct(v.power)]]];
  case 'severance-chisel':return ['A damaging hit strips '+pct(v.power)+' of the target’s remaining armor. '+secs(v.cooldown)+' cooldown.',[['Armor removed',pct(v.power)],['Cooldown',secs(v.cooldown)]]];
  case 'black-sun-reliquary':return ['Once per battle, at '+pct(v.threshold)+' HP or lower, restores '+pct(v.power)+' of her max HP. Does not revive her.',[['Trigger HP',pct(v.threshold)],['Max HP restored',pct(v.power)]]];
 }
}
export const EPIC_GOD_ITEMS=Object.freeze(entries.map(([id,name,icon])=>Object.freeze({
 id,name,icon,r:3,description:epicGodDetails({slug:id,lv:1,r:3})[0]
})));
