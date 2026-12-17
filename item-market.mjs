// Private save data only. A sale adds supply for that item type; local prices
// return to the normal resale value as that supply clears.
export const MARKET_STEP_MS=4*60*60*1000;
export const MARKET_MAX_SUPPLY=6;
const MARKDOWN_PERCENT=3;
const keyFormat=/^(?:god|charter|consumable):[a-z0-9][a-z0-9-]{0,79}$/;
export const charterMarketKey=card=>['gear','part','structure','planetary'].includes(card?.kind)?'charter:'+card.key:null;
export function marketSupply(market,key,now=Date.now()){
 const row=key&&Object.hasOwn(market??{},key)?market[key]:null;
 if(!row||!Number.isSafeInteger(row.at)||row.at<0||!Number.isInteger(row.supply))return 0;
 const elapsed=Math.max(0,now-row.at);
 return Math.max(0,Math.min(MARKET_MAX_SUPPLY,row.supply)-Math.floor(elapsed/MARKET_STEP_MS));
}
export function normalizeItemMarket(market,now=Date.now()){
 if(!market||typeof market!=='object'||Array.isArray(market))return {};
 return Object.fromEntries(Object.entries(market).filter(([key,row])=>keyFormat.test(key)&&marketSupply(market,key,now)>0&&row.at<=now+MARKET_STEP_MS)
  .sort(([,a],[,b])=>b.at-a.at).slice(0,256)
  .map(([key,row])=>[key,{at:Math.min(now,row.at),supply:Math.min(MARKET_MAX_SUPPLY,row.supply)}]));
}
export function marketSellValue(base,market,key,now=Date.now()){
 const supply=marketSupply(market,key,now);
 return supply&&base>0?Math.max(1,Math.round(base*(100-MARKDOWN_PERCENT*supply)/100)):base;
}
// A batch clears at its quoted price; only the next sale sees the added supply.
export function recordMarketSale(state,key,count,now=Date.now()){
 if(!keyFormat.test(key??'')||!Number.isSafeInteger(count)||count<1)return;
 const market=normalizeItemMarket(state.itemMarket,now);
 state.itemMarket={...market,[key]:{at:now,supply:Math.min(MARKET_MAX_SUPPLY,marketSupply(market,key,now)+count)}};
}
