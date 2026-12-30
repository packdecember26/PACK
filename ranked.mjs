export const RANKED_START=500;
export const ELO_MAX=9999;
export const RANK_DECAY_PERIOD_MS=100*24*60*60*1000;
// Established offline ladders use the original rollout timestamp; one tier per 100 days.
const LEGACY_RANK_DECAY_START=Date.parse('2026-12-20T02:01:25Z');
export const RANKS=Object.freeze([
 ['Iron',0],['Bronze',500],['Silver',800],['Gold',1100],['Platinum',1400],
 ['Diamond',1700],['Ascendant',2000],['Immortal',2400],['Divine',2800],
 ['Eternal',3200],['Pandemonium',3800]
].map(([name,min])=>Object.freeze({name,min})));
const integer=(v,fallback=0)=>Number.isSafeInteger(v)&&v>=0?v:fallback;
const bounded=elo=>Math.min(ELO_MAX,Math.max(0,Math.round(elo)));
export function normalizeRanked(raw){
 const lastPlayedAt=integer(raw?.lastPlayedAt);
 return {elo:bounded(integer(raw?.elo,RANKED_START)),wins:integer(raw?.wins),losses:integer(raw?.losses),
  ...(lastPlayedAt?{lastPlayedAt}:{})};
}
export function rankedInactivity(record,now=Date.now()){
 const current=normalizeRanked(record);
 const activity=current.lastPlayedAt??(current.wins||current.losses?LEGACY_RANK_DECAY_START:0);
 const elapsed=activity?Math.max(0,Math.floor((now-activity)/RANK_DECAY_PERIOD_MS)):0;
 const tier=RANKS.findLastIndex(rank=>rank.min<=current.elo);
 const elo=elapsed?RANKS[Math.max(0,tier-elapsed)].min:current.elo;
 return {elo,lost:current.elo-elo,nextAt:activity&&elo>0?activity+(elapsed+1)*RANK_DECAY_PERIOD_MS:null};
}
export function settleLocalRanked(record,match,won,now=Date.now()){
 const current=normalizeRanked(record),{elo}=rankedInactivity(current,now);
 const change=settleRanked({...current,elo},{...match,before:elo,rankBefore:rankOf(elo).name},won);
 return {...change,record:{...change.record,lastPlayedAt:now}};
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
// V7 ladder opponents progress independently of the player's inventory.
const CHALLENGE_LEVELS=[1,1,4,18,35,52,72,99,99,99,99];
const CHALLENGE_GEAR_LEVELS=[1,1,8,22,40,60,78,90,99,99,99];
const CHALLENGE_FATE_TIERS=[
 [0,0,0],[0,0,0],[1,0,0],[2,1,1],[3,2,2],[4,3,3],
 [5,4,4],[5,5,5],[6,6,5],[7,6,6],[7,7,7]
];
export function rankedChallengeProfile(rating){
 const elo=bounded(integer(rating,RANKED_START));
 const band=RANKS.findLastIndex(r=>r.min<=elo),next=RANKS[band+1];
 const t=next?(elo-RANKS[band].min)/(next.min-RANKS[band].min):0;
 const progress=levels=>next?Math.floor(levels[band]+(levels[band+1]-levels[band])*t):levels[band];
 const squadSize=elo>=800?3:2,level=progress(CHALLENGE_LEVELS),gearLevel=progress(CHALLENGE_GEAR_LEVELS);
 const tiers=(elo>=3540?[7,7,7]:CHALLENGE_FATE_TIERS[band]).slice(0,squadSize);
 const gear=elo<800?0:level>=99?4:level>=50?3:level>=20?2:1;
 const gearTier=gearLevel<99?2:elo>=3540?7:elo>=3200?6:5;
 const strength=.39+Math.min(1400,elo)*.00036+Math.max(0,Math.min(2600,elo-1400))*.000045+
  Math.max(0,elo-4000)*.000025;
 return {level,gear,gearLevel,gearTier,strength,squadSize,tiers,apex:elo>=3600,
  apexScale:.44+Math.min(6400,Math.max(0,elo-3600))*.000045};
}

// V15 changes enemy strength only; V7–14 replays retain their original profile.
export function rankedEliteProfile(rating){
 const base=rankedChallengeProfile(rating),elo=bounded(integer(rating,RANKED_START));
 const ramp=Math.max(0,elo-800);
 if(ramp===0)return base;
 // Ramp smoothly rather than adding sharp stat jumps at promotion thresholds.
 const boost=1+Math.min(1200,ramp)*.00055+Math.max(0,Math.min(1800,ramp-1200))*.0005+
  Math.max(0,ramp-3000)*.00012;
 const level=Math.min(99,base.level+Math.floor(ramp/65));
 const gear=elo<800?0:level>=99?4:level>=50?3:level>=20?2:1;
 const gearLevel=Math.min(99,base.gearLevel+Math.floor(ramp/85));
 const gearTier=gearLevel<99?base.gearTier:elo>=3540?7:elo>=2800?6:5;
 const tiers=elo>=1400&&elo<2000?[...base.tiers.slice(0,1),base.tiers[0],...base.tiers.slice(2)]:base.tiers;
 return {...base,level,gear,gearLevel,gearTier,tiers,strength:base.strength*boost,
  apexScale:base.apexScale*(1+Math.min(1.05,(boost-1)*.61))};
}

export const rankedStrength=rating=>rankedProfile(rating).strength;
export const quickMatchRewards=won=>won?{units:150,xp:25}:{units:10,xp:5};
export const rankedRewards=won=>{
 const fast=quickMatchRewards(won);
 return {units:fast.units*3,xp:fast.xp*3};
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
