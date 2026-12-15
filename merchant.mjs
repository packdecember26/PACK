import {grantGodMerchantItem,openPack} from './engine.mjs?v=0.1.63';
import {CHARTER_CONSUMABLE_KEYS,grantCharterConsumable,charterMerchantKeys,charterCardSaleValue,fleetItem,grantCharterMerchantCard,openCharterPack} from './fleet.mjs?v=0.1.63';
import {ITEMS} from './items.mjs?v=0.1.36';

export const STANDARD_PACK_GEMS=2,CHARTER_PACK_GEMS=5;
export const GOD_ITEM_APPRAISAL=500;
export const MERCHANT_HOUR_MS=3600000;
const consumableAppraisal={Common:100,Uncommon:200,Rare:500};
const charterPool=new Map();
for(const key of charterMerchantKeys){
 const card=fleetItem(key,null), category=charterPool.get(card.kind)??[];
 category.push(card);charterPool.set(card.kind,category);
}
const seedFor=(day,key)=>{
 let h=2166136261;
 for(const c of day+':'+key){h=Math.imul(h^c.charCodeAt(0),16777619);}
 h=Math.imul(h^h>>>16,0x21f0aaad);h=Math.imul(h^h>>>15,0x735a2d97);return (h^h>>>15)>>>0;
};
const order=(values,day,key)=>values.slice().sort((a,b)=>seedFor(day,key(a))-seedFor(day,key(b)));
export const merchantHour=now=>Math.floor(now/MERCHANT_HOUR_MS);
const rotate=(pool,n)=>[...pool.slice(n%pool.length),...pool.slice(0,n%pool.length)];
export function merchantStock(s,now=Date.now()){
 const hour=merchantHour(now),sold=new Set(s.merchant?.hour===hour?s.merchant.sold:[]);
 const offer=(category,card,base)=>{
  const id=hour+':'+category+':'+(card.key??card.id),unitCost=base*5;
  return {id,category,card,name:card.name,unitCost,gemCost:Math.max(1,Math.ceil(unitCost/1000)),sold:sold.has(id)};
 };
 const charter=rotate([...charterPool.keys()],hour).slice(0,3).map(kind=>{
  const card=order(charterPool.get(kind),hour,x=>x.key)[0];return offer(kind,card,charterCardSaleValue(card));
 });
 const god=rotate(ITEMS,hour).slice(0,3).map(card=>offer('god',card,GOD_ITEM_APPRAISAL));
 const consumables=rotate(CHARTER_CONSUMABLE_KEYS,hour).slice(0,3).map(key=>{
  const card=fleetItem(key,null);return offer('consumable',card,consumableAppraisal[card.rarity]);
 });
 return {charter,god,consumables,hour,resetAt:(hour+1)*MERCHANT_HOUR_MS};
}
function quoteGems(s,amount,paid){
 const earnedSpent=Math.min(s.gems??0,amount),paidSpent=amount-earnedSpent;
 return Number.isSafeInteger(paid)&&paid>=paidSpent?{earnedSpent,paidSpent}:null;
}
export function buyMerchantOffer(s,id,currency='units',{now=Date.now(),paid=0}={}){
 const stock=merchantStock(s,now),offer=[...stock.charter,...stock.god,...stock.consumables].find(x=>x.id===id);
 if(!offer||offer.sold||!['units','gems'].includes(currency))return null;
 const spending=currency==='gems'?quoteGems(s,offer.gemCost,paid):s.units>=offer.unitCost?{earnedSpent:0,paidSpent:0}:null;
 if(!spending)return null;
 const card=offer.category==='god'?grantGodMerchantItem(s,offer.card.id):offer.category==='consumable'?grantCharterConsumable(s.fleet,offer.card.key):grantCharterMerchantCard(s,offer.card.key);
 if(!card)return null;
 if(currency==='units')s.units-=offer.unitCost;
 else s.gems=(s.gems??0)-spending.earnedSpent;
 const sold=s.merchant?.hour===stock.hour?s.merchant.sold:[];
 s.merchant={hour:stock.hour,sold:[...sold,id]};
 return {offer,card,...spending};
}
export function buyGemPack(s,tier,{rng=Math.random,paid=0}={}){
 if(tier!==0&&tier!==1)return null;
 const spending=quoteGems(s,tier===0?STANDARD_PACK_GEMS:CHARTER_PACK_GEMS,paid);
 if(!spending)return null;
 const cards=tier===0?openPack(s,0,rng,'gems'):openCharterPack(s,rng,'gems');
 if(!cards)return null;
 s.gems=(s.gems??0)-spending.earnedSpent;
 return {cards,...spending};
}
