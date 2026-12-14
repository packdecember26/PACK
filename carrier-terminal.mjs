// A local, fictional circuit board. The numbered pins have no external meaning.
import {seedOf} from './charter.mjs?v=0.0.34';
export const CARRIER_SIDE_RATE=.01;
export const derelictSignal=value=>seedOf(value^0xa65bf0f9)%100===0;
export const boardSeed=(seed,leg,node)=>seedOf(seed^Math.imul(leg+1,0x9e3779b1)^Math.imul(node+1,0x85ebca6b));
export const adjacent=(a,b,size)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<size*size&&b<size*size&&
 Math.abs(a%size-b%size)+Math.abs(Math.floor(a/size)-Math.floor(b/size))===1;
export function carrierBoard(seed){
 const size=5,random=()=>{seed=seedOf(seed+0x9e3779b9);return (seed>>>0)/2**32;};
 // Start with a spanning path, then rewire its ends without breaking adjacency.
 let track=Array.from({length:25},(_,i)=>Math.floor(i/5)*5+(Math.floor(i/5)%2?4-i%5:i%5));
 for(let i=0;i<110;i++){
  if(random()<.5)track.reverse();
  const near=track.map((x,j)=>j>1&&adjacent(x,track[0],size)?j:-1).filter(j=>j>0);
  if(!near.length)continue;
  const j=near[Math.floor(random()*near.length)];
  track=[...track.slice(0,j).reverse(),...track.slice(j)];
 }
 const lengths=[3,4,5,6,7],pairs=[],solution=[],used=new Set();
 for(let i=0;i<5;i++){
  const n=lengths.splice(Math.floor(random()*lengths.length),1)[0],path=track.splice(0,n);
  let code=1000+Math.floor(random()*9000);
  while(used.has(code))code=1000+(code-999)%9000;
  used.add(code);pairs.push({code,start:path[0],end:path.at(-1)});solution.push(path);
 }
 return {size,pairs,solution};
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
