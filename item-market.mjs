// Shared worldwide resale market. Prices are bounded: 0 recent sales = 4×,
// 4 sales = 2×, and 8+ = 1×. Counts cover seven UTC calendar days.
// A successful cloud save commits cumulative per-item sale counters atomically.
export const MARKET_STEP_MS=86400000;
export const MARKET_MAX_SUPPLY=8;
const keyFormat=/^(?:god|charter|consumable):[a-z0-9][a-z0-9-]{0,79}$/;
const MAX_TOTAL=1_000_000_000;
export const charterMarketKey=card=>['gear','part','structure','planetary'].includes(card?.kind)?'charter:'+card.key:null;
export const consumableMarketKey=key=>'consumable:'+key;
export function normalizeMarketSales(value){
 if(!value||typeof value!=='object'||Array.isArray(value))return {};
 return Object.fromEntries(Object.entries(value).filter(([key,n])=>keyFormat.test(key)&&Number.isSafeInteger(n)&&n>0&&n<=MAX_TOTAL).slice(0,512));
}
// Legacy local price data is deliberately discarded; it never represented global sales.
export const normalizeItemMarket=()=>({});
let live=null;
export const globalMarketReady=()=>live!==null;
export function acceptGlobalMarket(snapshot){
 if(!snapshot||snapshot.version!==1||!snapshot.counts||typeof snapshot.counts!=='object'||Array.isArray(snapshot.counts))return false;
 const next={counts:normalizeMarketSales(snapshot.counts),mine:normalizeMarketSales(snapshot.mine)};
 const changed=JSON.stringify(live)!==JSON.stringify(next);
 live=next;return changed;
}
export const resetGlobalMarket=()=>{live=null;};
export function marketSupply(sales,key,now=Date.now()){
 if(!keyFormat.test(key??'')||!live)return 0;
 // Include uncommitted local sales until the server acknowledges them; no double counting.
 return (live.counts[key]??0)+Math.max(0,(sales?.[key]??0)-(live.mine[key]??0));
}
export function marketMultiplier(sales,key,now=Date.now()){
 if(!keyFormat.test(key??'')||!live)return 1;
 return 2**Math.max(0,2-marketSupply(sales,key,now)/4);
}
export function marketSellValue(base,sales,key,now=Date.now()){
 return base>0?Math.max(1,Math.round(base*marketMultiplier(sales,key,now))):base;
}
export function recordMarketSale(state,key,count,now=Date.now()){
 if(!keyFormat.test(key??'')||!Number.isSafeInteger(count)||count<1)return;
 const market=state.marketSales??(state.marketSales={});
 market[key]=Math.min(MAX_TOTAL,(market[key]??0)+count);
}
