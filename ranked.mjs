export const RANKED_START=500;
export const ELO_MAX=9999;
export const RANKS=Object.freeze([
 ['Iron',0],['Bronze',500],['Silver',800],['Gold',1100],['Platinum',1400],
 ['Diamond',1700],['Ascendant',2000],['Immortal',2400],['Divine',2800],
 ['Eternal',3200],['Pandemonium',3800]
].map(([name,min])=>Object.freeze({name,min})));
const integer=(v,fallback=0)=>Number.isSafeInteger(v)&&v>=0?v:fallback;
const bounded=elo=>Math.min(ELO_MAX,Math.max(0,Math.round(elo)));
export function normalizeRanked(raw){
 return {elo:bounded(integer(raw?.elo,RANKED_START)),wins:integer(raw?.wins),losses:integer(raw?.losses)};
}
export function rankOf(elo){
 const numeric=bounded(integer(elo,RANKED_START));
 const index=RANKS.findLastIndex(rank=>rank.min<=numeric);
 return {...RANKS[index],next:RANKS[index+1]??null};
}
export function rankedOpponent(elo,rng=Math.random){
 const before=bounded(integer(elo,RANKED_START));
 const opponent=bounded(before+Math.round((rng()*2-1)*80));
 return {before,opponent,rankBefore:rankOf(before).name,opponentRank:rankOf(opponent).name};
}
export function settleRanked(state,match,won){
 const current=normalizeRanked(state);
 const expected=1/(1+10**((match.opponent-match.before)/400));
 const shift=Math.round(48*((won?1:0)-expected));
 const after=bounded(current.elo+shift);
 const result={...match,after,delta:after-current.elo,rankAfter:rankOf(after).name};
 return {record:{elo:after,wins:Math.min(Number.MAX_SAFE_INTEGER,current.wins+(won?1:0)),losses:Math.min(Number.MAX_SAFE_INTEGER,current.losses+(won?0:1))},result};
}
// Progress follows opponent Elo and is independent of player inventory and win count.
const LEVEL_AT_RANK=[1,1,3,7,13,21,31,46,62,77,99];
export function rankedProfile(rating){
 const elo=bounded(integer(rating,RANKED_START));
 const band=RANKS.findLastIndex(r=>r.min<=elo),rank=RANKS[band],next=RANKS[band+1];
 const t=next?(elo-rank.min)/(next.min-rank.min):0;
 const level=next?Math.floor(LEVEL_AT_RANK[band]+(LEVEL_AT_RANK[band+1]-LEVEL_AT_RANK[band])*t):99;
 const gear=elo<800?0:level>=99?4:level>=50?3:level>=20?2:1;
 const gearLevel=Math.min(99,Math.max(1,Math.floor((elo-800)/45)+1));
 // Keep the starter ladder gentle; after the level cap, Elo still adds strength.
 const strength=.39+Math.min(1400,elo)*.00042+Math.max(0,elo-3800)*.00019;
 return {level,gear,gearLevel,strength,squadSize:elo>=800?3:2};
}
export const rankedStrength=rating=>rankedProfile(rating).strength;
export const quickMatchRewards=won=>won?{units:150,xp:25}:{units:10,xp:5};
export const rankedRewards=won=>{
 const fast=quickMatchRewards(won);
 return {units:Math.floor(fast.units*1.5),xp:Math.floor(fast.xp*1.5)};
};
const receiptId=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export function rankedReceipts(value){
 return Array.isArray(value)?[...new Set(value.filter(x=>typeof x==='string'&&receiptId.test(x)))].slice(-256):[];
}
export function rankedRewardReceipt(state,request,won){
 if(typeof request!=='string'||!receiptId.test(request)||typeof won!=='boolean')return null;
 const known=rankedReceipts(state.onlineRankReceipts);
 if(known.includes(request))return null;
 state.onlineRankReceipts=[...known,request].slice(-256);
 return rankedRewards(won);
}
const RANK_COLORS=Object.freeze(['#bcc8d2','#edaa78','#e1e7f4','#ffe084','#8ee8d3','#8edaff','#c7aeff','#ffa0ac','#fff2bc','#8af5ff','#ff99e5']);
export const PLACEMENT_MATCHES=10;
export function currentPlacement(payload){
 const p=payload?.placement??payload?.record?.placement;
 if(!p||!Number.isInteger(p.played)||p.played<0||p.played>PLACEMENT_MATCHES)return null;
 const projected=RANKS.some(r=>r.name===p.projected)?p.projected:rankOf(payload?.elo??payload?.record?.elo).name;
 return {played:p.played,required:PLACEMENT_MATCHES,wins:p.wins??0,losses:p.losses??0,projected,complete:p.played===PLACEMENT_MATCHES&&p.complete===true};
}
export function rankReveal(match){
 const current=rankOf(match.after),before=rankOf(match.before);
 const index=RANKS.findIndex(r=>r.name===current.name);
 return {name:current.name,color:RANK_COLORS[index],promoted:current.min>before.min};
}
