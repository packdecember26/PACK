// Spatial preferences only: combat effects still apply in the battle engine.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const damageZone=z=>z.kind==='damage'||z.kind==='hazard'||z.kind==='damage-zone';
const liveZone=(z,ms)=>z.radius>0&&z.until>ms;
const DIRECTIONS=Array.from({length:16},(_,i)=>{
 const angle=i*Math.PI/8;return [Math.cos(angle),Math.sin(angle)];
});

export function steerZones(f,desired,step,{zones,timeMs,inside,blocked,objective=null,seekFlowers=false}){
 if(!(step>0))return desired;
 const nearby=zones.filter(z=>liveZone(z,timeMs)&&distance(f,z)<=z.radius+22);
 const hazards=nearby.filter(z=>z.side!==f.side&&(z.kind==='weaken'||z.kind==='celestial-tear'||damageZone(z)));
 const benefits=nearby.filter(z=>z.side===f.side&&z.owner!==f.id&&
  (z.kind==='shield-spike'||z.kind==='cover'||z.kind==='mythic-ring'||z.kind==='celestial-tear'||(z.kind==='flowers'&&seekFlowers)));
 if(!hazards.length&&!benefits.length)return desired;

 const horizon=10,ux=desired.x-f.x,uy=desired.y-f.y,normalLength=Math.hypot(ux,uy);
 const weights=z=>damageZone(z)?3.8:2.4;
 const overlap=(p,z)=>z.radius-distance(p,z);
 // Reward moving deeper out of danger even where no sampled point clears its rim.
 const dangerAt=p=>hazards.reduce((n,z)=>n+weights(z)*clamp(1+overlap(p,z)/9,0,3.25),0);
 const benefitAt=p=>benefits.reduce((n,z)=>{
  const weight=z.kind==='shield-spike'?2.5:z.kind==='cover'?1.65:2.4;
  return Math.max(n,weight*clamp(1+overlap(p,z)/12,0,1.4));
 },0);
 const wasInDanger=hazards.some(z=>overlap(f,z)>=0);
 const inactive=timeMs-(f.lastContribution??0)>2800;
 const startDistance=objective?distance(f,objective.target):0;
 const inconvenience=(p)=>{
  if(!objective)return 0;
  const d=distance(p,objective.target),{range}=objective;
  // Protection can't tempt a combatant to leave attack/healing range.
  if(startDistance<=range)return Math.max(0,d-range)*(wasInDanger?.12:.65);
  return (d-startDistance)*(inactive?.6:.24);
 };
 const score=(point,near,alignment)=>{
  // Check the route as well as its destination so skirting a field beats cutting through it.
  const mid={x:(f.x+point.x)/2,y:(f.y+point.y)/2};
  const hazardScale=wasInDanger?1.9:inactive?.64:1;
  const benefitScale=hazards.some(z=>overlap(point,z)>0)?0:
   objective&&startDistance>objective.range?(inactive?0:.27):1;
  const shortfall=Math.max(0,distance(f,point)<2?2-distance(f,point):0);
  return alignment*1.4-(dangerAt(near)*.30+dangerAt(mid)*.36+dangerAt(point)*.64)*hazardScale
   +benefitAt(point)*benefitScale-inconvenience(point)-shortfall*.1;
 };
 const probe=(dx,dy,len)=>inside({x:f.x+dx*len,y:f.y+dy*len});
 const nx=normalLength>0?ux/normalLength:0,ny=normalLength>0?uy/normalLength:0;
 // When avoidance is urgent, don't let a colliding baseline win the comparison.
 let result=desired,best=blocked(desired)?-Infinity:
  score(probe(nx,ny,horizon),desired,normalLength>0?1:0)+.15;
 // Keep idle backliners at their post unless there is an actual change in zone safety.
 if(!normalLength)best+=.45;
 for(const [dx,dy] of DIRECTIONS){
  const near=probe(dx,dy,Math.max(normalLength,step*.72));
  if(distance(f,near)<.018||blocked(near))continue;
  const value=score(probe(dx,dy,horizon),near,dx*nx+dy*ny);
  if(value>best+.13){best=value;result=near;}
 }
 return result;
}
