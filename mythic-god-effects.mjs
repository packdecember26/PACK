import {mythicGodValues} from './mythic-god-items.mjs?v=0.1.187';
import {activeBattleItemCopy} from './infinite-signatures.mjs?v=0.1.189';
import {hasItem} from './item-effects.mjs?v=0.1.202';
const v=(f,key)=>hasItem(f,key)?mythicGodValues(activeBattleItemCopy(f,key)??{slug:key,lv:1,r:5}):null;
const valid=f=>f?.cur>0&&!f.tempKind&&f.twinOf==null&&!f.crewRole&&!f.starship;
const party=(b,side)=>(side===0?b.a:b.e).filter(valid);
const low=(a,b)=>a.cur/a.hp-b.cur/b.hp||a.id-b.id;
const notify=(emit,b,key,from,to,value)=>emit(b,key,from,to,value,{buff:true});
function topUp(b,key,from,to,field,goal,emit){
 const extra=Math.max(0,Math.round(goal)-(to[field]??0));
 if(extra){to[field]=(to[field]??0)+extra;notify(emit,b,key,from,to,extra);}
 return extra;
}
export function mythicRelicStart(b,emit){
 if(!b.mythicGodItems)return;
 for(const f of [...party(b,0),...party(b,1)]){
  const key='mirror-of-marrow',stats=v(f,key);
  if(stats)topUp(b,key,f,f,'bonusHp',f.hp*stats.power,emit);
 }
}
export function mythicRelicHeal(b,from,to,amount,emit){
 if(!b.mythicGodItems||!valid(from)||!valid(to)||from===to||from.side!==to.side||!(amount>0))return;
 for(const [key,owner,recipient,field] of [['scarlet-rosary',from,to,'ward'],['blood-vow',to,from,'bonusHp']]){
  const stats=v(owner,key),clock=key+'Ready';
  if(!stats||b.timeMs<(owner[clock]??0))continue;
  if(topUp(b,key,owner,recipient,field,Math.min(recipient.hp*stats.cap,(recipient[field]??0)+amount*stats.power),emit))
   owner[clock]=b.timeMs+stats.cooldown;
 }
}
export function mythicRelicDeath(b,fallen,emit){
 if(!b.mythicGodItems||fallen.cur>0||fallen.tempKind||fallen.twinOf!=null||fallen.crewRole||fallen.starship)return;
 const key='black-rose-vessel',stats=v(fallen,key);
 if(!stats)return;
 const spent=b.blackRoseSpent??=new Set();
 const to=party(b,fallen.side).sort(low)[0];
 if(to&&!spent.has(fallen.side)){
  spent.add(fallen.side);topUp(b,key,fallen,to,'bonusHp',to.hp*stats.power,emit);
 }
}
export function mythicRelicTick(b,{emit,heal,damage,targetable,distance}){
 if(!b.mythicGodItems)return;
 const at=b.timeMs;
 for(const f of [...party(b,0),...party(b,1)]){
  if(!valid(f))continue;
  const foes=(r)=>party(b,1-f.side).filter(e=>targetable(e)&&distance(f,e)<=r);
  {
   const key='second-heart',stats=v(f,key);
   if(stats&&!f.secondHeartSpent&&f.cur<=f.hp*stats.threshold&&f.ward>=1){
    const n=heal(b,f,f,Math.round(f.ward*stats.power));
    if(n){f.ward=Math.max(0,f.ward-n);f.secondHeartSpent=true;notify(emit,b,key,f,f,n);}
   }
  }
  {
   const key='mourning-bell',stats=v(f,key);
   if(stats&&!f.mourningBellSpent&&at>=stats.delay){
    const to=party(b,f.side).filter(a=>a!==f&&a.nextActAt>at&&distance(f,a)<=stats.range).sort((a,b)=>b.nextActAt-a.nextActAt||a.id-b.id)[0];
    if(to){
     const n=Math.round((to.nextActAt-at)*stats.power);
     if(n>0){f.mourningBellSpent=true;to.nextActAt-=n;notify(emit,b,key,f,to,n);}
    }
   }
  }
  for(const [key,spent] of [['scarlet-meridian','scarletMeridianSpent'],['red-lancet','redLancetSpent']]){
   const stats=v(f,key);
   if(!stats||f[spent]||at<(stats.delay??0))continue;
   const nearby=foes(stats.range);
   const to=key==='red-lancet'?nearby.filter(e=>e.cur<=e.hp*stats.threshold).sort(low)[0]:nearby.sort((a,b)=>b.cur-a.cur||a.id-b.id)[0];
   if(to){f[spent]=true;damage(f,to,Math.max(1,Math.round(f.atk*stats.power)),key);}
  }
  const key='silence-fork',stats=v(f,key);
  if(stats&&at>=(f.silenceForkAt??stats.cooldown)){
   const to=foes(stats.range).filter(e=>at>=Math.max(e.staggerUntil??0,e.silenceForkRecovery??0)).sort((a,b)=>distance(f,a)-distance(f,b)||a.id-b.id)[0];
   if(to){f.silenceForkAt=at+stats.cooldown;to.staggerAt=at;to.staggerUntil=at+stats.duration;to.silenceForkRecovery=to.staggerUntil+4500;notify(emit,b,key,f,to,0);}
  }
 }
}
