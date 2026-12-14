// Terrain uses the same percentage coordinates as arena tokens.
export function expeditionWalls(rng){
 const roll=rng(),y=47+Math.floor(rng()*4),offset=Math.round(rng()*6)-3;
 if(roll<.34)return [{x:37+offset,y,w:26,h:6}];
 if(roll<.67)return [{x:20+offset,y,w:15,h:6},{x:65+offset,y:y-1,w:15,h:6}];
 return [{x:25+offset,y,w:19,h:6},{x:60+offset,y:y+1,w:13,h:5}];
}
export function wallBlocks(walls=[],from,to,pad=0){
 return walls.some(({x,y,w,h})=>{
  let enter=0,exit=1;
  for(const [a,b,min,max] of [[from.x,to.x,x-pad,x+w+pad],[from.y,to.y,y-pad,y+h+pad]]){
   const d=b-a;
   if(!d){if(a<min||a>max)return false;continue;}
   const p=(min-a)/d,q=(max-a)/d;
   enter=Math.max(enter,Math.min(p,q));exit=Math.min(exit,Math.max(p,q));
   if(enter>exit)return false;
  }
  return true;
 });
}
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const corners=walls=>walls.flatMap(({x,y,w,h})=>[x-2,x+w+2].flatMap(px=>[y-2,y+h+2].map(py=>({x:px,y:py}))));
export function wallWaypoint(walls,from,to,friend){
 if(!wallBlocks(walls,from,to,.7))return to;
 const pts=[from,to,...corners(walls)],dist=pts.map(()=>Infinity),used=new Set(),first=[];
 dist[0]=0;
 for(let n=0;n<pts.length;n++){
  let i=-1;for(let j=0;j<pts.length;j++)if(!used.has(j)&&(i<0||dist[j]<dist[i]))i=j;
  if(!Number.isFinite(dist[i]))break;
  if(i===1)return first[1]??to;
  used.add(i);
  for(let j=1;j<pts.length;j++)if(!used.has(j)&&!wallBlocks(walls,pts[i],pts[j],.7)){
   const cost=dist[i]+gap(pts[i],pts[j])+(friend&&j>1?Math.max(0,gap(pts[j],friend)-20)*.16:0);
   if(cost<dist[j]){dist[j]=cost;first[j]=i===0?pts[j]:first[i];}
  }
 }
 return from;
}
export function nearbyCover(walls,unit,enemy,friend){
 const viable=corners(walls).filter(p=>gap(p,unit)<13&&gap(p,friend)<26&&wallBlocks(walls,p,enemy)&&!wallBlocks(walls,unit,p,.7));
 return viable.sort((a,b)=>gap(a,unit)-gap(b,unit))[0];
}
