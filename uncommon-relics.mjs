import {combatItemAbility} from './item-ability-scaling.mjs?v=0.1.189';
import {godItem} from './uncommon-item-effects.mjs?v=0.1.202';
import {grantHealing} from './celestial-fates.mjs?v=0.1.202';

export const RELEASE_RELICS=Object.freeze(['hush-nail','votive-salt','saints-thread']);
export function hushShieldBreak(b,from,to,emit){
 if(!b.releaseRelics||!from?.cur||!to?.cur||from.side===to.side||to.tempKind||
  !godItem(from,'hush-nail')||(from.hushReady??0)>b.timeMs)return false;
 const x=combatItemAbility(b,from,'hush-nail');
 from.hushReady=b.timeMs+x.cooldownMs;to.hushShieldUntil=Math.max(to.hushShieldUntil??0,b.timeMs+x.lockMs);
 emit(b,'hush-nail',from,to,0,{secondary:true});return true;
}
export function reduceProjectile(b,from,to,raw,emit){
 if(!b.releaseRelics||raw<=0||from.side===to.side||!godItem(to,'votive-salt')||(to.saltReady??0)>b.timeMs)return raw;
 const x=combatItemAbility(b,to,'votive-salt'),result=Math.max(1,Math.round(raw*(1-x.reduction)));
 to.saltReady=b.timeMs+x.cooldownMs;
 emit(b,'votive-salt',to,to,raw-result,{secondary:true});return result;
}
export function releaseSaintsThread(b,emit){
 if(!b.releaseRelics)return;
 for(const party of [b.a,b.e])for(const wearer of party){
  if(!wearer.cur||!godItem(wearer,'saints-thread')||(wearer.threadReady??0)>b.timeMs)continue;
  let ally=null,best=36*36;
  for(const f of party){
   if(f===wearer||!f.cur||f.tempKind||!(f.rootUntil>b.timeMs))continue;
   const dist=(f.x-wearer.x)**2+(f.y-wearer.y)**2;
   if(dist<=best&&(!ally||dist<best||f.id<ally.id)){ally=f;best=dist;}
  }
  if(!ally)continue;
  const x=combatItemAbility(b,wearer,'saints-thread');
  wearer.threadReady=b.timeMs+x.cooldownMs;ally.rootUntil=0;
  const amount=grantHealing(b,wearer,ally,Math.round(ally.hp*x.heal));
  emit(b,'saints-thread',wearer,ally,amount,{secondary:true,buff:true});
 }
}
