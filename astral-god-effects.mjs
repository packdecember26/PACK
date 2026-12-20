import {astralGodValues} from './astral-god-items.mjs?v=0.1.188';
import {activeBattleItemCopy} from './infinite-signatures.mjs?v=0.1.189';
import {hasItem} from './item-effects.mjs?v=0.1.202';
const get=(f,key)=>hasItem(f,key)?astralGodValues(activeBattleItemCopy(f,key)??{slug:key,lv:1}):null;
const live=f=>f?.cur>0&&!f.tempKind&&f.twinOf==null&&!f.crewRole&&!f.starship;
const sideOf=(b,f)=>(f.side===0?b.a:b.e).filter(live);
const enemy=(b,f)=>(f.side===0?b.e:b.a).filter(live);
const low=(a,b)=>a.cur/a.hp-b.cur/b.hp||a.id-b.id;
const offense=(a,b)=>b.atk-a.atk||a.id-b.id;
const armor=(a,b)=>(b.ward??0)-(a.ward??0)||a.id-b.id;
const hasDebuff=(f,t)=>(f.rootUntil??0)>t||(f.staggerUntil??0)>t;
const cleanse=(f,t)=>{f.rootUntil=Math.min(f.rootUntil??0,t);f.staggerUntil=Math.min(f.staggerUntil??0,t);};
const announce=(h,b,key,f,e,n)=>h.emit(b,key,f,e,n,{buff:true});
const taggedHeal=(h,b,key,f,e,n)=>{const gain=h.heal(b,f,e,Math.round(n));if(gain>0)announce(h,b,key,f,e,gain);return gain;};
function raise(h,b,key,f,to,field,goal){
 if(!to)return 0;
 const n=Math.max(0,Math.round(goal)-(to[field]??0));
 if(n){to[field]=(to[field]??0)+n;announce(h,b,key,f,to,n);}
 return n;
}
function haste(f,t,p){
 const saved=Math.round(Math.max(0,(f.nextActAt??t)-t)*p);
 if(saved>0)f.nextActAt-=saved;
 return saved;
}
const once=(b,key,side)=>{
 const k=key+':'+side,used=b.astralOnce??=new Set();
 if(used.has(k))return false;
 used.add(k);return true;
};
const ready=(f,key,t,initial=0)=>t>=(f.astralClocks?.[key]??initial);
const next=(f,key,t)=>{(f.astralClocks??={})[key]=t;};
const disarm=(f,at,duration)=>{
 f.disarmUntil=Math.max(f.disarmUntil??0,at+duration);
 f.astralDisarmRecovery=f.disarmUntil+4600;
};
export function astralStart(b,emit){
 if(!b.astralGodItems)return;
 for(const f of [...b.a,...b.e].filter(live)){
  const key='twin-lunar-spindle',v=get(f,key);
  if(v){
   const team=sideOf(b,f),lo=team.slice().sort((a,b)=>a.hp-b.hp||a.id-b.id)[0],hi=team.slice().sort((a,b)=>b.hp-a.hp||a.id-b.id)[0];
   raise({emit},b,key,f,lo,'ward',lo.hp*v.power);
   raise({emit},b,key,f,hi,'bonusHp',hi.hp*v.alt);
  }
 }
}
export function astralHeal(b,from,to,amount,h){
 if(!b.astralGodItems||b.astralSharingHeal||!live(from)||!live(to)||from===to||from.side!==to.side||!(amount>0))return;
 const at=b.timeMs;
 {
  const key='chalice-of-orbit',v=get(from,key);
  if(v&&ready(from,key,at)){
   const other=sideOf(b,from).filter(f=>f!==from&&f!==to).sort(low)[0];
   if(other&&raise(h,b,key,from,other,'ward',Math.min(other.hp*v.cap,(other.ward??0)+amount*v.power)))next(from,key,at+v.cooldown);
  }
 }
 {
  const key='pearl-crescent',v=get(to,key);
  if(v&&to.cur<=to.hp*v.threshold&&ready(to,key,at)){
   const a=haste(from,at,v.power),c=haste(to,at,v.power);
   if(a+c){next(to,key,at+v.cooldown);if(a)announce(h,b,key,to,from,a);if(c)announce(h,b,key,to,to,c);}
  }
 }
 {
  const key='ungiven-universe',v=get(to,key);
  if(v&&ready(to,key,at)){
   const rest=sideOf(b,to).filter(f=>f!==to&&f!==from&&f.cur<f.hp);
   if(rest.length){
    b.astralSharingHeal=true;
    try {if(rest.map(f=>taggedHeal(h,b,key,to,f,amount*v.power)).some(Boolean))next(to,key,at+v.cooldown);}
    finally{b.astralSharingHeal=false;}
   }
  }
 }
}
export function astralDeath(b,fallen,h){
 if(!b.astralGodItems||fallen.cur>0||fallen.tempKind||fallen.twinOf!=null||fallen.crewRole||fallen.starship)return;
 const own=sideOf(b,fallen),foes=enemy(b,fallen),side=fallen.side,at=b.timeMs;
 {
  const key='starwake-lantern';
  if(!b.astralFirstFalls?.has(side)){
   (b.astralFirstFalls??=new Set()).add(side);
   const holder=own.concat(fallen).map(f=>({f,v:get(f,key)})).filter(x=>x.v).sort((a,b)=>b.v.power-a.v.power||a.f.id-b.f.id)[0];
   if(holder){
    // A dead wearer cannot be a healing source.
    const source=live(holder.f)?holder.f:own[0];
    if(source)for(const f of own)taggedHeal(h,b,key,source,f,(f.hp-f.cur)*holder.v.power);
   }
   const circuit='void-circuit',owner=foes.map(f=>({f,v:get(f,circuit)})).filter(x=>x.v).sort((a,b)=>b.v.power-a.v.power||a.f.id-b.f.id)[0];
   if(owner){
    taggedHeal(h,b,circuit,owner.f,owner.f,owner.f.hp*owner.v.power);
    const target=own.filter(f=>h.targetable(f)&&at>=(f.astralDisarmRecovery??0)).sort(offense)[0];
    if(target){disarm(target,at,owner.v.duration);announce(h,b,circuit,owner.f,target,0);}
   }
  }
 }
 const key='ivory-eclipse',v=get(fallen,key),near=own.filter(f=>v&&h.distance(f,fallen)<=v.range);
 if(near.length&&once(b,key,side))for(const f of near){cleanse(f,at);raise(h,b,key,fallen,f,'bonusHp',f.hp*v.power);}
}
export function astralTick(b,h){
 if(!b.astralGodItems)return;
 const at=b.timeMs;
 for(const f of [...b.a,...b.e].filter(live)){
  if(!live(f))continue;
  const team=()=>sideOf(b,f),near=r=>enemy(b,f).filter(e=>h.targetable(e)&&h.distance(f,e)<=r);
  const strike=(key,to,raw)=>{if(live(f)&&live(to)&&h.targetable(to))h.damage(f,to,Math.max(1,Math.round(raw)),key);};
  {
   const key='northstar-compass',v=get(f,key);
   if(v&&ready(f,key,at,v.cooldown)){
    const ally=team().filter(x=>x!==f&&x.cur<x.hp).sort(low)[0];
    if(f.cur<f.hp||ally){
     const gained=taggedHeal(h,b,key,f,f,f.hp*v.power)+(ally?taggedHeal(h,b,key,f,ally,ally.hp*v.power):0);
     if(gained)next(f,key,at+v.cooldown);
    }
   }
  }
  {
   const key='moon-of-glass',v=get(f,key);
   if(v&&ready(f,key,at)){
    const to=team().filter(a=>hasDebuff(a,at)&&h.distance(f,a)<=v.range).sort(low)[0];
    if(to){cleanse(to,at);next(f,key,at+v.cooldown);announce(h,b,key,f,to,haste(to,at,v.power));}
   }
  }
  {
   const key='eclipse-tripod',v=get(f,key);
   if(v&&ready(f,key,at,v.cooldown)){
    const to=near(v.range).filter(e=>e.ward>=1).sort(armor)[0];
    if(to){
     const n=Math.min(Math.round(to.ward*v.power),Math.max(0,Math.round(f.hp*v.cap)-(f.ward??0)));
     if(n>0){to.ward-=n;f.ward=(f.ward??0)+n;next(f,key,at+v.cooldown);announce(h,b,key,f,to,n);}
    }
   }
  }
  {
   const key='sky-sextant',v=get(f,key);
   if(v&&ready(f,key,at,v.cooldown)){
    const to=near(v.range).filter(e=>at>=Math.max(e.disarmUntil??0,e.astralDisarmRecovery??0)).sort(offense)[0];
    if(to){disarm(to,at,v.duration);next(f,key,at+v.cooldown);announce(h,b,key,f,to,0);}
   }
  }
  {
   const key='deadstar-balance',v=get(f,key);
   if(v&&!f.astralDeadstar&&at>=v.delay){
    const to=near(v.range).filter(e=>e.cur<=e.hp*v.threshold).sort(low)[0];
    if(to){f.astralDeadstar=true;strike(key,to,f.atk*v.power);}
   }
  }
  {
   const key='last-hourglass',v=get(f,key);
   if(v&&!f.astralHourglass&&f.cur<=f.hp*v.threshold){
    if(taggedHeal(h,b,key,f,f,f.hp*v.power)){f.astralHourglass=true;const n=haste(f,at,v.alt);if(n)announce(h,b,key,f,f,n);}
   }
  }
  {
   const key='fracture-stone',v=get(f,key);
   if(v&&ready(f,key,at,v.cooldown)&&f.ward>0){
    const to=team().filter(a=>a!==f&&(a.ward??0)<a.hp*v.cap).sort(low)[0];
    if(to){
     const n=raise(h,b,key,f,to,'ward',Math.min(to.hp*v.cap,(to.ward??0)+f.ward*v.power));
     if(n){f.ward-=n;next(f,key,at+v.cooldown);}
    }
   }
  }
  {
   const key='thorns-of-absence',v=get(f,key);
   if(v&&f.staggerUntil>at&&at>=(f.astralReflectLock??0)&&ready(f,key,at)){
    const to=near(v.range).filter(e=>at>=(e.astralReflectLock??0)&&at>=(e.staggerUntil??0)).sort((a,b)=>h.distance(f,b)-h.distance(f,a)||a.id-b.id)[0];
    if(to){to.staggerAt=at;to.staggerUntil=at+v.duration;to.astralReflectLock=at+v.duration+4000;next(f,key,at+v.cooldown);announce(h,b,key,f,to,0);}
   }
  }
  {
   const key='deathless-bell',v=get(f,key);
   if(v&&!f.astralBell&&at>=v.delay&&(f.bonusHp??0)>0){
    const to=near(v.range).sort((a,b)=>h.distance(f,a)-h.distance(f,b)||a.id-b.id)[0];
    const n=Math.min(Math.round((f.bonusHp??0)*v.power),Math.round(f.atk*v.cap));
    if(to&&n>0){f.astralBell=true;f.bonusHp-=n;strike(key,to,n);}
   }
  }
  {
   const key='teardrop-of-dawn',v=get(f,key);
   if(v){
    const allies=team();
    if(allies.length&&allies.reduce((sum,a)=>sum+a.cur/a.hp,0)/allies.length<=v.threshold&&once(b,key,f.side))
     for(const a of allies)raise(h,b,key,f,a,'bonusHp',a.hp*v.power);
   }
  }
  {
   const key='unwritten-reliquary',v=get(f,key);
   if(v&&!f.astralUnwritten&&at>=v.delay){
    const options=near(v.range);
    if(options.length){
     f.astralUnwritten=true;
     for(const to of new Set([options.slice().sort(armor)[0],options.slice().sort(offense)[0]]))strike(key,to,f.atk*v.power);
    }
   }
  }
 }
}
