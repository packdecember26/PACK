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
// Rated opponents draw strength from their own rating, never from the player's team or win count.
export const rankedStrength=rating=>.39+.00015*rating+.00000027*rating**2;
export const rankedRewards=won=>won?{units:190,xp:30}:{units:10,xp:5};
const RANK_COLORS=Object.freeze(['#bcc8d2','#edaa78','#e1e7f4','#ffe084','#8ee8d3','#8edaff','#c7aeff','#ffa0ac','#fff2bc','#8af5ff','#ff99e5']);
export function rankReveal(match){
 const current=rankOf(match.after),before=rankOf(match.before);
 const index=RANKS.findIndex(r=>r.name===current.name);
 return {name:current.name,color:RANK_COLORS[index],promoted:current.min>before.min};
}
