import {bountyPosterExpiries,charterBoostExpiry,fleetItem,MAX_CHARTER_LEVEL} from './fleet.mjs?v=0.1.174';

// Same per-copy, multiplicative discounts as Charter's upgrade quote.
export function charterUpgradeDiscountPercent(row,kind){
 if(!row||row.condition==='dead'||!['ship','crew'].includes(kind))return 0;
 const normal=row.upgradeDiscountUses??0,supernova=row.supernovaUses??0,dust=row.dustUses??0;
 const rate=kind==='ship'?.8**normal:.9**normal*.8**supernova*.6**dust;
 return Math.min(99.99,Math.round((1-rate)*10000)/100);
}
export function charterDiscountTargets(f,kind){
 if(!['ship','crew'].includes(kind))return [];
 return f.items.flatMap(row=>{
  if(!(row.upgradeDiscountUses||row.supernovaUses||row.dustUses)||row.condition==='dead')return [];
  const card=fleetItem(row.key,row.id,row.lv,row.citadel,row.ascension,row.packBoost);
  if(card?.kind!==kind)return [];
  const percent=charterUpgradeDiscountPercent(row,kind);
  return percent>0?[{card,percent}]:[];
 }).sort((a,b)=>b.percent-a.percent||a.card.name.localeCompare(b.card.name)||a.card.id-b.card.id);
}

export function packConsumableBonuses(f,now=Date.now()){
 const timed=[],expiries=bountyPosterExpiries(f,now),posters=expiries.length;
 const flag=charterBoostExpiry(f,'black-flag',now);
 if(posters)timed.push({key:'bounty',label:'Bounty Posters',detail:'+'+posters*100+'% Bandit Units · '+posters+(posters===1?' stack':' stacks'),
  next:expiries[0],last:expiries.at(-1)});
 for(const [key,label,detail] of [
  ['starship-coupon','Starship Coupon','2× starship drop weight · +10% stats on new pulls'],
  ['nightclub-stamp','Nightclub Stamp','2× crew drop weight · +10% stats on new pulls'],
  ['black-flag','Black Flag','2× Bandit encounters · 1.5× Charter win Units']
 ]){
  const until=charterBoostExpiry(f,key,now);
  if(until)timed.push({key,label,detail,next:until,last:until});
 }
 const parties=f.ships.filter(ship=>ship.partyUntil>now);
 const ids=new Map(f.items.map(row=>[row.id,row]));
 if(parties.length){
  let levels=0;const ends=[];
  for(const ship of parties){
   ends.push(ship.partyUntil);
   for(const id of ship.crew){
    const crew=ids.get(id);
    if(crew&&crew.condition!=='dead')levels+=Math.min(MAX_CHARTER_LEVEL-(crew.lv??1),ship.partyStacks??1);
   }
  }
  timed.push({key:'parties',label:'Maraca parties',detail:(levels?'+'+levels+' total crew '+(levels===1?'level':'levels')+' pending':'No crew levels pending')+' · '+parties.length+(parties.length===1?' ship':' ships'),
   next:Math.min(...ends),last:Math.max(...ends)});
 }
 const dealt={crew:{count:0,min:100,max:0},ship:{count:0,min:100,max:0}};
 for(const row of f.items){
  if(!(row.upgradeDiscountUses||row.supernovaUses||row.dustUses)||row.condition==='dead')continue;
  const kind=fleetItem(row.key,null)?.kind;
  const percent=charterUpgradeDiscountPercent(row,kind);
  if(percent<=0)continue;
  const info=dealt[kind];info.count++;info.min=Math.min(info.min,percent);info.max=Math.max(info.max,percent);
 }
 const discounts=Object.entries(dealt).filter(([,d])=>d.count).map(([key,d])=>({...d,key,label:key==='crew'?'Crew upgrades':'Starship upgrades'}));
 return {timed,discounts,banditWin:(1+posters)*(flag?1.5:1),banditElimination:1+posters};
}
