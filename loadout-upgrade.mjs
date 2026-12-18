import {fleetView,shipRepairUntil,shipLogistics,charterCardUpgradeCost,MAX_CHARTER_LEVEL} from './fleet.mjs?v=0.1.189';

export function maxLoadoutUpgradeQuote(s,hullId,now=Date.now()){
 const fleet=s?.fleet;
 if(!fleet||!Number.isSafeInteger(hullId)||!Number.isSafeInteger(s.units)||s.units<0||
  fleet.orders?.[hullId]||shipRepairUntil(fleet,hullId,now)||shipLogistics(fleet,hullId,now)?.partyUntil)return null;
 const ship=fleetView(fleet).ships.find(x=>x.hull?.id===hullId);
 if(!ship)return null;
 const cards=new Map([ship.hull,...ship.crew,...ship.parts,...ship.crew.flatMap(c=>c.gearSlots)].filter(Boolean).map(c=>[c.id,c]));
 const crew=ship.crew.filter(c=>c.condition!=='dead');
 const seen=new Set(fleet.ships.flatMap(ship=>ship.cargo??[]));
 const rows=[ship.hull,...crew,...ship.parts,...crew.flatMap(c=>c.gearSlots)].flatMap(card=>{
  if(!card||seen.has(card.id)||card.lv>=MAX_CHARTER_LEVEL)return [];
  seen.add(card.id);return [{id:card.id,name:card.name,from:card.lv,to:card.lv,cost:0}];
 });
 // Every card's next step costs more than the prior one. Picking the cheapest
 // reachable step maximizes the count of bought levels for the current budget.
 let cost=0;
 for(;;){
  let best=null,step=Infinity;
  for(const row of rows){
   if(row.to>=MAX_CHARTER_LEVEL)continue;
   const next=charterCardUpgradeCost(fleet,cards.get(row.id),row.to);
   if(next<step){best=row;step=next;}
  }
  if(!best||cost+step>s.units)break;
  best.to++;best.cost+=step;cost+=step;
 }
 return {hullId,rows:rows.filter(row=>row.to>row.from),cost};
}

export function applyMaxLoadoutUpgrade(s,review,now=Date.now()){
 if(!Array.isArray(review?.rows))return false;
 const quote=maxLoadoutUpgradeQuote(s,review.hullId,now);
 if(!quote?.cost||quote.cost!==review.cost||quote.rows.length!==review.rows.length)return false;
 const fields=['id','from','to','cost'];
 if(quote.rows.some((row,i)=>!review.rows[i]||fields.some(key=>row[key]!==review.rows[i][key])))return false;
 const changes=quote.rows.map(row=>[s.fleet.items.find(item=>item.id===row.id),row.to]);
 if(changes.some(([item])=>!item))return false;
 s.units-=quote.cost;
 for(const [item,lv] of changes)item.lv=lv;
 return true;
}
