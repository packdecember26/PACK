import {epicGodValues} from './epic-god-items.mjs?v=0.1.185';
import {activeBattleItemCopy} from './infinite-signatures.mjs?v=0.1.181';
import {hasItem} from './item-effects.mjs?v=0.1.188';
const hv=(f,key)=>hasItem(f,key)?epicGodValues(activeBattleItemCopy(f,key)??{slug:key,lv:1,r:3}):null;
const valid=f=>f?.cur>0&&!f.tempKind&&!f.crewRole&&!f.starship;
const allies=(b,f)=> (f.side===0?b.a:b.e).filter(valid);
const wounded=(xs)=>xs.filter(x=>x.cur<x.hp).sort((a,b)=>a.cur/a.hp-b.cur/b.hp||a.id-b.id);
const emitBuff=(emit,b,key,f,to,n)=>{if(n>0)emit(b,key,f,to,n,{buff:true});};
function barrier(b,key,f,to,power,field,emit){
 if(!to)return;
 const gain=Math.max(0,Math.round(to.hp*power)-(to[field]??0));
 if(gain){to[field]=(to[field]??0)+gain;emitBuff(emit,b,key,f,to,gain);}
}
export function epicRelicStart(b,emit){
 if(!b.epicGodItems)return;
 for(const f of [...b.a,...b.e].filter(valid)){
  const key='bastion-lens',v=hv(f,key);
  if(v)barrier(b,key,f,allies(b,f).filter(a=>a!==f).sort((a,b)=>b.hp-a.hp||a.id-b.id)[0],v.power,'celestialShield',emit);
 }
}
export function epicRelicHeal(b,f,to,emit){
 if(!b.epicGodItems||!valid(f)||!valid(to)||f===to||f.side!==to.side)return;
 const key='choir-needle',v=hv(f,key);
 if(v&&b.timeMs>=(f.choirNeedleAt??0)){
  const previous=to.celestialShield??0;
  barrier(b,key,f,to,v.power,'celestialShield',emit);
  if(to.celestialShield>previous)f.choirNeedleAt=b.timeMs+v.cooldown;
 }
}
export function epicRelicDeath(b,fallen,emit){
 if(!b.epicGodItems||fallen.tempKind||fallen.crewRole||fallen.starship)return;
 for(const f of allies(b,fallen)){
  const key='mourning-lantern',v=hv(f,key);if(!v||f.mourningLit)continue;
  f.mourningLit=true;
  const alive=allies(b,f),to=wounded(alive)[0]??f;
  barrier(b,key,f,to,v.power,'bonusHp',emit);
 }
}
export function epicRelicHit(b,f,to,damage,emit){
 if(!b.epicGodItems||!valid(f)||!valid(to)||damage<=0||!(to.ward>0))return;
 const key='severance-chisel',v=hv(f,key);
 if(!v||b.timeMs<(f.severanceAt??0))return;
 const cut=Math.min(to.ward,Math.max(1,Math.round(to.ward*v.power)));
 to.ward-=cut;f.severanceAt=b.timeMs+v.cooldown;
 emit(b,key,f,to,cut);
}
export function epicRelicTick(b,hooks){
 if(!b.epicGodItems)return;
 const {emit,heal,damage,targetable,distance}=hooks,at=b.timeMs;
 for(const f of [...b.a,...b.e].filter(valid)){
  const self=f.cur/f.hp;
  const key=hv(f,'amber-hour-key');
  const wait=Math.max(0,f.nextActAt-at);
  if(key&&!f.amberSpent&&self<=key.threshold&&wait>0){
   f.amberSpent=true;
   // Never shorten a stagger or turn it into an extra action.
   const old=f.nextActAt;
   f.nextActAt=Math.max(at,old-Math.round(wait*key.hasten));
   emitBuff(emit,b,'amber-hour-key',f,f,Math.max(0,old-f.nextActAt));
  }
  const mirror=hv(f,'quiet-orbit');
  if(mirror&&at>=(f.quietReadyAt??0)&&((f.rootUntil??0)>at||(f.staggerUntil??0)>at||f.skipActionBy)){
   f.rootUntil=Math.min(f.rootUntil??0,at);f.staggerUntil=Math.min(f.staggerUntil??0,at);f.skipActionBy=null;
   f.quietReadyAt=at+mirror.cooldown;emitBuff(emit,b,'quiet-orbit',f,f,1);
  }
  const reliquary=hv(f,'black-sun-reliquary');
  if(reliquary&&!f.blackSunSpent&&self<=reliquary.threshold){
   const amount=heal(b,f,f,Math.round(f.hp*reliquary.power));
   if(amount){f.blackSunSpent=true;emitBuff(emit,b,'black-sun-reliquary',f,f,amount);}
  }
  const moth=hv(f,'mothglass-brooch');
  if(moth&&at>=(f.mothReadyAt??moth.cooldown)){
   const to=wounded(allies(b,f).filter(x=>x!==f))[0];
   if(to){
    f.mothReadyAt=at+moth.cooldown;
    emitBuff(emit,b,'mothglass-brooch',f,to,heal(b,f,to,Math.round(to.hp*moth.power)));
   }
  }
  const carrion=hv(f,'carrion-astrolabe');
  if(carrion&&!f.carrionSpent&&at>=carrion.delay){
   const to=(f.side===0?b.e:b.a).filter(t=>targetable(t)&&distance(f,t)<=Math.round(carrion.range))
     .sort((a,b)=>distance(f,a)-distance(f,b)||a.id-b.id)[0];
   if(to){f.carrionSpent=true;damage(f,to,Math.round(f.atk*carrion.power),'carrion-astrolabe');}
  }
 }
}
