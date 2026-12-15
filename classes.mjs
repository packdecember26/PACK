import {byFateName} from './roster.mjs?v=0.1.49';
export const CLASS = Object.freeze({
 Healer:['H','Support','Heals up to two teammates from a distance. Only attacks if she is the last one alive.'],
 Cleric:['C','Support','Heals one teammate while she attacks. A hit that deals damage also heals her and nearby allies.'],
 Priestess:['Pr','Support','Attacks and heals one teammate at the same time. That teammate deals more damage on their next attack.'],
 Assassin:['A','Flanker','Targets the enemy with the least health left. Moves behind enemies to deal extra damage while they face away.'],
 Warrior:['W','Damage','Targets the strongest enemy. Hits harder the longer she keeps attacking the same enemy.'],
 Knight:['K','Damage','Goes after the enemy targeting your Healer. She can give up her own attack to make that enemy lose their next action.'],
 Paladin:['P','Tank','When she attacks, nearby allies gain armor and recover a little health.'],
 Templar:['T','Tank','A hit that deals damage creates an area that weakens the armor and attacks of enemies inside.'],
 Guardian:['G','Tank','A hit that deals damage creates an area around her. She takes damage for allies inside and takes less damage for each enemy targeting her.']
});
export const classOf=f=>Object.hasOwn(CLASS,f.klass)?f.klass:byFateName.get(f.name)?.klass??(f.role==='Tank'?'Guardian':f.role==='Support'?'Healer':'Warrior');
export const fighterRole=f=>CLASS[classOf(f)][1];
