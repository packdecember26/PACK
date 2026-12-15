// Starsaint signatures belong to named cards, not to the rarity or class as a whole.
export const MYTHIC_RULES=Object.freeze({
 ringChance:.25,ringMs:5000,ringRadius:26,ringHeal:.03,ringDamage:.20,
 disarmChance:.20,disarmMs:2000,rootMs:1500,
 shieldMs:5000,shieldRange:56,shieldDamage:.75,shieldStun:750,
 arrowMs:4000,arrowRange:58,arrowBurstDamage:.40,arrowDamage:.60,
 allyEvasion:.05,silkEvasion:.10
});
export const MYTHIC_TEXT=Object.freeze({
 Ring:'Her damaging hits have a 25% chance to create a rotating ring for 5 seconds. Allies inside heal 3% of max HP per second and deal 20% more damage.',
 Shatter:'Her damaging hits have a 20% chance to disable the enemy’s weapon for 2 seconds.',
 Undead:'The first time she falls in combat, she comes back with half her max HP.',
 Locksmith:'When she blocks damage, the attacker is locked in place for 1.5 seconds.',
 Rime:'Every 5 seconds she can throw a shield that ricochets once. Each hit deals 75% of her attack and stuns a different enemy for 0.75 seconds.',
 Homeward:'At the start of combat, she fires 3 arrows in different directions that home in on one enemy. She then fires a bonus arrow every 4 seconds when an enemy is in range.',
 Silk:'While Silk is alive, other allies have a 5% chance to evade a hit. Silk has a 10% chance. Evaded hits deal no damage.'
});
export const isMythic=(f,name)=>f?.name===name&&!f.tempKind&&!f.crewRole&&!f.starship&&!f.charterEnemy;
export function evasionChance(target,allies){
 if(target.tempKind==='afterimage'||target.crewRole||target.starship)return 0;
 if(isMythic(target,'Silk'))return MYTHIC_RULES.silkEvasion;
 return allies.some(f=>f.cur>0&&isMythic(f,'Silk'))?MYTHIC_RULES.allyEvasion:0;
}
export const inMythicRing=(b,f)=>b.zones.some(z=>z.kind==='mythic-ring'&&z.side===f.side&&z.until>b.timeMs&&Math.hypot(z.x-f.x,z.y-f.y)<=z.radius);
