export const GEMS_PER_LEVEL=3;
export const VETERAN_LEVEL=1000;
export const ENDGAME_LEVEL=2000;
const ENDGAME_MULTIPLIER=10n;
const LIMIT=BigInt(Number.MAX_SAFE_INTEGER);
const STAIR=BigInt(VETERAN_LEVEL);
const ENDGAME_OFFSET=BigInt(ENDGAME_LEVEL)-STAIR;
const asInt=(value,fallback=0)=>Number.isSafeInteger(value)&&value>=0?BigInt(value):BigInt(fallback);
const veteranCost=n=>1000n+25n*n+n*(n+1n)/2n;
const levelCost=n=>veteranCost(n)*(n>=ENDGAME_OFFSET?ENDGAME_MULTIPLIER:1n);
export function xpForNextLevel(level){
 const at=asInt(level,1);
 return Number(at<STAIR?100n:levelCost(at-STAIR));
}
// Total cost of buying the first n veteran levels. This avoids looping per level
// for large claims, and exact arithmetic preserves the remainder at thresholds.
const veteranPrefix=n=>1000n*n+25n*n*(n-1n)/2n+n*(n-1n)*(n+1n)/6n;
const endgameStartCost=veteranPrefix(ENDGAME_OFFSET);
const progressPrefix=n=>{
 const base=veteranPrefix(n);
 return n<=ENDGAME_OFFSET?base:base+(ENDGAME_MULTIPLIER-1n)*(base-endgameStartCost);
};
function applyXP(s,xp,awardGems){
 const current=asInt(s.level,1)||1n;
 let at=current,pool=asInt(s.xp)+asInt(xp);
 if(at<STAIR){
  const available=pool/100n,needed=STAIR-at;
  const levels=available<needed?available:needed;
  at+=levels;pool-=levels*100n;
 }
 if(at>=STAIR&&at<LIMIT){
  const n=at-STAIR,next=levelCost(n);
  if(pool>=next){
   const before=progressPrefix(n);
   let lo=1n,hi=pool/next;
   if(hi>LIMIT-at)hi=LIMIT-at;
   while(lo<hi){
    const mid=(lo+hi+1n)/2n;
    if(progressPrefix(n+mid)-before<=pool)lo=mid;
    else hi=mid-1n;
   }
   pool-=progressPrefix(n+lo)-before;at+=lo;
  }
 }
 s.level=Number(at);
 s.xp=Number(pool>LIMIT?LIMIT:pool);
 if(awardGems){
  const gems=asInt(s.gems)+(at-current)*BigInt(GEMS_PER_LEVEL);
  s.gems=Number(gems>LIMIT?LIMIT:gems);
 }
}
export const normalizeProgressXP=s=>applyXP(s,0,false);
export const grantProgressXP=(s,xp,{awardGems=true}={})=>applyXP(s,xp,awardGems);
