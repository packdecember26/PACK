// A local, fictional circuit board. The numbered pins have no external meaning.
import {seedOf} from './charter.mjs?v=0.1.218';
export const CARRIER_SIDE_RATE=.01;
export const derelictSignal=value=>seedOf(value^0xa65bf0f9)%100===0;
export const boardSeed=(seed,leg,node)=>seedOf(seed^Math.imul(leg+1,0x9e3779b1)^Math.imul(node+1,0x85ebca6b));
export const adjacent=(a,b,size)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<size*size&&b<size*size&&
 Math.abs(a%size-b%size)+Math.abs(Math.floor(a/size)-Math.floor(b/size))===1;
export const DERELICT_REWARD_MULTIPLIER=10;
export const CARRIER_BOARD_SIZE=8,CARRIER_CIRCUITS=8;
const manhattan=(a,b,size)=>Math.abs(a%size-b%size)+Math.abs(Math.floor(a/size)-Math.floor(b/size));
const candidateLengths=[7,7,8,8,8,8,9,9];
export function carrierBoard(seed){
 const size=CARRIER_BOARD_SIZE,random=()=>{seed=seedOf(seed+0x9e3779b9);return (seed>>>0)/2**32;};
 let track=Array.from({length:size*size},(_,i)=>Math.floor(i/size)*size+(Math.floor(i/size)%2?size-1-i%size:i%size));
 if(random()<.5)track=track.map(n=>n%size*size+Math.floor(n/size));
 let best=null,bestScore=-Infinity;
 // Endpoint rewiring preserves a Hamiltonian track. Sample several valid
 // partitions and favor distant pins that still require nonshortest routes.
 for(let attempt=0;attempt<18;attempt++){
  for(let j=0;j<65;j++){
   if(random()<.5)track.reverse();
   const near=[];
   for(let k=2;k<track.length;k++)if(adjacent(track[k],track[0],size))near.push(k);
   if(near.length){
    const cut=near[Math.floor(random()*near.length)];
    track=track.slice(0,cut).reverse().concat(track.slice(cut));
   }
  }
  for(let variant=0;variant<8;variant++){
   let cursor=0;
   const lengths=candidateLengths.slice();
   const routes=Array.from({length:CARRIER_CIRCUITS},()=>{
    const n=lengths.splice(Math.floor(random()*lengths.length),1)[0],route=track.slice(cursor,cursor+n);
    cursor+=n;return route;
   });
   let score=0;
   for(const route of routes){
    const separation=manhattan(route[0],route.at(-1),size),detour=route.length-1-separation;
    score+=separation===1?-24:Math.min(5,separation)+Math.min(4,detour)+(detour>=2&&separation>=3?5:0);
   }
   if(score>bestScore){bestScore=score;best=routes;}
  }
 }
 const used=new Set(),pairs=best.map(route=>{
  let code=1000+Math.floor(random()*9000);
  while(used.has(code))code=1000+(code-999)%9000;
  used.add(code);return {code,start:route[0],end:route.at(-1)};
 });
 return {size,pairs,solution:best};
}
// Browsers can coalesce fast swipes past intermediate cells. Fill an
// unambiguous straight segment only; never guess around a diagonal corner.
export function straightCircuitCells(from,to,size){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=size*size||to>=size*size||from===to)return [];
 const step=from%size===to%size?size:Math.floor(from/size)===Math.floor(to/size)?1:0;
 if(!step)return [to];
 const direction=Math.sign(to-from);
 return Array.from({length:Math.abs(to-from)/step},(_,i)=>from+direction*step*(i+1));
}
export const pairAt=(board,cell)=>board.pairs.findIndex(x=>x.start===cell||x.end===cell);
export function pairPowered(board,path,i){
 const p=board.pairs[i];return Boolean(path?.length>1&&((path[0]===p.start&&path.at(-1)===p.end)||(path[0]===p.end&&path.at(-1)===p.start)));
}
export function circuitSolved(board,paths){
 if(!Array.isArray(paths)||paths.length!==board.pairs.length)return false;
 const occupied=new Set();
 return paths.every((p,i)=>Array.isArray(p)&&pairPowered(board,p,i)&&p.every((cell,j)=>{
  const pin=pairAt(board,cell);
  if(occupied.has(cell)||(pin!==-1&&pin!==i)||(j>0&&!adjacent(p[j-1],cell,board.size)))return false;
  occupied.add(cell);return true;
 }))&&occupied.size===board.size**2;
}
export function startCircuit(board,paths,cell){
 const pin=pairAt(board,cell);
 if(pin>=0){paths[pin]=[cell];return pin;}
 const i=paths.findIndex(p=>p.includes(cell));
 if(i>=0)paths[i]=paths[i].slice(0,paths[i].indexOf(cell)+1);
 return i;
}
export function extendCircuit(board,paths,i,cell){
 const p=paths[i];if(!p?.length||p.at(-1)===cell||!adjacent(p.at(-1),cell,board.size))return false;
 const back=p.indexOf(cell);
 if(back>=0){paths[i]=p.slice(0,back+1);return true;}
 if(pairPowered(board,p,i)||paths.some((other,j)=>j!==i&&other.includes(cell)))return false;
 const pin=pairAt(board,cell);
 if(pin!==-1&&pin!==i)return false;
 p.push(cell);return true;
}
