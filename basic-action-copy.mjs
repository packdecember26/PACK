const copy=Object.freeze({
 Healer:[['Twin Heal','Heals two allies from range, or heals one ally twice.'],['Mercy Bolt','Fires a magic projectile when no ally in range needs healing.']],
 Cleric:[['Mend Strike','Hits a nearby enemy in melee and heals nearby allies.'],['Judgment','Hits a nearby enemy in melee and briefly prevents them from receiving healing.']],
 Priestess:[['Blessing','Heals an ally from range and powers up their next attack.'],['Curse Bolt','Fires a ranged curse at the enemy closest to falling.']],
 Paladin:[['Shelter','Gives armor and a small heal to nearby allies.'],['Shield Bash','Hits the closest enemy.']],
 Templar:[['Ward','Weakens the attacks of nearby enemies.'],['Sunder Armor','Strikes one enemy and lowers their armor.']],
 Guardian:[['Intercede','Takes the next hit meant for a vulnerable ally.'],['Repel','Knocks the nearest enemy back when nobody needs cover.']],
 Knight:[['Intercept','Interrupts an enemy attacking a healer.'],['Silver Thrust','Strikes the closest enemy when no healer is threatened.']],
 Warrior:[['Heavy Cleave','Hits nearby enemies when they bunch up.'],['Challenge','Hits the strongest enemy hard when there is no group to cleave.']],
 Assassin:[['Backstab','Slips behind the most wounded enemy and strikes.'],['Vanish','Evades and repositions when under pressure.']],
 Therian:[['Maul','Charges in and attacks in a burst, or winds up a heavy hit.'],['Dread Roar','Interrupts an enemy from a distance, giving the Therian room to evade.']]
});
export function basicActionCopy(klass){
 return Object.hasOwn(copy,klass)?copy[klass].map(pair=>[...pair]):[];
}
