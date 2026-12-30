// Each consumed copy contributes half its actual resale value, rounded down.
export const fusionValue=(sale,kept,spares)=>spares.reduce((sum,c)=>Math.min(Number.MAX_SAFE_INTEGER,sum+Math.floor(sale(c)/2)),sale(kept));
export const saleAdjustmentOf=card=>Number.isSafeInteger(card?.saleAdjustment)?card.saleAdjustment:0;
export const saleAdjustmentFields=card=>saleAdjustmentOf(card)?{saleAdjustment:card.saleAdjustment}:{};
export const adjustedSale=(base,card)=>base>0?Math.max(1,Math.min(Number.MAX_SAFE_INTEGER,base+saleAdjustmentOf(card))):0;
export const fusedSaleAdjustment=(value,level,card,sale)=>value-sale({...card,lv:level,saleAdjustment:0});

// A copy contributes its full level. Never destroy a capped copy or a copy
// whose complete contribution will not fit. Low levels are selected first.
export function levelFusionPlan(target,donors,cap,limit=Infinity){
 const spares=[];let level=target.lv;
 if(!Number.isSafeInteger(level)||level<1||level>=cap)return {spares,level};
 for(const donor of donors.filter(c=>Number.isSafeInteger(c.lv)&&c.lv>=1&&c.lv<cap).sort((a,b)=>a.lv-b.lv||a.id-b.id)){
  if(spares.length>=limit||level+donor.lv>cap)break;
  spares.push(donor);level+=donor.lv;
 }
 return {spares,level};
}
