import {openPack,PACK_COST} from './engine.mjs?v=0.1.51';
import {openCharterPack,FIRST_CHARTER_PACK_COST,CHARTER_PACK_COST,charterCardDropChance} from './fleet.mjs?v=0.1.68';
import {packStock} from './colonies.mjs?v=0.1.68';
import {STANDARD_PACK_GEMS,CHARTER_PACK_GEMS} from './merchant.mjs?v=0.1.68';
import {ASCENSION_RARITIES} from './ascension.mjs?v=0.1.36';

export const BULK_PACK_MIN=2,BULK_PACK_MAX=33,BULK_HIGHLIGHTS=3;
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
  if(rarity||!a.kind||!b.kind)return rarity;
  // Ordinary Crew cards currently share the same odds. Pilots win that
  // exact tie without changing what the pack can roll.
  return (a.dropChance??charterCardDropChance(a.key))-(b.dropChance??charterCardDropChance(b.key))||
   Number(b.role==='Pilot')-Number(a.role==='Pilot');
 });
}
export const rarestBulkPulls=cards=>sortPackPulls(cards).slice(0,BULK_HIGHLIGHTS);
