import {fleetCard,settleCarrierInstallations,settleMaracaParties,shipRepairUntil,starshipStatus,skipCarrierExpansion,skipCarrierStructureUpgrade} from './fleet.mjs?v=0.1.224';
import {tickFleetExpeditions} from './engine.mjs?v=0.1.224';
import {planetStructure} from './colonies.mjs?v=0.1.218';

export const TIME_SKIP_GEMS_PER_MINUTE=10;
export const CONSTRUCTION_SKIP_GEMS_PER_MINUTE=3;
export const timeSkipRate=kind=>kind==='install'||kind==='colony'?CONSTRUCTION_SKIP_GEMS_PER_MINUTE:TIME_SKIP_GEMS_PER_MINUTE;
export function timeSkipCost(readyAt,now=Date.now(),kind){
 if(!Number.isSafeInteger(now)||now<0||!Number.isSafeInteger(readyAt)||readyAt<=now)return 0;
 return timeSkipRate(kind)*Math.ceil((readyAt-now)/60000);
}
export function quoteTimeSkip(s,kind,id,slot,now=Date.now()){
 const f=s?.fleet;
 if(!f)return null;
 let readyAt,identity,title;
 if(kind==='expansion'){
  const job=f.carrier.expansionJob;
  if(!job)return null;
  readyAt=job.readyAt;identity=job.startedAt+':'+job.to;title='Carrier expansion';
 }else if(kind==='install'){
  const job=Number.isSafeInteger(id)&&id>=0?f.carrier.installations[id]:null;
  if(!job)return null;
  readyAt=job.readyAt;identity=job.cardId;title=(fleetCard(f,job.cardId)?.name??'Carrier structure')+' installation';
 }else if(kind==='structure'){
  const job=Number.isSafeInteger(id)&&id>=0?f.carrier.structureUpgradeJobs[id]:null;
  if(!job)return null;
  readyAt=job.readyAt;identity=job.startedAt+':'+job.from+':'+job.to+':'+job.cardId;
  title='Plot '+(id+1)+' upgrade to Lv '+job.to;
 }else if(kind==='colony'){
  const planet=s.colonies?.find(p=>p.id===id&&p.colonized);
  const plot=Number.isSafeInteger(slot)&&slot>=0?planet?.plots[slot]:null;
  if(!plot)return null;
  readyAt=plot.readyAt;identity=plot.key;title=(planetStructure(plot.key)?.name??'Colony structure')+' construction';
 }else if(['repair','party','passive'].includes(kind)){
  const ship=f.ships.find(x=>x.hull===id);
  if(!ship)return null;
  const name=ship.callSign??'Starship';
  if(kind==='repair'){
   readyAt=shipRepairUntil(f,id,now);identity=f.jumpStatus[id]?.failedAt;title=name+' repairs';
  }else if(kind==='party'){
   readyAt=ship.partyUntil;identity=ship.partyStacks??1;title=name+' crew party';
  }else{
   const order=f.orders[id],status=order&&starshipStatus(f,id,now);
   if(!status?.galaxy||!['exploring','battling','surveying'].includes(status.state))return null;
   readyAt=status.nextAt;identity=order.galaxy+':'+order.at;title=name+' next passive expedition';
  }
 }else return null;
 const cost=timeSkipCost(readyAt,now,kind);
 return cost?{kind,id,slot,readyAt,identity,title,cost}:null;
}
// Apply to a draft, then commit progress and any paid Gems together.
export function applyTimeSkip(s,expected,{now=Date.now(),paid=0,rng=Math.random}={}){
 if(!expected)return null;
 const {kind,id,slot}=expected;
 const q=quoteTimeSkip(s,kind,id,slot,now);
 if(!q||q.readyAt!==expected.readyAt||q.identity!==expected.identity||q.cost>expected.cost)return null;
 const earned=s.gems??0;
 if(!Number.isSafeInteger(earned)||earned<0||!Number.isSafeInteger(paid)||paid<0)return null;
 const earnedSpent=Math.min(earned,q.cost),paidSpent=q.cost-earnedSpent;
 if(paidSpent>paid)return null;
 const f=s.fleet;
 if(kind==='expansion'){
  if(!skipCarrierExpansion(f,f.carrier.expansionJob,now))return null;
 }else if(kind==='install'){
  f.carrier.installations[id].readyAt=now;
  if(!settleCarrierInstallations(f,now).includes(id))return null;
 }else if(kind==='structure'){
  if(!skipCarrierStructureUpgrade(f,id,f.carrier.structureUpgradeJobs[id],now))return null;
 }else if(kind==='colony'){
  const plot=s.colonies.find(p=>p.id===id).plots[slot];
  // Start production now, never award income from earlier construction time.
  delete plot.readyAt;plot.since=now;
 }else if(kind==='repair'){
  f.jumpStatus[id].repairUntil=0;
  if(f.orders[id])f.orders[id].at=Math.min(f.orders[id].at,now);
 }else if(kind==='party'){
  f.ships.find(x=>x.hull===id).partyUntil=now;
  if(!settleMaracaParties(f,now).includes(id))return null;
 }else if(kind==='passive'){
  f.orders[id].at-=q.readyAt-now;
  // Resolve one scheduled stop through exactly the ordinary settlement rules.
  tickFleetExpeditions(s,now,rng);
 }
 // Fleet completion can earn Gems via level-ups, so subtract from current balance.
 s.gems=(s.gems??0)-earnedSpent;
 return {...q,earnedSpent,paidSpent};
}
