// Each consumed copy contributes half its actual resale value, rounded down.
export const fusionValue=(sale,kept,spares)=>spares.reduce((sum,c)=>Math.min(Number.MAX_SAFE_INTEGER,sum+Math.floor(sale(c)/2)),sale(kept));
export const saleAdjustmentOf=card=>Number.isSafeInteger(card?.saleAdjustment)?card.saleAdjustment:0;
export const saleAdjustmentFields=card=>saleAdjustmentOf(card)?{saleAdjustment:card.saleAdjustment}:{};
export const adjustedSale=(base,card)=>base>0?Math.max(1,Math.min(Number.MAX_SAFE_INTEGER,base+saleAdjustmentOf(card))):0;
export const fusedSaleAdjustment=(value,level,card,sale)=>value-sale({...card,lv:level,saleAdjustment:0});
