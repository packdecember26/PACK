// A quote names the actual copies and prices; callers re-quote before mutating.
export function equipmentSaleQuote(stack,quantity){
 if(!Array.isArray(stack)||!Number.isInteger(quantity)||quantity<1||quantity>stack.length)return null;
 const rows=stack.slice(0,quantity);
 const value=rows.reduce((n,c)=>n+c.value,0);
 if(!Number.isSafeInteger(value)||value<=0)return null;
 return {rows,value};
}
export function sameEquipmentSale(a,b){
 return Boolean(a&&b&&a.value===b.value&&a.rows.length===b.rows.length&&
  a.rows.every((card,i)=>card.id===b.rows[i]?.id&&card.value===b.rows[i]?.value));
}
export function orderedEquipmentSales(copy,spares,price){
 if(!copy)return [];
 return [copy,...spares.slice().sort((a,b)=>price(a)-price(b)||a.id-b.id)].map(c=>({id:c.id,value:price(c)})).filter(c=>c.value>0);
}
