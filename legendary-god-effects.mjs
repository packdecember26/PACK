import {legendaryGodValues} from './legendary-god-items.mjs?v=0.1.186';
import {activeBattleItemCopy} from './infinite-signatures.mjs?v=0.1.189';
import {hasItem} from './item-effects.mjs?v=0.1.189';

const values=(f,slug)=>hasItem(f,slug)?legendaryGodValues(activeBattleItemCopy(f,slug)??{slug,lv:1,r:4}):null;
const valid=f=>f?.cur>0&&!f.tempKind&&!f.twinOf&&!f.crewRole&&!f.starship;
const party=(b,side)=>(side===0?b.a:b.e).filter(valid);
const wounded=fs=>fs.filter(f=>f.cur<f.hp).sort((a,b)=>a.cur/a.hp-b.cur/b.hp||a.id-b.id);
const all=(b)=>[...party(b,0),...party(b,1)];
const gain=(b,key,f,to,n,emit)=>{if(n>0)emit(b,key,f,to,n,{buff:true});};
const haste=(f,now,fraction)=>{
 const wait=Math.max(0,(f.nextActAt??now)-now), saved=Math.round(wait*fraction);
 if(saved>0)f.nextActAt-=saved;
 return saved;
};
function armor(b,key,f,to,power,emit){
 if(!to)return;
 const prior=to.ward??0;
 const extra=Math.max(0,Math.round(to.hp*power)-prior);
 if(extra){to.ward=prior+extra;gain(b,key,f,to,extra,emit);}
}
const strongest=(fs,key)=>fs.flatMap(f=>{
 const v=values(f,key);return v?[{f,v}]:[];
}).sort((a,b)=>b.v.power-a.v.power||a.f.id-b.f.id)[0];

export function legendaryRelicStart(b,emit){
 if(!b.legendaryGodItems)return;
 for(const f of all(b)){
  const key='gilded-aegis',v=values(f,key);
  if(v)armor(b,key,f,party(b,f.side).filter(a=>a!==f).sort((a,b)=>a.hp-b.hp||a.id-b.id)[0],v.power,emit);
 }
}
export function legendaryRelicHeal(b,from,to,amount,{emit,heal}){
 if(!b.legendaryGodItems||!valid(from)||!valid(to)||from===to||from.side!==to.side||!(amount>0))return;
 const at=b.timeMs;
 {
  const key='aureole-spindle',v=values(to,key);
  if(v&&at>=(to.aureoleReadyAt??0)){
   const saved=haste(from,at,v.power);
   if(saved){to.aureoleReadyAt=at+v.cooldown;gain(b,key,to,from,saved,emit);}
  }
 }
 {
  const key='chalice-of-noon',v=values(from,key);
  if(v&&from.cur<from.hp&&at>=(from.noonChaliceAt??0)){
   from.noonChaliceAt=at+v.cooldown;
   const restored=heal(b,from,from,Math.round(amount*v.power));
   if(restored>0)gain(b,key,from,from,restored,emit);
   else from.noonChaliceAt=at;
  }
 }
}
export function legendaryRelicDeath(b,fallen,{emit,heal}){
 if(!b.legendaryGodItems||fallen.tempKind||fallen.twinOf||fallen.crewRole||fallen.starship||fallen.cur>0)return;
 const own=fallen.side,foe=1-own; if(own!==0&&own!==1)return;
 const first=((b.legendaryFallSeen??=new Set()));
 if(first.has(own))return;
 first.add(own);
 const survivors=party(b,own);
 {
  const key='last-oath',source=strongest(survivors,key);
  if(source)for(const ally of survivors){
   const saved=haste(ally,b.timeMs,source.v.power);
   gain(b,key,source.f,ally,saved,emit);
  }
 }
 {
  const key='widows-scepter',others=party(b,foe),source=strongest(others,key);
  if(source){
   const ally=wounded(others.filter(a=>a!==source.f))[0];
   if(ally)gain(b,key,source.f,ally,heal(b,source.f,ally,Math.round(ally.hp*source.v.power)),emit);
  }
 }
}
export function legendaryRelicTick(b,{emit,damage,targetable,distance}){
 if(!b.legendaryGodItems)return;
 const at=b.timeMs;
 for(const f of all(b)){
  if(!valid(f))continue;
  const foes=()=>party(b,1-f.side).filter(targetable);
  {
   const key='crown-of-ash',v=values(f,key);
   if(v&&!f.crownAshSpent&&f.cur<=f.hp*v.threshold){
    f.crownAshSpent=true;armor(b,key,f,f,v.power,emit);
   }
  }
  {
   const key='saintbreaker-seal',v=values(f,key);
   if(v&&at>=(f.saintbreakerAt??v.cooldown)){
    // Shared recipient recovery window prevents duplicate seals from maintaining a lock.
    const to=foes().filter(e=>at>=(e.saintbreakerRecoveryAt??0)&&at>=(e.sacrilegeUntil??0))
     .sort((a,b)=>a.cur/a.hp-b.cur/b.hp||a.id-b.id)[0];
    if(to){
     to.sacrilegeUntil=at+v.duration;to.saintbreakerRecoveryAt=at+v.duration+4000;
     f.saintbreakerAt=at+v.cooldown;emit(b,key,f,to,0,{buff:true});
    }
   }
  }
  {
   const key='eclipsing-orrery',v=values(f,key);
   if(v&&at>=(f.eclipsingOrreryAt??v.cooldown)){
    const to=foes().filter(e=>e.ward>=1&&distance(f,e)<=v.range)
     .sort((a,b)=>b.ward-a.ward||a.id-b.id)[0];
    if(to){
     const cut=Math.min(to.ward,Math.max(1,Math.round(to.ward*v.power)));
     to.ward-=cut;f.eclipsingOrreryAt=at+v.cooldown;emit(b,key,f,to,cut,{buff:true});
    }
   }
  }
  {
   const key='iron-psalm',v=values(f,key);
   if(v&&!f.ironPsalmSpent&&at>=v.delay){
    const targets=foes().filter(e=>distance(f,e)<=v.range).sort((a,b)=>distance(f,a)-distance(f,b)||a.id-b.id).slice(0,v.targets);
    if(targets.length){
     f.ironPsalmSpent=true;
     for(const to of targets)if(valid(f)&&valid(to)&&targetable(to))damage(f,to,Math.max(1,Math.round(f.atk*v.power)),key);
    }
   }
  }
 }
}
