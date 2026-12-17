import {activeBattleItemCopy} from './infinite-signatures.mjs?v=0.1.160';
// Display and combat share these values. Lv 1 preserves each original ability;
// old ranked replay protocols keep the original values for these effects.
const t=lv=>(Math.min(99,Math.max(1,Math.trunc(Number(lv)||1)))-1)/98;
const ms=(a,b,p)=>Math.round((a+(b-a)*p)/100)*100;
const step=(a,b,p)=>Math.round(a+(b-a)*p);
const fraction=(a,b,p)=>step(a,b,p)/100;
const stats={
 'hush-nail':p=>({lockMs:ms(3000,5000,p),cooldownMs:ms(10000,7000,p)}),
 'votive-salt':p=>({reduction:fraction(40,60,p),cooldownMs:ms(12000,8000,p)}),
 'saints-thread':p=>({heal:fraction(10,25,p),cooldownMs:ms(12000,8000,p)}),
 'sun-wax':p=>({blindMs:ms(3000,5000,p)}),
 'decorated-muleta':p=>({cooldownMs:ms(10000,7000,p),boost:fraction(20,35,p),durationMs:3000}),
 'godsteel-arrowhead':p=>({pierces:2,damage:fraction(50,80,p)}),
 'tongueless-knell':p=>({echo:fraction(40,70,p)}),
 'ashen-blindfold':p=>({delay:Math.ceil(4-2*p),burn:fraction(10,30,p)}),
 'black-glass-eyes':p=>({cooldownMs:ms(5000,2000,p),actions:p===1?2:1}),
 'shadow-powder':p=>({cooldownMs:ms(30000,20000,p),damage:fraction(100,150,p)}),
 earthnectar:p=>({stats:fraction(20,35,p),heal:fraction(75,95,p)}),
 'widowed-hourglass':p=>({summonMs:ms(30000,20000,p),count:3,stats:fraction(50,70,p)}),
 faithpiece:p=>({reflected:fraction(200,275,p)}),
 'sacrilege-whip':p=>({cooldownMs:ms(5000,3500,p),blockMs:ms(1000,2000,p)}),
 'coffin-latch':p=>({sealed:p===1?2:1,blocksUndead:p===1}),
 'necromancy-skull':p=>({delayMs:ms(3000,1500,p),stats:fraction(75,90,p),slow:fraction(40,25,p)})
};
export const itemAbility=(slug,lv)=>Object.hasOwn(stats,slug)?stats[slug](t(lv)):null;
export function combatItemAbility(b,f,slug){
 return itemAbility(slug,b.itemAbilityScaling===false?1:activeBattleItemCopy(f,slug)?.lv);
}
const sec=n=>n/1000+'s';
const pct=n=>Math.round(n*100)+'%';
export function levelledItemDetails(copy){
 const x=itemAbility(copy.slug,copy.lv);
 if(!x)return null;
 switch(copy.slug){
  case 'hush-nail':return [`After breaking an enemy shield, prevent new shields for ${sec(x.lockMs)}. ${sec(x.cooldownMs)} cooldown.`,[['Shield lockout',sec(x.lockMs)],['Cooldown',sec(x.cooldownMs)]]];
  case 'votive-salt':return [`The first unblocked projectile deals ${pct(x.reduction)} less damage to the wearer. Rearms after ${sec(x.cooldownMs)}.`,[['Damage reduction',pct(x.reduction)],['Cooldown',sec(x.cooldownMs)]]];
  case 'saints-thread':return [`Remove a nearby ally’s timed root and restore ${pct(x.heal)} of their max HP. ${sec(x.cooldownMs)} cooldown.`,[['Max HP restored',pct(x.heal)],['Cooldown',sec(x.cooldownMs)]]];
  case 'sun-wax':return [`After healing an ally, blind the next enemy to attack them for ${sec(x.blindMs)}. Blinded enemies are 50% less accurate and keep aiming in their last direction.`,[['Blind duration',sec(x.blindMs)]]];
  case 'decorated-muleta':return [`Every ${sec(x.cooldownMs)}, evade an interrupt and gain ${pct(x.boost)} evasion and attack speed for ${sec(x.durationMs)}.`,[['Cooldown',sec(x.cooldownMs)],['Evasion and attack speed',pct(x.boost)]]];
  case 'godsteel-arrowhead':return [`Ranged attacks pierce through up to ${x.pierces} enemies and gain ${pct(x.damage)} damage per enemy pierced.`,[['Extra damage per pierce',pct(x.damage)]]];
  case 'tongueless-knell':return [`Attacking an illusion, including an afterimage, deals ${pct(x.echo)} of the hit to its caster as well.`,[['Damage echoed to caster',pct(x.echo)]]];
  case 'ashen-blindfold':return [`Focus on one enemy until they fall. ${x.delay} wearer actions after the first hit, burn them for ${pct(x.burn)} of the wearer’s attack.`,[['Burn damage',pct(x.burn)+' of attack'],['Actions until burn',x.delay]]];
  case 'black-glass-eyes':return [`Every ${sec(x.cooldownMs)}, target invisible enemies for up to ${x.actions} ${x.actions===1?'action':'actions'}. Only the wearer can see them.`,[['Cooldown',sec(x.cooldownMs)],['Actions per use',x.actions]]];
  case 'shadow-powder':return [`Every ${sec(x.cooldownMs)}, teleport behind an enemy and backstab them for ${pct(x.damage)} extra damage.`,[['Cooldown',sec(x.cooldownMs)],['Extra backstab damage',pct(x.damage)]]];
  case 'earthnectar':return [`When rooted, empower the next ally you heal: restore ${pct(x.heal)} of their max HP and give them ${pct(x.stats)} bonus stats.`,[['Max HP restored',pct(x.heal)],['Stat bonus',pct(x.stats)]]];
  case 'widowed-hourglass':return [`At ${sec(x.summonMs)}, summon ${x.count} spiders with ${pct(x.stats)} of the wearer’s stats.`,[['Time until summon',sec(x.summonMs)],['Spider stats',pct(x.stats)]]];
  case 'faithpiece':return [`Once per battle at full health, absorb an incoming projectile and fire it back for ${pct(x.reflected)} of its damage.`,[['Returned projectile damage',pct(x.reflected)]]];
  case 'sacrilege-whip':return [`Every ${sec(x.cooldownMs)}, strike a nearby enemy and block their healing for ${sec(x.blockMs)}.`,[['Cooldown',sec(x.cooldownMs)],['Healing block',sec(x.blockMs)]]];
  case 'coffin-latch':return [`The first ${x.sealed===1?'enemy':x.sealed+' enemies'} the wearer defeats cannot be brought back by necromancy.${x.blocksUndead?' Also prevents Undead’s self-revival.':''}`,[['Enemies sealed',x.sealed],['Blocks Undead revival',x.blocksUndead?'Yes':'No']]];
  case 'necromancy-skull':return [`Revive the first ally who falls after ${sec(x.delayMs)} with ${pct(x.stats)} of their original stats and ${pct(x.slow)} less movement speed.`,[['Revival delay',sec(x.delayMs)],['Stats retained',pct(x.stats)],['Movement speed penalty',pct(x.slow)]]];
 }
}
