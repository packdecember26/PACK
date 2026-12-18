import {compactPackSave} from './cloud-state.mjs?v=0.1.187';
import {therianFirst,godRarityRank} from './roster.mjs?v=0.1.164';
import {openPack,PACK_COST,fateSaleValue,itemSlots} from './engine.mjs?v=0.1.187';
import {openCharterPack,FIRST_CHARTER_PACK_COST,CHARTER_PACK_COST,charterCardDropChance,fleetView,charterCardSaleValue} from './fleet.mjs?v=0.1.187';
import {packStock} from './colonies.mjs?v=0.1.182';
import {STANDARD_PACK_GEMS,CHARTER_PACK_GEMS} from './merchant.mjs?v=0.1.187';
import {ASCENSION_RARITIES} from './ascension.mjs?v=0.1.187';

export const BULK_PACK_PRESETS=Object.freeze([1,9,99,999,9999]);
const STANDARD_BUNDLE_GEMS=Object.freeze({9:10,99:100,999:1000,9999:10000});
const singlePackGems=tier=>tier?CHARTER_PACK_GEMS:STANDARD_PACK_GEMS;
export const BULK_PACK_MIN=BULK_PACK_PRESETS[0],BULK_PACK_MAX=BULK_PACK_PRESETS.at(-1),BULK_HIGHLIGHTS=3;
export const PACK_BUY_PREF_KEY='pack-buy-preferences-v2';
const LEGACY_PACK_BUY_PREF_KEY='pack-buy-preferences-v1';
export function packBuyPreference(value){
 return BULK_PACK_PRESETS.includes(value)?value:BULK_PACK_MIN;
}
function legacyPackBuyPreference(value){
 // Keep the old Max confined to its former 99-pack cap; never silently upgrade to a bigger preset.
 if(value==='max')return 99;
 if(!Number.isSafeInteger(value))return BULK_PACK_MIN;
 return BULK_PACK_PRESETS.findLast(price=>price<=Math.min(99,value))??BULK_PACK_MIN;
}
export function readPackBuyPreferences(storage){
 try{
  const current=storage.getItem(PACK_BUY_PREF_KEY);
  const preferences=JSON.parse(current??storage.getItem(LEGACY_PACK_BUY_PREF_KEY));
  const normalize=current===null?legacyPackBuyPreference:packBuyPreference;
  return [normalize(preferences?.[0]),normalize(preferences?.[1])];
 }catch{return [BULK_PACK_MIN,BULK_PACK_MIN];}
}
export const packBuyQuantity=packBuyPreference;

export function bulkPackQuote(s,tier,count,currency='units',wallet=0){
 if(![0,1].includes(tier)||!Number.isSafeInteger(count)||count<BULK_PACK_MIN||count>BULK_PACK_MAX||!['units','gems'].includes(currency))return null;
 if(currency==='gems'){
  const bundle=STANDARD_BUNDLE_GEMS[count];
  const cost=bundle===undefined?count*singlePackGems(tier):bundle*(tier?2:1);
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
  if(bulkPackQuote(s,tier,mid,'units',wallet)?.affordable)lo=mid;
  else hi=mid-1;
 }
 if(![0,1].includes(tier))return 0;
 // Bundle discounts create jumps. Search the Unit curve and check every Gem bundle separately.
 const gems=(s.gems??0)+wallet;
 const baseGems=Math.min(BULK_PACK_MAX,Math.max(0,Math.floor(gems/singlePackGems(tier))));
 const bundleGems=BULK_PACK_PRESETS.findLast(count=>bulkPackQuote(s,tier,count,'gems',wallet).affordable)??0;
 return Math.max(lo,baseGems,bundleGems);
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
const grade=f=>f.kind?Math.max(0,ASCENSION_RARITIES.indexOf(f.rarity)):godRarityRank(f.r);
function comparePackPulls(a,b){
 const rarity=grade(b)-grade(a);
 if(rarity)return rarity;
 if(!a.kind||!b.kind)return therianFirst(a,b);
 // Ordinary Crew cards currently share the same odds. Pilots win that
 // exact tie without changing what the pack can roll.
 return (a.dropChance??charterCardDropChance(a.key))-(b.dropChance??charterCardDropChance(b.key))||
  Number(b.role==='Pilot')-Number(a.role==='Pilot');
}
export const sortPackPulls=cards=>cards.slice().sort(comparePackPulls);
export function rarestBulkPulls(cards){
 const best=[];
 for(const card of cards){
  const i=best.findIndex(other=>comparePackPulls(card,other)<0);
  if(i>=0){best.splice(i,0,card);if(best.length>BULK_HIGHLIGHTS)best.pop();}
  else if(best.length<BULK_HIGHLIGHTS)best.push(card);
 }
 return best;
}
const CLOUD_SAVE_LIMIT=2_097_152,CLOUD_SAVE_HEADROOM=4096;
export function bulkPackSaveFits(draft){
 // The cloud caps pg_catalog.octet_length(state::text), not the minified HTTP JSON.
 // Count separator spaces conservatively (including any separators inside strings)
 // and leave a little headroom for server-side JSONB number formatting.
 const json=JSON.stringify(compactPackSave(draft));
 let bytes=new TextEncoder().encode(json).length;
 if(bytes+CLOUD_SAVE_HEADROOM>CLOUD_SAVE_LIMIT)return false;
 for(let i=0;i<json.length;i++)if(json.charCodeAt(i)===44||json.charCodeAt(i)===58)bytes++;
 return bytes+CLOUD_SAVE_HEADROOM<=CLOUD_SAVE_LIMIT;
}

export function bulkPullSaleQuote(s,batch){
 if(!batch||![0,1].includes(batch.tier)||!Array.isArray(batch.ids))return null;
 const ids=[...new Set(batch.ids)].filter(id=>Number.isSafeInteger(id)&&id>0);
 const owned=batch.tier===0?new Map(s.owned.map(card=>[card.id,card])):null;
 const protectedGods=owned?new Set([...s.team,...(s.favoriteFates??[])]):null;
 const available=batch.tier===1?new Map(fleetView(s.fleet).available.map(card=>[card.id,card])):null;
 const rows=ids.flatMap(id=>{
  const worth=batch.tier===1?charterCardSaleValue(available.get(id)):
   protectedGods.has(id)||(s.itemLoadout?.[id]?.some(Boolean)&&itemSlots(s,id).some(Boolean))?0:fateSaleValue(owned.get(id));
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
 const draft=structuredClone(s),sold=new Set(quote.rows.map(row=>row.id));
 // IDs were revalidated above against the live inventory and exclusion rules.
 // Remove the whole batch in one pass; rebuilding 1,998 separate fleet views
 // would stall the UI after large Charter openings.
 if(quote.tier===1)draft.fleet.items=draft.fleet.items.filter(card=>!sold.has(card.id));
 else draft.owned=draft.owned.filter(card=>!sold.has(card.id));
 draft.units+=quote.proceeds;
 return {draft,...quote};
}
