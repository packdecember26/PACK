// Account-scoped, server-timed Gem purchase benefit. Never saved in player data.
export const INSTANT_CONSTRUCTION_MS=86_400_000;
const isTime=x=>Number.isSafeInteger(x)&&x>=0;
export function createConstructionPerk(clock=()=>performance.now()){
 let receipt=null,validUntil=0,accountEpoch=0;
 return {
  reset(){receipt=null;validUntil=0;accountEpoch++;},
  request(){return {epoch:accountEpoch,started:clock()};},
  accept(req,data){
   if(req.epoch!==accountEpoch||!isTime(data?.server_now_ms))return false;
   const next=data.latest_paid_ms;
   if(!isTime(next)||next>data.server_now_ms)return false;
   if(receipt!==null&&next<receipt)return false;
   const deadline=req.started+Math.max(0,next+INSTANT_CONSTRUCTION_MS-data.server_now_ms);
   validUntil=next===receipt?Math.max(validUntil,deadline):deadline;
   receipt=next;
   return true;
  },
  remaining(){return Math.max(0,validUntil-clock());},
  paidAt(){return receipt;}
 };
}

// Existing installs finish when a purchase settles; an install started in that
// purchase window finishes at its start. This also reconciles installs on reload.
export function constructionReadyWithPurchase(readyAt,duration,paidAt){
 if(!isTime(readyAt)||!isTime(duration)||!isTime(paidAt)||readyAt<duration)return readyAt;
 const started=readyAt-duration;
 if(started>=paidAt+INSTANT_CONSTRUCTION_MS||readyAt<=paidAt)return readyAt;
 return Math.max(started,paidAt);
}
