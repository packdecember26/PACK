import {goddessNumber as g} from './ability-values.mjs?v=0.1.160';
import {signatureValue as sv} from './signature-scaling.mjs?v=0.1.189';
// Named signatures are independent of card rarity upgrades. All summons are combat-only.
export const CELESTIAL_TEXT=Object.freeze({
 Splitter:'Opens a flashing tear at the center for 10s at the start of battle. Inside, allies deal double damage and heal for twice as much. Enemies deal half damage and receive half healing.',
 Tome:'At match start, roots one enemy until Tome dies or an enemy falls. The rooted enemy can still act.',
 Fade:'After attacking, turns invisible for up to 2.5s, moves 35% faster, and leaves a targetable afterimage for 5s. Up to 3 afterimages.',
 Hex:'When attacked, pushes her attacker toward the wall behind them and dashes along that line, dealing 250% attack to enemies in her path. 20s cooldown.',
 Divinity:'On a successful block, traces a ricocheting beam through enemies and off the arena walls. Enemies in the beam take damage and allies gain armor. Both effects fade over 5s. 20s cooldown.',
 Frontline:'When any Fate falls, plants a banner for 10s. Allies gain a shield worth 50% max HP; enemies move 40% slower anywhere in the arena.',
 Moonlife:'While she lives, allied attacks heal the attacker for 50% of damage dealt plus 50% of Moonlife’s healing. Excess healing adds up to 50% max HP as overhealth.',
 Soulsword:'After an attack, summons a 50%-strength astral copy of the target for 5s. Up to 3 copies per Soulsword, even of the same Fate.',
 Horizon:'Fires small projectiles at up to 3 enemies at once and picks one to stun for 1.5s on hit. While she lives, stunned enemies cannot receive healing.'
});
export const celestial=(f,name)=>Boolean(f&&f.name===name&&!f.tempKind&&!f.crewRole&&!f.starship&&!f.charterEnemy);
export const partyOf=(b,side)=>side===0?b.a:b.e;
const active=f=>f.cur>0&&!f.tempKind;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const pos=f=>({x:f.x,y:f.y});
const leading=(b,f,name)=>partyOf(b,f.side).filter(a=>active(a)&&celestial(a,name)).sort((a,c)=>c.heal-a.heal||a.id-c.id)[0];
const zone=(b,f,kind,same)=>b.zones.some(z=>z.kind===kind&&z.until>b.timeMs&&(z.side===f.side)===same&&dist(z,f)<=z.radius);
function friendlyTearBonus(b,f){
 let bonus=0;
 for(const z of b.zones)if(z.kind==='celestial-tear'&&z.until>b.timeMs&&z.side===f.side&&dist(z,f)<=z.radius)bonus=Math.max(bonus,z.allyBonus??1);
 return bonus;
}
const hostileTearPenalty=(b,f)=>b.fullGoddessScaling
 ?b.zones.reduce((m,z)=>z.kind==='celestial-tear'&&z.side!==f.side&&z.until>b.timeMs&&dist(z,f)<=z.radius?Math.max(m,z.penalty??.5):m,0)
 :zone(b,f,'celestial-tear',false)?.5:0;
export const tearDamage=(b,f)=>(1+friendlyTearBonus(b,f))*(1-hostileTearPenalty(b,f));
export const healingBlocked=(b,f)=>(f.sacrilegeUntil??0)>b.timeMs||(f.staggerUntil>b.timeMs&&partyOf(b,1-f.side).some(e=>active(e)&&celestial(e,'Horizon')));
export function adjustedHealing(b,from,to,raw){
 if(!to.cur||to.tempKind==='afterimage'||healingBlocked(b,to))return 0;
 return Math.max(0,Math.round(raw*(1+friendlyTearBonus(b,from))*(1-hostileTearPenalty(b,to))));
}
export function grantHealing(b,from,to,raw,overheal=false,overhealCap=.5){
 const amount=adjustedHealing(b,from,to,raw),actual=Math.max(0,Math.min(to.hp-to.cur,amount));
 to.cur+=actual;
 const extra=overheal?Math.max(0,Math.min(Math.floor(to.hp*overhealCap)-(to.bonusHp??0),amount-actual)):0;
 if(extra)to.bonusHp=(to.bonusHp??0)+extra;
 if(actual+extra>0)b.onHeal?.(b,from,to,actual+extra);
 return actual+extra;
}
export const celestialSpeed=(b,f)=>(f.celestialHidden?1+sv(b,f,.35):1)*(1-b.zones.reduce((m,z)=>z.kind==='celestial-banner'&&z.side!==f.side&&z.until>b.timeMs?Math.max(m,z.slow??.4):m,0));
export const tomeRoots=(b,f)=>(b.tomeLocks??[]).some(lock=>lock.target===f&&lock.owner.cur>0);
function put(b,from,kind,ms,fields){
 b.zones=b.zones.filter(z=>z.owner!==from.id||z.kind!==kind);
 const z={...fields,owner:from.id,side:from.side,kind,since:b.timeMs,until:b.timeMs+ms};
 b.zones.push(z);return z;
}
export function celestialStart(b,emit,random){
 b.tomeLocks=[];b.nextTempId=-1000000;b.tempPending=[];b.celestialPending=[];
 for(const f of [...b.a,...b.e]){
  if(!active(f))continue;
  if(celestial(f,'Splitter')){
   put(b,f,'celestial-tear',g(b,f,10000),{x:50,y:50,radius:24,allyBonus:sv(b,f,1),...(b.fullGoddessScaling&&{penalty:g(b,f,.5)})});
   emit(b,'celestial-tear',f,f,0);
  }
  if(celestial(f,'Tome')){
   const foes=partyOf(b,1-f.side).filter(a=>active(a)&&!b.tomeLocks.some(l=>l.target===a));
   for(let i=0;i<g(b,f,1,'count');i++){
    const picked=Math.floor(random(b)*foes.length);
    const enemy=foes.splice(picked,1)[0];
    if(!enemy)break;
    b.tomeLocks.push({owner:f,target:enemy});emit(b,'celestial-root',f,enemy,0);
    if(!foes.length)break;
   }
  }
 }
}
export function celestialDeath(b,defeated,emit){
 if(defeated.tempKind)return;
 b.tomeLocks=b.tomeLocks.filter(l=>l.owner!==defeated&&l.owner.side===defeated.side);
 for(const f of [...b.a,...b.e].filter(a=>active(a)&&celestial(a,'Frontline'))){
  put(b,f,'celestial-banner',g(b,f,10000),{x:50,y:50,radius:72,...(b.fullGoddessScaling&&{slow:g(b,f,.4)})});
  for(const ally of partyOf(b,f.side).filter(a=>a.cur>0&&a.tempKind!=='afterimage')){
   if((ally.hushShieldUntil??0)>b.timeMs)continue;
   const shield=Math.floor(ally.hp*sv(b,f,.5)),increase=Math.max(0,shield-(ally.celestialShield??0));
   ally.celestialShield=Math.max(ally.celestialShield??0,shield);
   if(increase)emit(b,'celestial-shield',f,ally,increase);
  }
  emit(b,'celestial-banner',f,f,0);
 }
}
export function celestialAttacked(b,from,to,blocked){
 if(from.tempKind==='afterimage'||!from.cur||!to.cur||(to.celestialNext??0)>b.timeMs)return;
 const kind=celestial(to,'Divinity')&&blocked?'celestial-beam':celestial(to,'Hex')?'celestial-hex':null;
 if(kind){to.celestialNext=b.timeMs+g(b,to,20000,'down');b.celestialPending.push({kind,from:to,to:from});}
}
export function celestialHit(b,from,to,amount,emit){
 if(!from.cur||to.tempKind==='afterimage')return;
 if(amount>0){
  const moon=leading(b,from,'Moonlife');
  if(moon){
   const healing=grantHealing(b,moon,from,(amount+(moon.heal??0))*sv(b,moon,.5),true,g(b,moon,.5));
   if(healing)emit(b,'celestial-heal',moon,from,healing);
  }
 }
}
export function celestialAttack(b,from,to,emit){
 if(celestial(from,'Soulsword')&&!to.tempKind)b.tempPending.push({owner:from,source:to,kind:'astral',at:pos(to)});
 if(celestial(from,'Fade')){
  from.celestialHidden=true;from.celestialHideUntil=b.timeMs+g(b,from,2500);
  b.tempPending.push({owner:from,source:from,kind:'afterimage',at:pos(from)});
  emit(b,'celestial-fade',from,from,0);
 }
}
function spawn(b,job,place,emit){
 const {owner,source,kind,at}=job;
 if(!owner.cur)return;
 const friends=partyOf(b,owner.side);
 if(friends.filter(a=>a.cur>0&&a.tempKind===kind&&a.tempOwner===owner.id).length>=g(b,owner,3,'count'))return;
 const isImage=kind==='afterimage',half=x=>Math.max(1,Math.floor(x*sv(b,owner,.5)));
 const f={id:b.nextTempId--,name:source.name,klass:source.klass,role:source.role,r:source.r,godFate:source.godFate,
  hp:isImage?1:half(source.hp),atk:isImage?0:half(source.atk),heal:isImage||!source.heal?0:half(source.heal),
  tempKind:kind,tempOwner:owner.id,tempUntil:b.timeMs+g(b,owner,5000)};
 f.cur=f.hp;
 const dx=at.x-owner.x,dy=at.y-owner.y,len=Math.hypot(dx,dy)||1;
 const base={x:owner.x-dy*17/len,y:owner.y+dx*17/len};
 const candidates=[base,...[[-18,0],[18,0],[0,20],[0,-20],[-18,20],[18,-20]].map(([x,y])=>({x:owner.x+x,y:owner.y+y}))].map(p=>({x:limit(p.x,12,88),y:limit(p.y,13,86)}));
 f.decoyActive=isImage;
 const p=isImage?at:candidates.find(c=>[...b.a,...b.e].every(a=>!a.cur||a.tempKind==='afterimage'||Math.abs(a.x-c.x)>=16.5||Math.abs(a.y-c.y)>=19.25))??candidates.at(-1);
 place(f,friends.length,owner.side,p.x,p.y,owner.temper,b.timeMs+300);
 friends.push(f);emit(b,isImage?'celestial-image':'celestial-astral',owner,f,0);
}
const limit=(n,a,b)=>Math.max(a,Math.min(b,n));
function wall(start,dx,dy,minX=0,maxX=100,minY=0,maxY=100){
 const tx=dx>0?(maxX-start.x)/dx:dx<0?(minX-start.x)/dx:Infinity;
 const ty=dy>0?(maxY-start.y)/dy:dy<0?(minY-start.y)/dy:Infinity;
 const t=Math.max(0,Math.min(tx,ty));
 return {x:limit(start.x+dx*t,minX,maxX),y:limit(start.y+dy*t,minY,maxY),vertical:tx<=ty};
}
export function segmentDistance(p,a,c){
 const dx=c.x-a.x,dy=c.y-a.y,t=limit(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
 return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);
}
export function beamPath(from,foes){
 const points=[pos(from)],remaining=[...foes];
 while(remaining.length){
  remaining.sort((a,c)=>dist(points.at(-1),a)-dist(points.at(-1),c)||a.id-c.id);
  points.push(pos(remaining.shift()));
 }
 const last=points.at(-1),prev=points.at(-2)??{x:last.x-Math.cos(from.facing),y:last.y-Math.sin(from.facing)};
 let dx=last.x-prev.x,dy=last.y-prev.y;
 if(!dx&&!dy)dx=1;
 for(let i=0;i<3;i++){
  const hit=wall(points.at(-1),dx,dy);
  points.push(hit);if(hit.vertical)dx=-dx;else dy=-dy;
 }
 return points;
}
const crosses=(f,points,width)=>points.slice(1).some((p,i)=>segmentDistance(f,points[i],p)<=width);
export function celestialExpire(b){
 for(const side of [0,1]){
  const party=partyOf(b,side);
  for(let i=party.length-1;i>=0;i--){
   const f=party[i];
   if(f.tempKind==='afterimage'){const owner=party.find(a=>a.id===f.tempOwner);f.decoyActive=Boolean(owner?.cur&&owner.celestialHideUntil>b.timeMs);}
   if(f.celestialHideUntil<=b.timeMs)f.celestialHidden=false;
   if(f.tempKind&&(!f.cur||f.tempUntil<=b.timeMs)){f.cur=0;party.splice(i,1);}
   if(f.celestialShield&&!b.zones.some(z=>z.kind==='celestial-banner'&&z.side===side&&z.until>b.timeMs))f.celestialShield=0;
  }
 }
}
export function celestialTick(b,{place,emit,damage}){
 for(const job of b.celestialPending.splice(0)){
  const {from,to,kind}=job;if(!from.cur)continue;
  const foes=partyOf(b,1-from.side).filter(a=>a.cur&&a.tempKind!=='afterimage');
  if(kind==='celestial-hex'&&to.cur){
   const start=pos(from),dest=wall(to,-Math.cos(to.facing),-Math.sin(to.facing),12,88,13,86);
   dest.x=limit(dest.x,12,88);dest.y=limit(dest.y,13,86);
   Object.assign(to,{x:dest.x,y:dest.y});Object.assign(from,{x:start.x+(dest.x-start.x)*.86,y:start.y+(dest.y-start.y)*.86});
   put(b,from,kind,550,{x:50,y:50,radius:0,points:[start,dest]});
   emit(b,kind,from,to,0);
   for(const foe of foes)if(foe===to||crosses(foe,[start,dest],10))damage(from,foe,from.atk*sv(b,from,2.5),'celestial-dash-hit');
  }else if(kind==='celestial-beam'){
   const points=beamPath(from,foes);
   put(b,from,kind,g(b,from,5000),{x:50,y:50,radius:0,points,next:b.timeMs,power:from.atk});
   emit(b,kind,from,from,0);
  }
 }
 for(const z of b.zones.filter(z=>z.kind==='celestial-beam'&&z.until>b.timeMs&&z.next<=b.timeMs)){
  z.next+=500;
  const owner=partyOf(b,z.side).find(f=>f.id===z.owner),strength=(z.until-b.timeMs)/(z.until-z.since);
  if(!owner)continue;
  for(const f of partyOf(b,z.side))if(f.cur&&f.tempKind!=='afterimage'&&crosses(f,z.points,5)){
   const amount=Math.max(1,Math.round(f.hp*sv(b,owner,.025)*strength));
   const gained=Math.max(0,Math.min(Math.round(f.hp*.5)-f.ward,amount));
   f.ward+=gained;if(gained)emit(b,'shield',owner,f,gained);
  }
  for(const f of partyOf(b,1-z.side))if(f.cur&&f.tempKind!=='afterimage'&&crosses(f,z.points,5))damage(owner,f,z.power*sv(b,owner,.24)*strength,'celestial-beam-hit');
 }
 for(const job of b.tempPending.splice(0))spawn(b,job,place,emit);
}
