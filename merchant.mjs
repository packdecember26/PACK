import {charterMarketKey,consumableMarketKey,marketMultiplier} from './item-market.mjs?v=0.1.222';
import {CELESTIAL_GOD_ITEMS,ETERNAL_GOD_ITEMS} from './astral-god-items.mjs?v=0.1.188';
import {MYTHIC_GOD_ITEMS} from './mythic-god-items.mjs?v=0.1.187';
import {LEGENDARY_GOD_ITEMS} from './legendary-god-items.mjs?v=0.1.186';
import {EPIC_GOD_ITEMS} from './epic-god-items.mjs?v=0.1.185';
import {GEAR_RARITY_PERCENT} from './charter-gear-release.mjs?v=0.1.184';
import {grantGodMerchantItem,openPack} from './engine.mjs?v=0.1.223';
import {CHARTER_CONSUMABLE_KEYS,charterConsumableSale,grantCharterConsumable,charterMerchantKeys,charterCardSaleValue,fleetItem,grantCharterMerchantCard,openCharterPack} from './fleet.mjs?v=0.1.222';
import {ITEMS} from './items.mjs?v=0.1.189';

export const STANDARD_PACK_GEMS=2,CHARTER_PACK_GEMS=4;
export const GOD_ITEM_APPRAISAL=500;
export const EPIC_SHELF_HOURS=5;
export const LEGENDARY_SHELF_HOURS=15,LEGENDARY_SHELF_OFFSET=7;
export const MYTHIC_SHELF_HOURS=30,MYTHIC_SHELF_OFFSET=13;
export const CELESTIAL_SHELF_HOURS=45,CELESTIAL_SHELF_OFFSET=18,ETERNAL_SHELF_HOURS=60,ETERNAL_SHELF_OFFSET=29;
const standardGodShelf=ITEMS.filter(card=>(card.r??0)<3);
export const MERCHANT_HOUR_MS=3600000;
export const MERCHANT_REFRESH_GEMS=2;
export const ITEM_MERCHANTS=Object.freeze(['charter','god','consumables']);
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
export function charterGearStock(pool,rotation){
 let roll=seedFor(rotation,'gear-rarity')/2**32*100;
 for(const [rarity,chance] of Object.entries(GEAR_RARITY_PERCENT)){
  if(roll<chance){
   const eligible=pool.filter(card=>card.rarity===rarity);
   if(eligible.length)return order(eligible,rotation,x=>x.key)[0];
   break;
  }
  roll-=chance;
 }
 return order(pool,rotation,x=>x.key)[0];
}
export const merchantHour=now=>Math.floor(now/MERCHANT_HOUR_MS);
const rotate=(pool,n)=>[...pool.slice(n%pool.length),...pool.slice(0,n%pool.length)];
export function merchantStock(s,now=Date.now()){
 const hour=merchantHour(now),sold=new Set(s.merchant?.hour===hour?s.merchant.sold:[]);
 const revisions=Object.fromEntries(ITEM_MERCHANTS.map(shop=>[shop,s.merchant?.hour===hour?s.merchant.revisions?.[shop]??0:0]));
 const refreshTokens=Object.fromEntries(ITEM_MERCHANTS.map(shop=>[shop,[hour,shop,revisions[shop]].join(':')]));
 const offer=(shop,category,card,base)=>{
  const id=hour+':'+(revisions[shop]?revisions[shop]+':':'')+category+':'+(card.key??card.id),key=category==='god'?'god:'+card.id:category==='consumable'?consumableMarketKey(card.key):charterMarketKey(card),multiplier=marketMultiplier(s.marketSales,key,now),unitCost=Math.round(base*5*multiplier);
  return {id,category,card,name:card.name,multiplier,unitCost,gemCost:Math.max(1,Math.ceil(unitCost/1000)),sold:sold.has(id)};
 };
 const charter=rotate([...charterPool.keys()],hour+revisions.charter).slice(0,3).map(kind=>{
  const pool=charterPool.get(kind),rotation=hour+revisions.charter;
  const card=kind==='gear'?charterGearStock(pool,rotation):order(pool,rotation,x=>x.key)[0];return offer('charter',kind,card,charterCardSaleValue(card));
 });
 const relicRotation=hour+revisions.god,baseRelics=rotate(standardGodShelf,hour+3*(revisions.god%standardGodShelf.length)).slice(0,3);
 if(relicRotation%ETERNAL_SHELF_HOURS===ETERNAL_SHELF_OFFSET)baseRelics[2]=ETERNAL_GOD_ITEMS[Math.floor(relicRotation/ETERNAL_SHELF_HOURS)%ETERNAL_GOD_ITEMS.length];
 else if(relicRotation%CELESTIAL_SHELF_HOURS===CELESTIAL_SHELF_OFFSET)baseRelics[2]=CELESTIAL_GOD_ITEMS[Math.floor(relicRotation/CELESTIAL_SHELF_HOURS)%CELESTIAL_GOD_ITEMS.length];
 else if(relicRotation%MYTHIC_SHELF_HOURS===MYTHIC_SHELF_OFFSET)baseRelics[2]=MYTHIC_GOD_ITEMS[Math.floor(relicRotation/MYTHIC_SHELF_HOURS)%MYTHIC_GOD_ITEMS.length];
 else if(relicRotation%LEGENDARY_SHELF_HOURS===LEGENDARY_SHELF_OFFSET)baseRelics[2]=LEGENDARY_GOD_ITEMS[Math.floor(relicRotation/LEGENDARY_SHELF_HOURS)%LEGENDARY_GOD_ITEMS.length];
 else if(relicRotation%EPIC_SHELF_HOURS===0)baseRelics[2]=EPIC_GOD_ITEMS[Math.floor(relicRotation/EPIC_SHELF_HOURS)%EPIC_GOD_ITEMS.length];
 const god=baseRelics.map(card=>offer('god','god',card,card.r===7?12000:card.r===6?6000:card.r===5?3000:card.r===4?1600:Math.floor(GOD_ITEM_APPRAISAL*1.25**(card.r??0))));
 const consumables=rotate(CHARTER_CONSUMABLE_KEYS,hour+3*(revisions.consumables%CHARTER_CONSUMABLE_KEYS.length)).slice(0,3).map(key=>{
  const card=fleetItem(key,null);return offer('consumables','consumable',card,charterConsumableSale(key));
 });
 return {charter,god,consumables,hour,revisions,refreshTokens,resetAt:(hour+1)*MERCHANT_HOUR_MS};
}
function quoteGems(s,amount,paid){
 const earnedSpent=Math.min(s.gems??0,amount),paidSpent=amount-earnedSpent;
 return Number.isSafeInteger(paid)&&paid>=paidSpent?{earnedSpent,paidSpent}:null;
}
export function buyMerchantOffer(s,id,currency='units',{now=Date.now(),paid=0,expectedCost=null}={}){
 const stock=merchantStock(s,now),offer=[...stock.charter,...stock.god,...stock.consumables].find(x=>x.id===id);
 if(!offer||offer.sold||!['units','gems'].includes(currency)||expectedCost!==null&&expectedCost!==(currency==='gems'?offer.gemCost:offer.unitCost))return null;
 const spending=currency==='gems'?quoteGems(s,offer.gemCost,paid):s.units>=offer.unitCost?{earnedSpent:0,paidSpent:0}:null;
 if(!spending)return null;
 const card=offer.category==='god'?grantGodMerchantItem(s,offer.card.id):offer.category==='consumable'?grantCharterConsumable(s.fleet,offer.card.key):grantCharterMerchantCard(s,offer.card.key);
 if(!card)return null;
 if(currency==='units')s.units-=offer.unitCost;
 else s.gems=(s.gems??0)-spending.earnedSpent;
 const sold=s.merchant?.hour===stock.hour?s.merchant.sold:[];
 s.merchant={hour:stock.hour,revisions:stock.revisions,sold:[...sold,id]};
 return {offer,card,...spending};
}
export function refreshMerchant(s,shop,expectedToken,{now=Date.now(),paid=0}={}){
 if(!ITEM_MERCHANTS.includes(shop))return null;
 const previous=merchantStock(s,now),revision=previous.revisions[shop];
 if(expectedToken!==previous.refreshTokens[shop]||!Number.isSafeInteger(previous.hour+revision+1))return null;
 const spending=quoteGems(s,MERCHANT_REFRESH_GEMS,paid);if(!spending)return null;
 const refreshedIds=new Set(previous[shop].map(offer=>offer.id));
 const sold=s.merchant?.hour===previous.hour?s.merchant.sold.filter(id=>!refreshedIds.has(id)):[];
 s.gems=(s.gems??0)-spending.earnedSpent;
 s.merchant={hour:previous.hour,revisions:{...previous.revisions,[shop]:revision+1},sold};
 return {shop,...spending};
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
