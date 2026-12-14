import {byFateName} from './roster.mjs?v=0.0.34';
export const CLASS = Object.freeze({
 Healer:['H','Support','Stays back and heals injured allies. Attacks from a distance when no one needs healing.'],
 Cleric:['C','Support','Heals nearby allies when she lands a hit. Can heal or attack from farther away if blocked.'],
 Priestess:['Pr','Support','Gives an ally a boost that heals them when they land their next hit. Attacks from a distance otherwise.'],
 Assassin:['A','Flanker','Circles around enemies and hits harder the first time she catches an enemy off guard.'],
 Warrior:['W','Damage','Hits harder each time she lands another hit on the same enemy in quick succession.'],
 Knight:['K','Damage','Rushes a nearby enemy and briefly stops them from acting.'],
 Paladin:['P','Tank','Shields a nearby injured ally so they take less damage.'],
 Templar:['T','Tank','Creates an area where nearby allies take less damage.'],
 Guardian:['G','Tank','Steps between an attacker and an ally and takes the hit instead.']
});
export const classOf=f=>Object.hasOwn(CLASS,f.klass)?f.klass:byFateName.get(f.name)?.klass??(f.role==='Tank'?'Guardian':f.role==='Support'?'Healer':'Warrior');
export const fighterRole=f=>CLASS[classOf(f)][1];
