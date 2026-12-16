// Keep V11 and earlier replay rules fixed. New values are shared by card copy and combat.
export const abilityLevel=f=>Math.max(1,Math.min(99,Math.floor(Number(f?.lv)||1)));
export const signatureLevelFactor=lv=>1+(abilityLevel({lv})-1)/1960;
export function goddessNumber(b,f,base,direction='up'){
 if(!b?.fullGoddessScaling||f?.type==='Therian'||f?.crewRole||f?.starship||f?.charterEnemy)return base;
 const lv=abilityLevel(f),growth=(lv-1)/1960;
 if(direction==='count')return base+Number(lv>=75);
 return base*(direction==='down'?1-growth:1+growth);
}
