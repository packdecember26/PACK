import {fateCard3D} from './fate-card-3d.mjs?v=0.1.167';
import {itemRarity,ASCENSION_RARITIES} from './ascension.mjs?v=0.1.188';
import {itemById,itemEffectStats} from './items.mjs?v=0.1.189';
import {RARITY_BORDER} from './roster.mjs?v=0.1.189';

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const shortLabels=new Map([
 ['Starting health per twin','Twin HP'],['Health per pulse','Heal'],['Healing radius','Radius'],['Damage reflected','Reflect'],
 ['Stat boost per fallen ally','Boost'],['Bolt damage','Damage'],['Attack range','Range'],['Fire rate','Rate'],['Bolt speed','Speed'],
 ['Shields per ally','Shields'],['Damage bonus','DMG buff'],['Speed bonus','Speed'],['Duration (actions)','Actions'],
 ['Untargetable (actions)','Actions'],['Candles per fallen Fate','Candles'],['Off-class items allowed','Off-class']
]);
const normalize=(copy,item)=>({...copy,slug:item.id,lv:Number.isInteger(copy.lv)&&copy.lv>0?copy.lv:1,r:itemRarity({...copy,slug:item.id})});
function shortValue(value){
 // The full labels and qualifiers stay beside the artwork. Omit complex values
 // from the frame instead of truncating or squeezing them into unreadable text.
 const raw=String(value).replace(/ of (?:attack|normal)$/,'').replace(/\s+/g,' ');
 return raw.length<=8&&/^[-+]?\d[\d.,%\sx×/a-z]*$/i.test(raw)?raw:null;
}
export function godItemCard(copy,{favorite=false,compact=false,variant='mini'}={}){
 const item=itemById.get(copy?.slug??copy?.id);
 if(!item)return '';
 const current=normalize(copy,item);
 const stats=compact?[]:itemEffectStats(current).flatMap(([label,value])=>{
  const short=shortLabels.get(label)??(label.length<=9?label:null),val=shortValue(value);
  return short&&val!=null?[[short,val]]:[];
 }).slice(0,2);
 return fateCard3D({name:item.name,art:'./assets/items/'+item.id+'.webp',rarity:ASCENSION_RARITIES[current.r],role:'God Item',
  level:current.lv,stats,variant,tone:RARITY_BORDER[current.r],favorite});
}
export function godItemStats(copy){
 const item=itemById.get(copy?.slug??copy?.id);
 if(!item)return '';
 const current=normalize(copy,item);
 const base=new Map(itemEffectStats({...current,lv:1}));
 const cap=new Map(itemEffectStats({...current,lv:99}));
 const rows=itemEffectStats(current).map(([label,value])=>{
  const scales=base.get(label)!==cap.get(label);
  return '<div><dt>'+escape(label)+'</dt><dd'+(scales?' class="fate-scaling-value"':'')+'>'+escape(value)+'</dd></div>';
 });
 return rows.length?'<dl class="god-item-effect-stats" aria-label="Effect stats">'+rows.join('')+'</dl>':'';
}
