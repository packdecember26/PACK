export const BEAT_MS=500, MELEE_RANGE=12, MEND_RANGE=38, MAX_FIGHT_MS=95000;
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
export function startSpatial(b){
 for(const [side,party] of [[0,b.a],[1,b.e]])party.forEach((f,i)=>{
  const [x,y]=FORM[i];Object.assign(f,{x,y:side===0?y:100-y,side,flankTarget:null,flankPassed:false});
 });
 return Object.assign(b,{timeMs:0,creditMs:0,turn:0,cursor:[0,0],actions:[],count:0});
}
function target(f,foes){
 if(fighterRole(f)==='Flanker') {
  return foes.reduce((best,e)=>!best||(f.side===0?e.y<best.y:e.y>best.y)?e:best,null);
 }
 return nearest(f,foes);
}
function pointFrom(a,b,step){
 const d=DIST(a,b)||1;return {x:a.x+(b.x-a.x)*step/d,y:a.y+(b.y-a.y)*step/d};
}
function goal(f,friends,foes,step,t){
 const role=fighterRole(f),closest=nearest(f,foes);if(!closest)return f;
 if(role==='Support'&&t<33000){
  const patient=hurt(friends)[0];
  if(patient){
   if(DIST(f,patient)>MEND_RANGE-3)return moveToward(f,patient,step,MEND_RANGE-5);
   if(DIST(f,closest)<12&&patient.id!==f.id){
    const retreat=pointFrom(closest,f,16);
    if(DIST(retreat,patient)<MEND_RANGE)return moveToward(f,retreat,step);
   }
   return f;
  }
 }
 if(role==='Tank'&&DIST(f,closest)>MELEE_RANGE-2){
  let danger=null;
  for(const foe of foes){
   const victim=nearest(foe,friends);
   if(!victim||victim.id===f.id||victim.role==='Tank'||DIST(foe,victim)>22||DIST(f,victim)>31)continue;
   if(!danger||DIST(foe,victim)<DIST(danger.foe,danger.victim))danger={foe,victim};
  }
  if(danger)return moveToward(f,pointFrom(danger.victim,danger.foe,Math.min(7,DIST(danger.foe,danger.victim)*.52)),step);
 }
 const aim=target(f,foes);
 if(role==='Flanker'&&foes.length>1){
  if(f.flankTarget!==aim.id){f.flankTarget=aim.id;f.flankPassed=false;}
  const lane=f.x<50?13:87;
  if(Math.abs(f.x-lane)<4||DIST(f,aim)<17)f.flankPassed=true;
  if(!f.flankPassed)return moveToward(f,{x:lane,y:f.y+(f.side===0?-5:5)},step);
 }
 return moveToward(f,aim,step,MELEE_RANGE-2.25);
}
function movement(b,delta){
 const sides=[live(b.a),live(b.e)],units=sides.flat();
 const desired=units.map(f=>goal(f,sides[f.side],sides[1-f.side],moveSpeed[fighterRole(f)]*delta/1000,b.timeMs));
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
function screenBetween(guard,from,to){
 const dx=to.x-from.x,dy=to.y-from.y,len=dx*dx+dy*dy;if(len<1)return false;
 const t=((guard.x-from.x)*dx+(guard.y-from.y)*dy)/len;
 return t>.05&&t<.95&&Math.hypot(guard.x-from.x-t*dx,guard.y-from.y-t*dy)<7&&DIST(guard,from)<=MELEE_RANGE;
}
function choose(f,friends,foes,b){
 if(!foes.length)return null;
 if(f.heal&&b.timeMs<33000){
  const w=hurt(friends).find(a=>DIST(f,a)<=MEND_RANGE);
  if(w)return {kind:'heal',from:f,to:w};
 }
 const role=fighterRole(f),planned=target(f,foes);
 const aimed=planned&&DIST(f,planned)<=MELEE_RANGE?planned:nearest(f,foes.filter(e=>DIST(f,e)<=MELEE_RANGE));
 if(!aimed)return null;
 const guard=aimed.role!=='Tank'&&role!=='Flanker'?foes.find(g=>g.role==='Tank'&&screenBetween(g,f,aimed)):null;
 return {kind:guard?'guard':role==='Flanker'&&foes.length>1&&aimed.id===planned.id?'flank':'hit',from:f,to:guard??aimed,protected:guard?aimed:null};
}
function perform(b,action){
 const {kind,from,to,protected:protectedUnit}=action,range=DIST(from,to);
 const mult=b.timeMs>=60000?3:b.timeMs>=33000?2:1;
 const amount=kind==='heal'?Math.min(to.hp-to.cur,from.heal):Math.min(to.cur,from.atk*mult);
 to.cur+=kind==='heal'?amount:-amount;
 b.actions.push({kind,from:from.id,to:to.id,protected:protectedUnit?.id??null,amount,hp:to.cur,range,at:b.timeMs});
 b.count++;
 b.log=kind==='heal'?from.name+' heals '+to.name+' for '+amount+'.':
 kind==='guard'?to.name+' intercepts '+from.name+' for '+protectedUnit.name+'.':
 from.name+(kind==='flank'?' flanks ':' hits ')+to.name+' for '+amount+'.';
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
