import {therianFirst} from './roster.mjs?v=0.1.115';
import {openPack,PACK_COST,fateSaleValue,isFavoriteFate,itemSlots,sellFate} from './engine.mjs?v=0.1.116';
import {openCharterPack,FIRST_CHARTER_PACK_COST,CHARTER_PACK_COST,charterCardDropChance,fleetView,charterCardSaleValue,sellFleetCard} from './fleet.mjs?v=0.1.83';
import {packStock} from './colonies.mjs?v=0.1.68';
import {STANDARD_PACK_GEMS,CHARTER_PACK_GEMS} from './merchant.mjs?v=0.1.116';
import {ASCENSION_RARITIES} from './ascension.mjs?v=0.1.36';

export const BULK_PACK_MIN=1,BULK_PACK_MAX=99,BULK_HIGHLIGHTS=3;
export const PACK_BUY_PREF_KEY='pack-buy-preferences-v1';
export function packBuyPreference(value){
 if(value==='max')return 'max';
 return Number.isSafeInteger(value)?Math.min(BULK_PACK_MAX,Math.max(BULK_PACK_MIN,value)):BULK_PACK_MIN;
}
export function readPackBuyPreferences(storage){
 try{
  const preferences=JSON.parse(storage.getItem(PACK_BUY_PREF_KEY));
  return [packBuyPreference(preferences?.[0]),packBuyPreference(preferences?.[1])];
 }catch{return [BULK_PACK_MIN,BULK_PACK_MIN];}
}
export function packBuyQuantity(preference,affordable){
 return preference==='max'?Math.min(BULK_PACK_MAX,Math.max(BULK_PACK_MIN,affordable)):packBuyPreference(preference);
}

export function bulkPackQuote(s,tier,count,currency='units',wallet=0){
 if(![0,1].includes(tier)||!Number.isSafeInteger(count)||count<BULK_PACK_MIN||count>BULK_PACK_MAX||!['units','gems'].includes(currency))return null;
 if(currency==='gems'){
  const cost=count*(tier?CHARTER_PACK_GEMS:STANDARD_PACK_GEMS);
  const earned=Math.min(s.gems??0,cost),paidSpent=cost-earned;
  return {tier,count,currency,cost,owned:0,paidSpent,earned,affordable:wallet>=paidSpent};
 }
 const owned=Math.min(count,packStock(s,tier?'charter':'standard')),bought=count-owned;
 const first=tier&&s.fleet.opened===0&&owned===0;
 const cost=tier?bought*CHARTER_PACK_COST-(first?CHARTER_PACK_COST-FIRST_CHARTER_PACK_COST:0):bought*PACK_COST;
 return {tier,count,currency,cost,owned,paidSpent:0,affordable:s.units>=cost};
}
// Max selects a quantity, never a currency or a purchase.
export function affordablePackMax(s,tier,wallet=0){
 let lo=0,hi=BULK_PACK_MAX;
 while(lo<hi){
  const mid=Math.ceil((lo+hi)/2);
  if(bulkPackQuote(s,tier,mid,'units',wallet)?.affordable||bulkPackQuote(s,tier,mid,'gems',wallet)?.affordable)lo=mid;
  else hi=mid-1;
 }
 return lo;
}
export function prepareBulkPacks(s,tier,count,currency='units',{wallet=0,rng=Math.random}={}){
 const quote=bulkPackQuote(s,tier,count,currency,wallet);
 if(!quote?.affordable)return null;
 // Commit the entire batch at once. A failed pull cannot persist part of it.
 const draft=structuredClone(s),cards=[],now=Date.now();
 if(currency==='gems')draft.gems=(draft.gems??0)-quote.earned;
 for(let n=0;n<count;n++){
  const pull=tier?openCharterPack(draft,rng,currency,now):openPack(draft,0,rng,currency);
  if(!pull?.length)return null;
  cards.push(...pull);
 }
 return {...quote,draft,cards};
}
const grade=f=>f.kind?Math.max(0,ASCENSION_RARITIES.indexOf(f.rarity)):f.r??0;
export function sortPackPulls(cards){
 return cards.slice().sort((a,b)=>{
  const rarity=grade(b)-grade(a);
  if(rarity)return rarity;
  if(!a.kind||!b.kind)return therianFirst(a,b);
  // Ordinary Crew cards currently share the same odds. Pilots win that
  // exact tie without changing what the pack can roll.
  return (a.dropChance??charterCardDropChance(a.key))-(b.dropChance??charterCardDropChance(b.key))||
   Number(b.role==='Pilot')-Number(a.role==='Pilot');
 });
}
export const rarestBulkPulls=cards=>sortPackPulls(cards).slice(0,BULK_HIGHLIGHTS);

export function bulkPullSaleQuote(s,batch){
 if(!batch||![0,1].includes(batch.tier)||!Array.isArray(batch.ids))return null;
 const ids=[...new Set(batch.ids)].filter(id=>Number.isSafeInteger(id)&&id>0);
 const owned=batch.tier===0?new Map(s.owned.map(card=>[card.id,card])):null;
 const available=batch.tier===1?new Map(fleetView(s.fleet).available.map(card=>[card.id,card])):null;
 const rows=ids.flatMap(id=>{
  const worth=batch.tier===1?charterCardSaleValue(available.get(id)):
   s.team.includes(id)||isFavoriteFate(s,id)||itemSlots(s,id).some(Boolean)?0:fateSaleValue(owned.get(id));
  return worth>0?[{id,worth}]:[];
 });
 const proceeds=rows.reduce((n,row)=>n+row.worth,0);
 return Number.isSafeInteger(s.units+proceeds)?{tier:batch.tier,rows,proceeds}:null;
}
export function sellBulkPulls(s,batch,review){
 const quote=bulkPullSaleQuote(s,batch);
 if(!quote?.rows.length||quote.tier!==review?.tier||quote.proceeds!==review.proceeds||
    quote.rows.length!==review.rows?.length||quote.rows.some((r,i)=>r.id!==review.rows[i]?.id||r.worth!==review.rows[i]?.worth))return null;
 // Commit the entire confirmed batch once, never a partial sale.
 const draft=structuredClone(s);
 for(const {id,worth} of quote.rows){
  const paid=quote.tier===1?sellFleetCard(draft,id,worth):sellFate(draft,id,worth);
  if(paid!==worth)return null;
 }
 return {draft,...quote};
}
