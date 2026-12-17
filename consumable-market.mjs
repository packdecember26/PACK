// A personal, hourly market. Matching items in opposed pairs balances the direction
// of every tick across the catalog without netting or comparing players' trades.
export const INVENTORY_MARKET_HOUR_MS=3_600_000;
export const inventoryMarketHour=(now=Date.now())=>Math.floor(now/INVENTORY_MARKET_HOUR_MS);
const PERIOD=168, SAMPLE_LIMIT=12;
const shifts=Array.from({length:199},(_,i)=>i-99).filter(n=>n===0||Math.abs(n)>=10&&Math.abs(n)<=50||Math.abs(n)>=60);
const shown=n=>n===99?100:n;
const adj=new Map(shifts.map(n=>[n,shifts.filter(m=>m!==n&&Math.max(Math.abs(shown(m)-shown(n)),Math.abs(shown(-m)-shown(-n)))<=10)]));
const cache=new Map();
function random(seed){
 let x=seed>>>0;
 return count=>{
  x=(x+0x9e3779b9)>>>0;
  let z=Math.imul(x^(x>>>16),0x21f0aaad);
  z=Math.imul(z^(z>>>15),0x735a2d97);
  return ((z^(z>>>15))>>>0)%count;
 };
}
function returnable(start){
 const table=[new Set([start])];
 for(let steps=1;steps<PERIOD;steps++){
  const previous=table.at(-1);
  if(previous.size===shifts.length){table.push(previous);continue;}
  table.push(new Set(shifts.filter(n=>adj.get(n).some(next=>previous.has(next)))));
 }
 return table;
}
function schedule(seed,week,keys){
 const id=JSON.stringify([seed,week,keys]);
 if(cache.has(id))return cache.get(id);
 const seeded=random(seed^0x12dfa89b),pairing=[...keys];
 for(let i=pairing.length-1;i>0;i--){
  const j=seeded(i+1);[pairing[i],pairing[j]]=[pairing[j],pairing[i]];
 }
 const weekRoll=random(seed^Math.imul(week,0x5bd1e995));
 const out=new Map();
 for(let i=0;i+1<pairing.length;i+=2){
  const anchor=shifts[seeded(shifts.length)],returnPath=returnable(anchor),series=[anchor];
  let n=anchor;
  for(let hour=1;hour<PERIOD;hour++){
   const legal=adj.get(n).filter(m=>returnPath[PERIOD-hour].has(m));
   const up=legal.filter(m=>m>n),down=legal.filter(m=>m<n);
   const candidates=up.length&&down.length?(weekRoll(2)===0?up:down):up.length?up:down;
   n=candidates[weekRoll(candidates.length)];series.push(n);
  }
  out.set(pairing[i],series.map(shown));out.set(pairing[i+1],series.map(n=>shown(-n)));
 }
 if(cache.size>=SAMPLE_LIMIT)cache.delete(cache.keys().next().value);
 cache.set(id,out);return out;
}
export function inventoryMarketPercent(seed,key,keys,now=Date.now()){
 const hour=inventoryMarketHour(now);
 if(!Number.isSafeInteger(hour))return 0;
 const week=Math.floor(hour/PERIOD);
 return schedule(seed>>>0,week,keys).get(key)?.[hour-week*PERIOD]??0;
}
export function inventoryMarketBadge(percent){
 const label=percent===0?'Average price':Math.abs(percent)+'% '+(percent>0?'above':'below')+' average price';
 if(!percent)return {mark:'─',tone:'average',label};
 const up=percent>0,bold=Math.abs(percent)>=60;
 return {mark:up?(bold?'▲▲':'▲'):(bold?'▼▼':'▼'),tone:(up?'up':'down')+(bold?' double':''),label};
}
export function inventoryMarketValue(base,percent){
 return base>0?Math.max(1,Math.round(base*(100+percent)/100)):0;
}
