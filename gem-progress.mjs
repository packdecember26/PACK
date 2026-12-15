export const GEMS_PER_LEVEL=3;
export function grantProgressXP(s,xp){
 const total=(s.xp??0)+xp, gained=Math.max(0,Math.floor(total/100));
 s.xp=total-gained*100;
 s.level=(s.level??1)+gained;
 s.gems=Math.min(Number.MAX_SAFE_INTEGER,(s.gems??0)+gained*GEMS_PER_LEVEL);
}
