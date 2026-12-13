export const BEAT_MS=500, MELEE_RANGE=23, MEND_RANGE=46, WARD_RANGE=49, MAX_FIGHT_MS=95000;
const SUPPORT_ADVANCE_MS=1250, MELEE_PURSUE_MS=4200;
// The main ring is a fixed class rhythm, independent of action or random seed.
export const CLASS_COOLDOWN_MS=Object.freeze({Assassin:1270,Knight:1410,Warrior:1430,Cleric:1560,Priestess:1600,Paladin:1640,Guardian:1660,Healer:1690,Templar:1770});
const PREPARE_MS=275;
const readyTime=f=>Math.max(f.nextActAt,f.staggerUntil);
export const TURN_SPEED=5.4, FACE_TOLERANCE=Math.PI/10;
const signedAngle=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
const bearing=(from,to)=>Math.atan2(to.y-from.y,to.x-from.x);
export const facingError=(from,to)=>from.id===to.id?0:Math.abs(signedAngle(from.facing,bearing(from,to)));
export const DIST=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
import {classOf,fighterRole} from './classes.mjs?v=0.0.33';
export {fighterRole};
export const RADIUS={heal:MEND_RANGE,cleric:28,bless:42,shield:29,sanctuary:26,charge:30,ward:WARD_RANGE,word:33};
const backline=f=>['Healer','Priestess'].includes(classOf(f));
const FORM=[[50,65],[24,81],[76,81]];
// A token is 15% × 18% on-screen. Reserve slightly more than its label, HP bar and badge combined.
export const GAP_X=16.5, GAP_Y=19.25;
export const overlaps=(a,b)=>Math.abs(a.x-b.x)<GAP_X&&Math.abs(a.y-b.y)<GAP_Y;
const X_MIN=12,X_MAX=88,Y_MIN=13,Y_MAX=86;
const inside=p=>({x:clamp(p.x,X_MIN,X_MAX),y:clamp(p.y,Y_MIN,Y_MAX)});
const moveSpeed={Tank:19,Damage:24,Flanker:30,Support:21};
const live=side=>side.filter(f=>f.cur>0);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const nearest=(f,list)=>list.reduce((best,x)=>!best||DIST(f,x)<DIST(f,best)?x:best,null);
const hurt=(side)=>side.filter(f=>f.cur<f.hp*.76).sort((a,b)=>a.cur/a.hp-b.cur/b.hp);
const moveToward=(f,goal,step,stop=0)=>{
 const d=DIST(f,goal);if(d<=stop||d===0)return {x:f.x,y:f.y};
 const k=Math.min(step,d-stop)/d;return {x:f.x+(goal.x-f.x)*k,y:f.y+(goal.y-f.y)*k};
};
function placeFate(f,i,side,x,y,temper,at=0){
 const role=fighterRole(f),sign=side===0?1:-1;
 const lane=i%3===1?19:i%3===2?81:(side===0?81:19);
 Object.assign(f,{x,y,side,facing:side===0?-Math.PI/2:Math.PI/2,homeX:x,homeY:50+sign*31,lane,pathKey:null,pathReady:false,focusId:null,focusUntil:0,temper,readyAt:at,nextActAt:at,actAt:at,staggerAt:0,ward:0,blessing:0,staggerUntil:0,streak:0,lastHit:null,lastHitAt:0,ambushes:new Set(),slot:i,orbitSign:(i+side)%2?1:-1,heading:null,retreatUntil:0,retreatX:x,lastContribution:at});
 if(role==='Support')f.homeX=i===0?(side===0?65:35):x;
}
export function startSpatial(b,rng=Math.random){
 b.enemyTotal=b.e.length;b.wave=1;b.waves=Math.ceil(b.e.length/3);
 b.reinforcements=b.e.splice(3);
 for(const [side,party] of [[0,b.a],[1,b.e]])party.forEach((f,i)=>{
  const [x,y]=FORM[i];placeFate(f,i,side,x,side===0?y:100-y,rng());
 });
 b.reinforcements.forEach(f=>f.reserveTemper=rng());
 return Object.assign(b,{timeMs:0,turn:0,cursor:[0,0],actions:[],count:0,zones:[]});
}
function nextWave(b){
 const party=b.reinforcements.splice(0,3);
 if(!party.length)return false;
 b.wave++;b.waveAt=b.timeMs;
 b.e=party;b.cursor[1]=0;
 b.zones=b.zones.filter(z=>z.side===0);
 // Reserves drop into any free tile near the top; the squad stays where it
 // is and keeps health, fallen markers, cooldowns, and friendly effects.
 const occupied=b.a.slice();
 const slots=[15,35,55].flatMap(y=>[50,31,69,12,88].map(x=>({x,y})));
 party.forEach((f,i)=>{
  const at=slots.find(p=>!occupied.some(o=>overlaps(o,p)));
  placeFate(f,i,1,at.x,at.y,f.reserveTemper,b.timeMs+300+i*100);
  occupied.push(f);
 });
 return true;
}
function attackScore(f,e,foes){
 const role=fighterRole(f),distance=DIST(f,e),weak=1-e.cur/e.hp;
 if(role==='Tank')return (e.role==='Tank'?42:0)-distance+weak*6;
 const screened=e.role!=='Tank'&&foes.some(g=>g.role==='Tank'&&screenBetween(g,f,e,false));
 const prefer=e.role==='Support'?(role==='Flanker'?29:18)+Math.floor(f.temper*15):
  e.role==='Damage'?(f.temper>.55?16:7):f.temper>.8?12:0;
 return prefer-distance*.76+weak*16-(screened?12:0)+(distance<=MELEE_RANGE?12:0);
}
function target(f,foes,b){
 if(!foes.length)return null;
 if(backline(f))return nearest(f,foes);
 const close=nearest(f,foes);
 // Once a pursuit has stalled, close in on an available opponent instead of
 // following a screened target or repeatedly trying to squeeze through a lane.
 if(b.timeMs-f.lastContribution>=MELEE_PURSUE_MS&&DIST(f,close)>MELEE_RANGE)return close;
 if(f.role!=='Tank'&&f.focusUntil>b.timeMs){
  const locked=foes.find(e=>e.id===f.focusId);if(locked)return locked;
 }
 const picked=foes.reduce((best,e)=>!best||attackScore(f,e,foes)>attackScore(f,best,foes)?e:best,null);
 if(f.role!=='Tank'){
  f.focusId=picked.id;f.focusUntil=b.timeMs+850+f.temper*650;
 }
 return picked;
}
function pointFrom(a,b,step){
 const d=DIST(a,b)||1;return {x:a.x+(b.x-a.x)*step/d,y:a.y+(b.y-a.y)*step/d};
}
function guardThreat(f,friends,foes,b){
 let best=null;
 for(const foe of foes){
  if(backline(foe))continue;
  const victim=target(foe,friends,b);
  if(!victim||victim.id===f.id||victim.role==='Tank'||DIST(foe,victim)>22||DIST(f,victim)>32)continue;
  const spot=pointFrom(victim,foe,Math.min(7,DIST(foe,victim)*.56));
  const score=(victim.role==='Support'?8:0)+Math.max(0,22-DIST(foe,victim))-(DIST(f,spot)*.25);
  if(!best||score>best.score)best={spot,score};
 }
 return best?.spot??null;
}
function goal(f,friends,foes,step,b){
 const role=fighterRole(f),closest=nearest(f,foes);if(!closest)return f;
 if(backline(f)){
  const sign=f.side===0?1:-1,patient=hurt(friends)[0];
  let home={x:clamp(f.homeX+Math.sin(b.timeMs/(530+f.temper*180)+f.slot*2.1)*6,20,80),y:f.homeY};
  if(patient&&DIST(f,patient)>MEND_RANGE-5){
   const toward=pointFrom(patient,home,MEND_RANGE-7);
   home={x:clamp(toward.x,f.homeX-18,f.homeX+18),y:sign===1?clamp(toward.y,60,83):clamp(toward.y,17,40)};
  }
  if(DIST(f,closest)<18&&b.timeMs>=f.retreatUntil){
   f.retreatX=clamp(f.x+(f.x>=closest.x?16:-16),22,78);
   f.retreatUntil=b.timeMs+780;
  }
  if(b.timeMs<f.retreatUntil){
   home.x=f.retreatX;
   home.y=sign===1?85:15;
  }else if(!patient&&b.timeMs>=SUPPORT_ADVANCE_MS&&DIST(f,closest)>WARD_RANGE-4){
   // Seek a firing angle without charging into melee; keep the home side
   // unless this is an all-support squad that needs to advance to finish.
   const line=pointFrom(closest,home,WARD_RANGE-9);
   const onlySupports=friends.every(backline);
   home={x:clamp(line.x,17,83),y:sign===1?clamp(line.y,onlySupports?40:56,83):clamp(line.y,17,onlySupports?60:44)};
  }
  return moveToward(f,home,step,1.7);
 }
 const klass=classOf(f);
 if(klass==='Guardian'){
  const cover=guardThreat(f,friends,foes,b);
  if(cover&&b.timeMs-f.lastContribution<MELEE_PURSUE_MS)return moveToward(f,cover,step,2.6);
 }
 if(klass==='Paladin'){
  const patient=hurt(friends).find(a=>a.id!==f.id);
  if(patient&&DIST(f,patient)>RADIUS.shield-4)return moveToward(f,patient,step,RADIUS.shield-7);
 }
 if(klass==='Templar'){
  const zone=b.zones.find(z=>z.owner===f.id);
  if(zone&&DIST(f,closest)>MELEE_RANGE)return moveToward(f,zone,step,3);
 }
 if(klass==='Cleric'){
  const front=nearest(f,friends.filter(a=>fighterRole(a)==='Tank'));
  if(front&&b.timeMs-f.lastContribution<MELEE_PURSUE_MS&&DIST(f,front)>RADIUS.cleric-2)return moveToward(f,front,step,RADIUS.cleric-6);
 }
 const aim=target(f,foes,b);
 if(b.timeMs-f.lastContribution<MELEE_PURSUE_MS&&role!=='Tank'&&aim.role==='Support'&&foes.some(e=>e.role==='Tank')&&DIST(f,aim)>MELEE_RANGE){
  if(f.pathKey!==aim.id){f.pathKey=aim.id;f.pathReady=false;}
  const passY=f.side===0?37:63;
  const passed=f.side===0?f.y<=passY:f.y>=passY;
  if(passed)f.pathReady=true;
  if(!f.pathReady){
   const nearLane=Math.abs(f.x-f.lane)<6;
   const laneGoal={x:f.lane,y:nearLane?passY:f.y+(f.side===0?-5:5)};
   return moveToward(f,laneGoal,step);
  }
 }
 if(DIST(f,aim)<35){
  // A continuous tangent carries the fighter around its target, while a gradual
  // radial correction keeps it within reach. Orbit direction stays stable.
  const dx=f.x-aim.x,dy=f.y-aim.y,d=Math.hypot(dx,dy)||1;
  const rx=dx/d,ry=dy/d,reach=MELEE_RANGE-2.7;
  const pull=clamp((reach-d)/6,-1.15,1.05);
  const tangent=f.orbitSign*(.60+f.temper*.17);
  const vx=rx*pull-ry*tangent,vy=ry*pull+rx*tangent;
  const m=Math.hypot(vx,vy)||1;const stride=step*.70/m;
  return inside({x:f.x+vx*stride,y:f.y+vy*stride});
 }
 return moveToward(f,aim,step,MELEE_RANGE-2);
}
function movement(b,delta){
 const sides=[live(b.a),live(b.e)],units=sides.flat();if(!units.length)return;
 // Knocked-out Fates stay in place and remain solid to other badges.
 const occupied=[...b.a,...b.e];
 const wishes=units.map(f=>goal(f,sides[f.side],sides[1-f.side],(f.dashUntil>b.timeMs?1.75:1)*moveSpeed[fighterRole(f)]*delta/1000,b));
 const start=Math.floor(b.timeMs/320)%units.length;
 const maxTurn=delta*.0042;
 const angleDelta=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
 // Steering is rate-limited. If an obstacle blocks the path, turn smoothly
 // before walking, rather than swapping between left and right every frame.
 for(let n=0;n<units.length;n++){
  const i=(n+start)%units.length,f=units[i],desired=wishes[i];
  const dx=desired.x-f.x,dy=desired.y-f.y,len=Math.hypot(dx,dy);if(len<.018)continue;
  const wanted=Math.atan2(dy,dx),current=f.heading??wanted;
  const turn=clamp(angleDelta(current,wanted),-maxTurn,maxTurn);
  const steering=[turn,f.orbitSign*maxTurn,-f.orbitSign*maxTurn,0];
  let moved=false;
  for(const change of steering){
   const heading=current+change;
   const p=inside({x:f.x+Math.cos(heading)*len,y:f.y+Math.sin(heading)*len});
   if(Math.hypot(p.x-f.x,p.y-f.y)<.014)continue;
   const mid={x:(f.x+p.x)/2,y:(f.y+p.y)/2};
   if(occupied.some(o=>o!==f&&(overlaps(mid,o)||overlaps(p,o))))continue;
   f.x=p.x;f.y=p.y;f.heading=heading;moved=true;break;
  }
  if(!moved)f.heading=current+f.orbitSign*maxTurn;
 }

}
function screenBetween(guard,from,to,strict=true){
 const dx=to.x-from.x,dy=to.y-from.y,len=dx*dx+dy*dy;if(len<1)return false;
 const t=((guard.x-from.x)*dx+(guard.y-from.y)*dy)/len;
 return t>.05&&t<.95&&Math.hypot(guard.x-from.x-t*dx,guard.y-from.y-t*dy)<7&&(!strict||DIST(guard,from)<=MELEE_RANGE);
}
function choose(f,friends,foes,b,{prepare=false,faced=false}={}){
 if(!foes.length)return null;
 const klass=classOf(f),ready=f.readyAt<=(prepare?Math.max(b.timeMs,Math.min(readyTime(f),b.timeMs+PREPARE_MS)):b.timeMs);
 const canAim=u=>u&&(!faced||facingError(f,u)<=FACE_TOLERANCE+1e-8);
 const patient=hurt(friends).find(a=>DIST(f,a)<=RADIUS.heal&&canAim(a));
 if(klass==='Healer'&&patient&&f.heal)return {kind:'heal',from:f,to:patient,radius:RADIUS.heal};
 if(klass==='Priestess'&&ready){
  const marked=friends.filter(a=>a.id!==f.id&&!a.blessing&&DIST(f,a)<=RADIUS.bless&&canAim(a)).sort((a,b)=>Number(backline(a))-Number(backline(b))||b.atk-a.atk)[0];
  if(marked)return {kind:'bless',from:f,to:marked,radius:RADIUS.bless};
 }
 if(backline(f)){
  const enemy=nearest(f,foes.filter(canAim));
  if(enemy&&DIST(f,enemy)<=RADIUS.ward&&(friends.every(backline)||b.timeMs>=SUPPORT_ADVANCE_MS))return {kind:'ward',from:f,to:enemy,radius:RADIUS.ward};
  return null;
 }
 if(klass==='Paladin'&&ready){
  const warded=hurt(friends).find(a=>a.id!==f.id&&a.ward<1&&DIST(f,a)<=RADIUS.shield&&canAim(a));
  if(warded)return {kind:'shield',from:f,to:warded,radius:RADIUS.shield};
 }
 if(klass==='Templar'&&ready&&friends.some(a=>a.id!==f.id&&DIST(f,a)<=RADIUS.sanctuary)&&foes.some(a=>DIST(f,a)<42))
  return {kind:'sanctuary',from:f,to:f,radius:RADIUS.sanctuary};
 const role=fighterRole(f),planned=target(f,foes,b);
 const screened=planned?.role!=='Tank'&&planned?foes.find(g=>classOf(g)==='Guardian'&&screenBetween(g,f,planned)):null;
 if(canAim(screened))return {kind:'guard',from:f,to:screened,protected:planned};
 if(klass==='Knight'&&ready&&canAim(planned)&&DIST(f,planned)<=RADIUS.charge&&planned.role!=='Tank'){
  if(DIST(f,planned)<=MELEE_RANGE)return {kind:'charge',from:f,to:planned,radius:RADIUS.charge};
  if(prepare)f.dashUntil=b.timeMs+570;
 }
 const intercept=e=>e.role!=='Tank'?foes.find(g=>classOf(g)==='Guardian'&&screenBetween(g,f,e)):null;
 const inRange=foes.filter(e=>DIST(f,e)<=MELEE_RANGE&&canAim(intercept(e)??e));
 if(!inRange.length){
  // A body-blocked Cleric can contribute from the second row without
  // outranging the dedicated backline. Her regular strikes still come first.
  if(klass==='Cleric'&&b.timeMs-f.lastContribution>=2600){
   const ally=hurt(friends).find(a=>DIST(f,a)<=RADIUS.cleric&&canAim(a));
   if(ally)return {kind:'absolve',from:f,to:ally,radius:RADIUS.cleric};
   const enemy=nearest(f,foes.filter(canAim));
   if(enemy&&DIST(f,enemy)<=RADIUS.word)return {kind:'word',from:f,to:enemy,radius:RADIUS.word};
  }
  return null;
 }
 const aimed=inRange.includes(planned)?planned:inRange.reduce((best,e)=>!best||attackScore(f,e,foes)>attackScore(f,best,foes)?e:best,null);
 const guard=intercept(aimed);
 return {kind:guard?'guard':klass==='Assassin'&&aimed===planned&&!f.ambushes.has(aimed.id)?'ambush':(role==='Flanker'||aimed.role==='Support')&&aimed===planned?'flank':'hit',from:f,to:guard??aimed,protected:guard?aimed:null};
}
function heal(f,amount){
 const actual=Math.min(f.hp-f.cur,amount);f.cur+=actual;return actual;
}
// Facing is separate from travel heading so a fighter can strafe while looking at a target.
export function faceUnits(b,delta){
 const sides=[live(b.a),live(b.e)],limit=TURN_SPEED*delta/1000;
 for(const [side,group] of sides.entries())for(const f of group){
  const foe=sides[1-side];
  const action=choose(f,group,foe,b,{prepare:true});
  const aim=action?.to??(backline(f)?hurt(group).find(x=>x.id!==f.id):null)??target(f,foe,b);
  f.lookingAt=aim?.id??null;
  if(aim&&aim.id!==f.id)f.facing+=clamp(signedAngle(f.facing,bearing(f,aim)),-limit,limit);
 }
}
export function actionCooldown(f,time){
 if(!f.cur)return 0;
 const stagger=f.staggerUntil>f.nextActAt,end=readyTime(f);
 const start=stagger?f.staggerAt:f.actAt;
 if(end<=time||end<=start)return 0;
 return clamp((end-time)/(end-start),0,1);
}
function perform(b,action){
 const {kind,from,to,protected:protectedUnit,radius}=action,range=DIST(from,to);
 const klass=classOf(from),elapsed=b.timeMs;
 const emit=(type,a,c,amount,extra={})=>b.actions.push({kind:type,from:a.id,to:c.id,amount,hp:c.cur,range:DIST(a,c),at:elapsed,facingError:facingError(a,c),...extra});
 b.count++;from.lastContribution=elapsed;
 from.actAt=elapsed;
 from.nextActAt=elapsed+CLASS_COOLDOWN_MS[klass];
 if(kind==='heal'){
  const amount=heal(to,Math.max(1,Math.round(from.heal*(elapsed>=60000 ? .36 : elapsed>=36000 ? .62 : 1))));emit(kind,from,to,amount,{radius});b.log=from.name+' mends '+to.name+' for '+amount+'.';return;
 }
 if(kind==='absolve'){
  const amount=heal(to,Math.max(5,Math.round(from.heal*.46)));
  emit(kind,from,to,amount,{radius});b.log=from.name+' casts Absolution on '+to.name+' for '+amount+'.';return;
 }
 if(kind==='bless'){
  to.blessing=Math.round(Math.max(12,from.heal*.85));from.readyAt=elapsed+3450;
  emit(kind,from,to,0,{radius});b.log=from.name+' marks '+to.name+' with Blessing.';return;
 }
 if(kind==='shield'){
  to.ward=Math.round(to.hp*.19);from.readyAt=elapsed+3900;
  emit(kind,from,to,to.ward,{radius});b.log=from.name+' shields '+to.name+'.';return;
 }
 if(kind==='sanctuary'){
  b.zones.push({owner:from.id,side:from.side,x:from.x,y:from.y,radius,until:elapsed+3800});
  from.readyAt=elapsed+4550;emit(kind,from,to,0,{radius});b.log=from.name+' holds a Sanctuary circle.';return;
 }
 let mult=elapsed>=60000?3:elapsed>=33000?2:1;
 if(klass==='Warrior'){
  from.streak=from.lastHit===to.id&&elapsed-from.lastHitAt<4800?Math.min(3,from.streak+1):0;
  from.lastHit=to.id;from.lastHitAt=elapsed;mult*=1+.10*from.streak;
 }
 if(kind==='ambush'){from.ambushes.add(to.id);mult*=1.42;}
 if(kind==='guard')to.lastContribution=elapsed;
 if(kind==='charge'){
  from.readyAt=elapsed+3200;to.staggerAt=elapsed;to.staggerUntil=elapsed+980;from.dashUntil=0;
 }
 const base=kind==='ward'?Math.max(5,Math.round(from.atk*(live(from.side===0?b.a:b.e).every(backline) ? .65 : .44))):
  kind==='word'?Math.max(5,Math.round(from.atk*.48)):from.atk;
 let raw=Math.round(base*mult);
 if(b.zones.some(z=>z.side===to.side&&DIST(z,to)<=z.radius))raw=Math.max(1,Math.round(raw*.76));
 const absorbed=Math.min(to.ward,raw);to.ward-=absorbed;
 const amount=Math.min(to.cur,raw-absorbed);to.cur-=amount;
 emit(kind,from,to,amount,{protected:protectedUnit?.id??null,absorbed,radius});
 b.log=kind==='guard'?to.name+' intercepts '+from.name+' for '+protectedUnit.name+'.':
  from.name+(kind==='ambush'?' ambushes ':kind==='flank'?' flanks ':kind==='charge'?' interrupts ':kind==='ward'?' uses Ward Bolt on ':kind==='word'?' casts Sacred Word on ':' hits ')+to.name+' for '+amount+'.';
 if(from.blessing){
  const amount=heal(from,from.blessing);from.blessing=0;if(amount)emit('blessing-heal',from,from,amount);
 }
 if(klass==='Cleric'){
  const side=from.side===0?b.a:b.e;
  const ally=hurt(live(side)).find(a=>DIST(a,from)<=RADIUS.cleric);
  if(ally){const amount=heal(ally,Math.max(6,Math.round(from.heal*.62)));emit('cleric-heal',from,ally,amount,{radius:RADIUS.cleric});}
 }
}
function act(b){
 const parties=[b.a,b.e],first=b.turn;
 let any=false;
 // Check each eligible fighter, not one shared attack slot. Interleave sides
 // and rotate which side goes first when a time step contains valid actions.
 for(let i=0;i<Math.max(b.a.length,b.e.length);i++)for(const side of [first,1-first]){
  const group=parties[side];if(i>=group.length)continue;
  const f=group[(b.cursor[side]+i)%group.length];
  if(!f.cur||b.timeMs<readyTime(f))continue;
  // Try the best legal action already in the facing cone. If no target
  // is in range and faced, movement and turning continue while at READY.
  const action=choose(f,live(group),live(parties[1-side]),b,{faced:true});
  if(!action)continue;
  perform(b,action);any=true;
 }
 if(any){
  b.turn=1-first;
  for(const side of [0,1])if(parties[side].length)b.cursor[side]=(b.cursor[side]+1)%parties[side].length;
 }
}
const healthShare=side=>side.reduce((n,f)=>n+f.cur,0)/side.reduce((n,f)=>n+f.hp,0);
export function stepSpatial(b,ms){
 b.actions=[];
 let rest=clamp(Number.isFinite(ms)?ms:0,0,1000);
 while(rest>0){
  let delta=Math.min(40,rest);
  for(const f of [...b.a,...b.e]){
   const deadline=readyTime(f)-b.timeMs;
   if(f.cur&&deadline>1e-7&&deadline<delta)delta=deadline;
  }
  rest-=delta;b.timeMs+=delta;b.zones=b.zones.filter(z=>z.until>b.timeMs);
  movement(b,delta);faceUnits(b,delta);
  act(b);
  if(b.a.every(f=>!f.cur))return 'loss';
  if(b.e.every(f=>!f.cur)){if(!nextWave(b))return 'win';}

  if(b.timeMs>=MAX_FIGHT_MS)return healthShare(b.a)>healthShare(b.e)?'win':'loss';
 }
 return null;
}
