const entries=[
 ['scarlet-rosary','Scarlet Rosary','✦',{cooldown:7100,power:.48,cap:.19},(v)=>'Healing an ally adds armor equal to '+p(v.power)+' of the HP restored, up to '+p(v.cap)+' of their max HP. '+s(v.cooldown)+' cooldown.'],
 ['mourning-bell','Mourning Bell','♬',{delay:8100,power:.52,range:39},(v)=>'After '+s(v.delay)+', hastens the slowest waiting ally within '+v.range+' range, cutting their remaining action wait by '+p(v.power)+'. Once per battle.'],
 ['second-heart','Second Heart','♥',{threshold:.33,power:.76},(v)=>'Once per battle, at '+p(v.threshold)+' HP or lower, converts '+p(v.power)+' of her remaining armor into health. Cannot revive.'],
 ['blood-vow','Blood Vow','⛓',{cooldown:9200,power:.35,cap:.17},(v)=>'When another ally heals her, grants that healer overhealth equal to '+p(v.power)+' of the HP restored, up to '+p(v.cap)+' of the healer’s max HP. '+s(v.cooldown)+' cooldown.'],
 ['scarlet-meridian','Scarlet Meridian','☾',{delay:8700,power:1.04,range:48},(v)=>'After '+s(v.delay)+', strikes the visible enemy with the most remaining HP within '+v.range+' range for '+p(v.power)+' of her attack. Once per battle.'],
 ['mirror-of-marrow','Mirror of Marrow','⬡',{power:.31},(v)=>'Starts battle with overhealth equal to '+p(v.power)+' of her max HP. Does not stack with other starting overhealth.'],
 ['silence-fork','Silence Fork','♮',{cooldown:12500,duration:700,range:26},(v)=>'Every '+s(v.cooldown)+', staggers the closest visible enemy within '+v.range+' range for '+s(v.duration)+'. Does not stack or immediately reapply.'],
 ['red-lancet','Red Lancet','✧',{threshold:.22,power:.77,range:28},(v)=>'Once per battle, strikes the most wounded visible enemy at '+p(v.threshold)+' HP or lower within '+v.range+' range for '+p(v.power)+' of her attack.'],
 ['black-rose-vessel','Black Rose Vessel','✺',{power:.33},(v)=>'When she falls, grants the most wounded surviving ally overhealth equal to '+p(v.power)+' of that ally’s max HP. Once per squad.']
];
const p=v=>+(v*100).toFixed(1)+'%';
const s=v=>+(v/1000).toFixed(2)+'s';
const map=new Map(entries.map(e=>[e[0],e]));
const labels={power:'Effect strength',threshold:'Trigger HP',cooldown:'Cooldown',delay:'Arms after',range:'Range',duration:'Stagger duration',cap:'Max HP cap'};
export const MYTHIC_RELICS=Object.freeze(entries.map(e=>e[0]));
export const isMythicGodItem=id=>map.has(id);
export function mythicGodValues(copy){
 const entry=map.get(copy?.slug);if(!entry)return null;
 const t=(Math.max(1,Math.min(99,Number(copy.lv)||1))-1)/98,grade=Math.max(0,Math.min(2,(Number(copy.r)||5)-5));
 return Object.fromEntries(Object.entries(entry[3]).map(([k,v])=>[k,
  k==='cooldown'||k==='delay'?Math.round(v*(1-.18*t-.035*grade)):
  k==='range'?Math.round(v+7*t+2*grade):k==='duration'?Math.round(v+280*t+60*grade):
  k==='threshold'?v+.08*t+.016*grade:v*(1+.24*t+.055*grade)
 ]));
}
export function mythicGodDetails(copy){
 const v=mythicGodValues(copy);if(!v)return null;
 return [map.get(copy.slug)[4](v),Object.entries(v).map(([k,n])=>[labels[k],k==='range'?n:['delay','cooldown','duration'].includes(k)?s(n):p(n)])];
}
export const MYTHIC_GOD_ITEMS=Object.freeze(entries.map(([id,name,icon])=>Object.freeze({id,name,icon,r:5,description:mythicGodDetails({slug:id,r:5,lv:1})[0]})));
