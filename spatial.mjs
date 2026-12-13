export const BEAT_MS=500, MELEE_RANGE=12, MEND_RANGE=46, WARD_RANGE=49, MAX_FIGHT_MS=95000;
export const DIST=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const FLANKERS=new Set(['Eclipse','Nocturne','Silence']);
export const fighterRole=f=>f.role==='Damage'&&FLANKERS.has(f.name)?'Flanker':f.role;
const FORM=[[50,65],[24,82],[76,82]];
const moveSpeed={Tank:19,Damage:24,Flanker:30,Support:21};
const live=side=>side.filter(f=>f.cur>0);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const nearest=(f,list)=>list.reduce((best,x)=>!best||DIST(f,x)<DIST(f,best)?x:best,null);
const hurt=(side)=>side.filter(f=>f.cur<f.hp*.76).sort((a,b)=>a.cur/a.hp-b.cur/b.hp);
const moveToward=(f,goal,step,stop=0)=>{
 const d=DIST(f,goal);if(d<=stop||d===0)return {x:f.x,y:f.y};
 const k=Math.min(step,d-stop)/d;return {x:f.x+(goal.x-f.x)*k,y:f.y+(goal.y-f.y)*k};
};
export function startSpatial(b,rng=Math.random){
 for(const [side,party] of [[0,b.a],[1,b.e]])party.forEach((f,i)=>{
  const [x,y]=FORM[i],role=fighterRole(f),sign=side===0?1:-1;
  const lane=i===1?14:i===2?86:(side===0?86:14);
  Object.assign(f,{x,y:side===0?y:100-y,side,homeX:x,homeY:50+sign*31,lane,pathKey:null,pathReady:false,focusId:null,focusUntil:0,temper:rng()});
  if(role==='Support')f.homeX=i===0?(side===0?65:35):x;
 });
 return Object.assign(b,{timeMs:0,creditMs:0,turn:0,cursor:[0,0],actions:[],count:0});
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
 if(f.role==='Support')return nearest(f,foes);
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
  if(foe.role==='Support')continue;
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
 if(role==='Support'){
  const sign=f.side===0?1:-1,patient=hurt(friends)[0];
  let home={x:f.homeX,y:f.homeY};
  if(patient&&DIST(f,patient)>MEND_RANGE-5){
   const toward=pointFrom(patient,home,MEND_RANGE-7);
   home={x:clamp(toward.x,f.homeX-18,f.homeX+18),y:sign===1?clamp(toward.y,60,83):clamp(toward.y,17,40)};
  }
  if(DIST(f,closest)<18){
   home.x=clamp(f.x+(f.x>=closest.x?12:-12),13,87);
   home.y=sign===1?85:15;
  }else if(friends.every(a=>a.role==='Support')&&DIST(f,closest)>WARD_RANGE-4){
   home={x:closest.x,y:50+sign*12};
  }
  return moveToward(f,home,step,1.1);
 }
 if(role==='Tank'){
  const cover=guardThreat(f,friends,foes,b);
  if(cover)return moveToward(f,cover,step,1);
 }
 const aim=target(f,foes,b);
 if(role!=='Tank'&&aim.role==='Support'&&foes.some(e=>e.role==='Tank')&&DIST(f,aim)>MELEE_RANGE){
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
 return moveToward(f,aim,step,MELEE_RANGE-2.05);
}
function movement(b,delta){
 const sides=[live(b.a),live(b.e)],units=sides.flat();
 const desired=units.map(f=>goal(f,sides[f.side],sides[1-f.side],moveSpeed[fighterRole(f)]*delta/1000,b));
 for(let i=0;i<units.length;i++)for(let j=i+1;j<units.length;j++){
  const a=desired[i],c=desired[j];const d=DIST(a,c);
  if(d<6.25){
   const x=d?(a.x-c.x)/d:(i%2?1:-1),y=d?(a.y-c.y)/d:0,add=(6.25-d)*.45;
   a.x+=x*add;a.y+=y*add;c.x-=x*add;c.y-=y*add;
  }
 }
 for(let i=0;i<units.length;i++){
  units[i].x=clamp(desired[i].x,10,90);units[i].y=clamp(desired[i].y,12,87);
 }
}
function screenBetween(guard,from,to,strict=true){
 const dx=to.x-from.x,dy=to.y-from.y,len=dx*dx+dy*dy;if(len<1)return false;
 const t=((guard.x-from.x)*dx+(guard.y-from.y)*dy)/len;
 return t>.05&&t<.95&&Math.hypot(guard.x-from.x-t*dx,guard.y-from.y-t*dy)<7&&(!strict||DIST(guard,from)<=MELEE_RANGE);
}
function choose(f,friends,foes,b){
 if(!foes.length)return null;
 if(f.role==='Support'){
  const patient=b.timeMs<36000?hurt(friends).find(a=>DIST(f,a)<=MEND_RANGE):null;
  if(patient&&f.heal)return {kind:'heal',from:f,to:patient};
  const foe=nearest(f,foes);
  if(friends.every(a=>a.role==='Support')&&DIST(f,foe)<=WARD_RANGE)return {kind:'ward',from:f,to:foe};
  return null;
 }
 const role=fighterRole(f),planned=target(f,foes,b);
 const inRange=foes.filter(e=>DIST(f,e)<=MELEE_RANGE);
 if(!inRange.length)return null;
 const aimed=inRange.includes(planned)?planned:inRange.reduce((best,e)=>!best||attackScore(f,e,foes)>attackScore(f,best,foes)?e:best,null);
 const guard=aimed.role!=='Tank'?foes.find(g=>g.role==='Tank'&&screenBetween(g,f,aimed)):null;
 return {kind:guard?'guard':(role==='Flanker'||aimed.role==='Support')&&aimed===planned?'flank':'hit',from:f,to:guard??aimed,protected:guard?aimed:null};
}
function perform(b,action){
 const {kind,from,to,protected:protectedUnit}=action,range=DIST(from,to);
 const mult=b.timeMs>=60000?3:b.timeMs>=33000?2:1;
 const amount=kind==='heal'?Math.min(to.hp-to.cur,from.heal):Math.min(to.cur,(kind==='ward'?Math.max(8,Math.round(from.atk*.65)):from.atk)*mult);
 to.cur+=kind==='heal'?amount:-amount;
 b.actions.push({kind,from:from.id,to:to.id,protected:protectedUnit?.id??null,amount,hp:to.cur,range,at:b.timeMs});
 b.count++;
 b.log=kind==='heal'?from.name+' heals '+to.name+' for '+amount+'.':
 kind==='guard'?to.name+' intercepts '+from.name+' for '+protectedUnit.name+'.':
 from.name+(kind==='flank'?' flanks ':kind==='ward'?' casts Ward Bolt at ':' hits ')+to.name+' for '+amount+'.';
}
function act(b){
 const parties=[b.a,b.e],order=[b.turn,1-b.turn];
 for(const side of order){
  const group=parties[side],friends=live(group),foes=live(parties[1-side]);
  for(let i=0;i<group.length;i++){
   const j=(b.cursor[side]+i)%group.length, f=group[j];if(!f.cur)continue;
   const action=choose(f,friends,foes,b);if(!action)continue;
   perform(b,action);b.cursor[side]=(j+1)%group.length;b.turn=1-side;return;
  }
 }
}
const healthShare=side=>side.reduce((n,f)=>n+f.cur,0)/side.reduce((n,f)=>n+f.hp,0);
export function stepSpatial(b,ms){
 b.actions=[];
 let rest=clamp(Number.isFinite(ms)?ms:0,0,1000);
 while(rest>0){
  const delta=Math.min(40,rest);rest-=delta;b.timeMs+=delta;b.creditMs+=delta;
  movement(b,delta);
  if(b.creditMs>=BEAT_MS){b.creditMs-=BEAT_MS;act(b);}
  if(b.e.every(f=>!f.cur))return 'win';
  if(b.a.every(f=>!f.cur))return 'loss';
  if(b.timeMs>=MAX_FIGHT_MS)return healthShare(b.a)>healthShare(b.e)?'win':'loss';
 }
 return null;
}
