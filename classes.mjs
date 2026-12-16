import {byFateName} from './roster.mjs?v=0.1.114';
export const CLASS = Object.freeze({
 Healer:['H','Support','Heals up to two teammates from a distance. Only attacks if she is the last one alive.'],
 Cleric:['C','Support','Successful hits bank 50% of her HEAL, up to twice her HEAL. She releases it to the most injured nearby teammate at or below 35% HP.'],
 Priestess:['Pr','Support','Attacks and heals one teammate at the same time. That teammate deals more damage on their next attack.'],
 Assassin:['A','Flanker','Targets the enemy with the least health left. Moves behind enemies to deal extra damage while they face away.'],
 Warrior:['W','Damage','Targets the strongest enemy. Hits harder the longer she keeps attacking the same enemy.'],
 Knight:['K','Damage','Interpose · Every 8s, she can lunge to parry a melee hit aimed at a nearby Healer or Priestess and interrupt the attacker for 0.9s.'],
 Paladin:['P','Tank','When she attacks, nearby allies gain armor and recover a little health.'],
 Templar:['T','Tank','Sanctuary Break · Successful hits mark the ground for 4s. The first enemy to act inside loses a shield or armor and is delayed by 1s.'],
 Guardian:['G','Tank','A hit that deals damage creates an area around her. She takes damage for allies inside and takes less damage for each enemy targeting her.']
});
export const classOf=f=>Object.hasOwn(CLASS,f.klass)?f.klass:byFateName.get(f.name)?.klass??(f.role==='Tank'?'Guardian':f.role==='Support'?'Healer':'Warrior');
export const fighterRole=f=>CLASS[classOf(f)][1];
