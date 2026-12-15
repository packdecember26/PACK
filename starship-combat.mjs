const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const angle=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
export const STARSHIP_DUEL_CHANCE=.1;
export const SHIP_RANGE=68;
export const rollsShipDuel=(roll,godEncounter=false)=>!godEncounter&&roll>=1-STARSHIP_DUEL_CHANCE;
export function shipFlightStats(handling,travel){
 // Handling contributes three times as much per point of stat as travel speed.
 const agility=0.75*(handling/100)+0.25*(travel/100);
 return {accel:49*agility,turn:4.5*agility,top:13+10*agility};
}
function evade(f,shots,now){
 if((f.evadeUntil??0)>now)return f.evadeHeading;
 if((f.evadeReady??0)>now)return null;
 let soon=.56,threat;
 for(const shot of shots){
  if(shot.action.to!==f)continue;
  const dx=f.x-shot.x,dy=f.y-shot.y,t=(dx*shot.vx+dy*shot.vy)/(shot.vx**2+shot.vy**2);
  if(t<.12||t>=soon||Math.hypot(dx-shot.vx*t,dy-shot.vy*t)>shot.radius+7)continue;
  threat=shot;soon=t;
 }
 if(!threat)return null;
 const left=Math.atan2(threat.vy,threat.vx)+Math.PI/2;
 const room=h=>Math.min(f.x+Math.cos(h)*11-12,88-f.x-Math.cos(h)*11,f.y+Math.sin(h)*11-13,86-f.y-Math.sin(h)*11);
 f.evadeHeading=room(left)>room(left+Math.PI)?left:left+Math.PI;
 f.evadeUntil=now+450;f.evadeReady=now+(2200+f.side*430)/shipFlightStats(f.handling,f.travel).turn*4.5;
 return f.evadeHeading;
}
export function flyStarships(b,ms){
 const dt=ms/1000,ships=[...b.a,...b.e],positions=ships.map(f=>({x:f.x,y:f.y}));
 ships.forEach((f,i)=>{
  const other=ships[1-i],p=positions[1-i];if(!f.cur||!other?.cur)return;
  const x=p.x-f.x,y=p.y-f.y,d=Math.hypot(x,y)||1,radial=clamp((d-40)/22,-1,1);
  const spin=1;
  const inwardX=clamp((f.x-50)/32,-1,1),inwardY=clamp((f.y-50)/31,-1,1);
  const orbit=Math.atan2((y*radial+x*.83*spin)/d-inwardY*.65,(x*radial-y*.83*spin)/d-inwardX*.65);
  const evasion=evade(f,b.projectiles,b.timeMs);
  const target=evasion??orbit;
  const motion=shipFlightStats(f.handling,f.travel),top=motion.top*(evasion==null?.69:1.26);
  f.heading??=f.facing;
  const turn=motion.turn*dt*(evasion==null?1:1.7);
  f.heading+=clamp(angle(f.heading,target),-turn,turn);
  const vx=Math.cos(f.heading)*top,vy=Math.sin(f.heading)*top,ax=vx-(f.vx??0),ay=vy-(f.vy??0);
  const accel=Math.min(1,motion.accel*dt*(evasion==null?1:1.8)/(Math.hypot(ax,ay)||1));
  f.vx=(f.vx??0)+ax*accel;f.vy=(f.vy??0)+ay*accel;
  const nx=clamp(f.x+f.vx*dt,12,88),ny=clamp(f.y+f.vy*dt,13,86);
  if((nx===12&&f.vx<0)||(nx===88&&f.vx>0))f.vx=0;
  if((ny===13&&f.vy<0)||(ny===86&&f.vy>0))f.vy=0;
  if(Math.hypot(nx-p.x,ny-p.y)>13||d<13&&Math.hypot(nx-p.x,ny-p.y)>d){f.x=nx;f.y=ny;}
 });
}
