// Arena-space positions; projectiles never track a moving Fate after launch.
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const point=(x,y)=>({x,y});
export function shotPath(from,to,speed,{lead=0,radius=4.2}={}){
 const d=Math.hypot(to.x-from.x,to.y-from.y)||1, travel=d/speed;
 const x=clamp(to.x+(to.vx??0)*travel*lead,9,91),y=clamp(to.y+(to.vy??0)*travel*lead,9,91);
 const length=Math.hypot(x-from.x,y-from.y)||1;
 const vx=(x-from.x)/length*speed,vy=(y-from.y)/length*speed;
 return {x:from.x,y:from.y,vx,vy,radius,remaining:(length+radius+11)*1000/speed};
}
// Closest approach between the moving shot and moving target over one tick.
// Relative displacement prevents tunneling and makes motion the source of evasion.
export function projectileContact(from,to,previous,current,radius){
 const ax=from.x-previous.x,ay=from.y-previous.y;
 const dx=to.x-current.x-ax,dy=to.y-current.y-ay;
 const t=clamp(-(ax*dx+ay*dy)/(dx*dx+dy*dy||1),0,1);
 return (ax+dx*t)**2+(ay+dy*t)**2<=radius**2;
}
export function moveProjectiles(b,delta,before,onHit,onMiss){
 const flying=b.projectiles;b.projectiles=[];
 for(const shot of flying){
  const t=shot.action.to,p=before.get(t.id)??t,ms=Math.min(delta,shot.remaining);
  if(shot.homingSpeed){
   if(shot.scatter>0){shot.scatter-=ms;}
   else{
    const angle=Math.atan2(t.y-shot.y,t.x-shot.x);
    shot.vx=Math.cos(angle)*shot.homingSpeed;shot.vy=Math.sin(angle)*shot.homingSpeed;
   }
  }
  const end=point(shot.x+shot.vx*ms/1000,shot.y+shot.vy*ms/1000);
  if(shot.homingSpeed){end.x=clamp(end.x,1,99);end.y=clamp(end.y,1,99);}
  const targetEnd=ms===delta?t:point(p.x+(t.x-p.x)*ms/delta,p.y+(t.y-p.y)*ms/delta);
  if(shot.pierce){
   const state=shot.pierce,foes=b[t.side===0?'a':'e'],length2=(end.x-shot.x)**2+(end.y-shot.y)**2||1;
   const contacts=[];
   for(const target of foes){
    if(!target.cur||state.hit.has(target.id)||((target.cloakActs||target.celestialHidden)&&!(target===t&&shot.action.pierceHidden))||target.tempKind==='afterimage'&&!target.decoyActive)continue;
    const prior=before.get(target.id)??target,next=ms===delta?target:point(prior.x+(target.x-prior.x)*ms/delta,prior.y+(target.y-prior.y)*ms/delta);
    if(!projectileContact(shot,end,prior,next,shot.radius))continue;
    const order=((prior.x-shot.x)*(end.x-shot.x)+(prior.y-shot.y)*(end.y-shot.y))/length2;
    contacts.push({target,order});
   }
   contacts.sort((a,c)=>a.order-c.order||a.target.id-c.target.id);
   for(const {target} of contacts){
    if(!target.cur)continue;
    state.hit.add(target.id);
    const consumed=onHit({...shot,action:{...shot.action,to:target,pin:shot.action.pin&&target===t,pierceIndex:state.count},raw:Math.round(shot.raw*(1+state.count*(state.bonus??.5)))});
    if(consumed===true){state.count=state.max;break;}
    state.count++;
    if(state.count>=state.max)break;
   }
   Object.assign(shot,end);shot.remaining-=ms;
   if(state.count<state.max&&shot.remaining>0&&end.x>=0&&end.x<=100&&end.y>=0&&end.y<=100)b.projectiles.push(shot);
   else if(!state.count&&t.cur&&foes.includes(t))onMiss(shot);
   continue;
  }
  if(t.cur&&b[t.side===0?'a':'e'].includes(t)&&(shot.action.pierceHidden||(!t.cloakActs&&!t.celestialHidden))&&projectileContact(shot,end,p,targetEnd,shot.radius)){
   onHit(shot);continue;
  }
  Object.assign(shot,end);shot.remaining-=ms;
  if(shot.remaining>0&&end.x>=0&&end.x<=100&&end.y>=0&&end.y<=100&&t.cur)b.projectiles.push(shot);
  else if(t.cur&&b[t.side===0?'a':'e'].includes(t))onMiss(shot);
 }
}
