import {byFateName} from './roster.mjs?v=0.0.14';
export const CLASS = Object.freeze({
 Healer:['H','Support','Mend: heals the most wounded ally in range.'],
 Cleric:['C','Support','Absolution: melee hits heal nearby wounded allies.'],
 Priestess:['Pr','Support','Blessing: marks an ally; their next strike heals them.'],
 Assassin:['A','Flanker','Ambush: the first clear strike on a target deals extra damage.'],
 Warrior:['W','Damage','Momentum: consecutive hits on one target build damage.'],
 Knight:['K','Damage','Charge: rushes a nearby enemy and interrupts their next action.'],
 Paladin:['P','Tank','Escort: shields a threatened ally in range.'],
 Templar:['T','Tank','Sanctuary: holds a circle that reduces damage to allies inside.'],
 Guardian:['G','Tank','Interpose: steps into a strike and takes the hit for an ally.']
});
export const classOf=f=>Object.hasOwn(CLASS,f.klass)?f.klass:byFateName.get(f.name)?.klass??(f.role==='Tank'?'Guardian':f.role==='Support'?'Healer':'Warrior');
export const fighterRole=f=>CLASS[classOf(f)][1];
