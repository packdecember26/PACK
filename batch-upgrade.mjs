// A ten-level quote is all-or-nothing. Single and maximum retain their original rules.
export const UPGRADE_BATCH=10;
export function exactTenQuote(from,cap,balance,price){
 if(cap-from<UPGRADE_BATCH)return {to:from,cost:0,batchCost:null};
 let batchCost=0;
 for(let i=0;i<UPGRADE_BATCH;i++)batchCost+=price(from+i);
 return batchCost<=balance?{to:from+UPGRADE_BATCH,cost:batchCost,batchCost}:{to:from,cost:0,batchCost};
}
