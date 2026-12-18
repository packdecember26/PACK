import {activeBattleItemCopy} from './infinite-signatures.mjs?v=0.1.160';
import {graveCandleCount} from './god-item-additions.mjs?v=0.1.185';
// Uncommon God Fate item rules live only on runtime fighters and battle state.
import {hasItem,targetable} from './item-effects.mjs?v=0.1.185';
import {grantHealing} from './celestial-fates.mjs?v=0.1.175';

export const UNCOMMON_ITEMS=Object.freeze({
 wax:'sun-wax',muleta:'decorated-muleta',candles:'grave-candles',arrow:'godsteel-arrowhead',knell:'tongueless-knell',blindfold:'ashen-blindfold'
});
const {wax,muleta,candles,arrow,knell,blindfold}=UNCOMMON_ITEMS;
import {combatItemAbility} from './item-ability-scaling.mjs?v=0.1.175';
const side=(b,f)=>f.side===0?b.a:b.e;
const enemySide=(b,f)=>f.side===0?b.e:b.a;
export const godItem=(f,slug)=>Boolean(f&&!f.tempKind&&!f.crewRole&&!f.starship&&!f.charterEnemy&&hasItem(f,slug));
export const isBlinded=(b,f)=>(f.sunWaxBlindUntil??0)>b.timeMs;
export function uncommonHeal(b,from,to){
 if(from.cur&&from!==to&&from.side===to.side&&godItem(from,wax)&&!to.tempKind)to.sunWaxOwner=from.id;
}
export function uncommonAttack(b,from,to,emit,{lock=true}={}){
 if(lock&&godItem(from,blindfold)&&!to.tempKind){
  const current=enemySide(b,from).find(f=>f.id===from.ashenTarget&&f.cur>0);
  if(!current){from.ashenTarget=to.id;from.ashenBurn=null;from.ashenBurnDone=false;}
 }
 if(to.sunWaxOwner==null||from.side===to.side||from.tempKind)return;
 const owner=side(b,to).find(f=>f.id===to.sunWaxOwner);
 delete to.sunWaxOwner;
 if(!owner)return;
 from.sunWaxBlindUntil=Math.max(from.sunWaxBlindUntil??0,b.timeMs+combatItemAbility(b,owner,wax).blindMs);
 emit(b,'sun-wax-blind',owner,from,0);
}
export function tryMuleta(b,wearer,attacker,emit){
 if(!godItem(wearer,muleta)||(wearer.muletaReady??0)>b.timeMs)return false;
 const effect=combatItemAbility(b,wearer,muleta);
 wearer.muletaReady=b.timeMs+effect.cooldownMs;wearer.muletaBoostUntil=b.timeMs+effect.durationMs;wearer.muletaBoost=effect.boost;
 emit(b,'muleta-evade',wearer,attacker,0);
 return true;
}
export const muletaBonus=(elapsed,f)=>(f.muletaBoostUntil??0)>elapsed ? (f.muletaBoost??.20) : 0;
export const useArrowhead=f=>godItem(f,arrow);
export function lockedTarget(b,from,visible=(a,t)=>targetable(t)){
 if(!godItem(from,blindfold)||from.ashenTarget==null)return undefined;
 // undefined: lock released. null: still alive but temporarily untargetable.
 const target=enemySide(b,from).find(f=>f.id===from.ashenTarget&&f.cur>0);
 return target?visible(from,target)?target:null:undefined;
}
export function uncommonHit(b,from,to,raw,damage,emit){
 if(raw<=0)return;
 if(godItem(from,knell)&&to.tempKind==='afterimage'){
  const owner=side(b,to).find(f=>f.id===to.tempOwner&&f.cur>0);
  if(owner)damage(from,owner,raw*combatItemAbility(b,from,knell).echo,'knell-echo');
 }
 if(godItem(from,blindfold)&&!to.tempKind&&!from.ashenBurnDone&&from.ashenTarget===to.id&&to.cur>0){
  const effect=combatItemAbility(b,from,blindfold);
  from.ashenBurnDone=true;from.ashenBurn={target:to,damage:Math.max(1,Math.floor(from.atk*effect.burn)),after:(from.ashenActions??0)+effect.delay};
  emit(b,'ashen-brand',from,to,0);
 }
}
export function uncommonAction(b,from,damage){
 const burn=from.ashenBurn;
 if(burn&&from.ashenActions>=burn.after){
  from.ashenBurn=null;
  if(burn.target.cur>0)damage(from,burn.target,burn.damage,'ashen-burn');
 }
}
const candleCount=f=>graveCandleCount(activeBattleItemCopy(f,candles)?.lv);
const spots=[[0,0],[-9,0],[9,0],[0,9]],candleRadius=7,candleCap=32;
export function uncommonDeath(b,fallen,emit){
 if(fallen.tempKind)return;
 for(const from of [...b.a,...b.e])if(from.cur&&godItem(from,candles)){
  for(const [dx,dy] of spots.slice(0,candleCount(from))){
   b.zones.push({owner:from.id,side:from.side,kind:'grave-candle',x:Math.max(8,Math.min(92,fallen.x+dx)),y:Math.max(8,Math.min(92,fallen.y+dy)),radius:candleRadius,until:Infinity});
  }
  emit(b,'grave-candle-spawn',from,fallen,0);
 }
 const previous=b.zones.filter(z=>z.kind==='grave-candle');
 if(previous.length>candleCap){
  const old=new Set(previous.slice(0,previous.length-candleCap));b.zones=b.zones.filter(z=>!old.has(z));
 }
}
export function pulseGraveCandles(b,emit){
 if(!b.zones.some(z=>z.kind==='grave-candle'))return;
 const fighters=[...b.a,...b.e].filter(f=>f.cur&&!f.tempKind);
 const spent=new Set();
 for(const z of b.zones){
  if(z.kind!=='grave-candle')continue;
  const owner=(z.side===0?b.a:b.e).find(f=>f.id===z.owner);
  if(!owner)continue;
  const nearest=fighters.filter(f=>f.side!==z.side||f.cur<f.hp)
   .map(f=>({f,d:Math.hypot(z.x-f.x,z.y-f.y)})).filter(o=>o.d<=z.radius)
   .sort((a,c)=>a.d-c.d||a.f.id-c.f.id);
  for(const {f} of nearest){
   if(f.side===z.side){
    const amount=grantHealing(b,owner,f,Math.floor(f.hp*.5));
    if(!amount)continue;
    emit(b,'grave-candle-heal',owner,f,amount);
   }else{
    f.rootUntil=Math.max(f.rootUntil??0,b.timeMs+2000);emit(b,'grave-candle-root',owner,f,0);
   }
   spent.add(z);break;
  }
 }
 if(spent.size)b.zones=b.zones.filter(z=>!spent.has(z));
}
