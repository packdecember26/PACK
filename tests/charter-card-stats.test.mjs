import test from 'node:test';
import assert from 'node:assert/strict';
import {charterCardStats} from '../charter-card-stats.mjs';
import {fleetItem} from '../fleet.mjs';

const values=card=>Object.fromEntries(charterCardStats(card).rows.map(r=>[r.label,r.value]));

test('Omen gets all seven flight rows and the real current ship level',()=>{
 const first=charterCardStats(fleetItem('omen',1,1));
 assert.equal(first.heading,'Flight specs');
 assert.equal(first.rows.length,7);
 assert.deepEqual(first.rows.map(r=>r.value),['300','48','300%','300%','90%','99%','18']);
 assert.match(first.note,/40% faster/);
 assert.notEqual(values(fleetItem('omen',1,47)).Hull,'300');
});
test('crew, gear and parts get the right level-aware effects',()=>{
 assert.notEqual(values(fleetItem('vesperlace',1,42)).Interval,values(fleetItem('vesperlace',1,1)).Interval);
 assert.equal(values(fleetItem('medkit',1,1))['Heal interval'],'10 s');
 assert.equal(values(fleetItem('medkit',1,99))['Wearer heal'],'25%');
 assert.equal(values(fleetItem('lockbox-spine',1,99))['Extra cargo slots'],'+7');
 assert.equal(values(fleetItem('rescue-flare',1,1))['Heal trigger'],'35%');
 assert.equal(values(fleetItem('widowglass-lattice',1,1))['Activation delay'],'6 s');
});
test('new and installed structures show actual bonuses; consumables have effect copy only',()=>{
 assert.equal(values(fleetItem('refinery',1,1))['Install time'],'1 min');
 assert.equal(values({...fleetItem('starship-dock',1,1),output:4})['Expedition Units'],'+4%');
 assert.equal(values(fleetItem('planet-vesperglass-gardens',1,1)).Units,'3/min');
 assert.equal(values(fleetItem('planet-merchant-nation',1,1)).Units,'10/min');
 const consumable=charterCardStats(fleetItem('maraca',1,1));
 assert.equal(consumable.rows.length,0);
 assert.match(consumable.note,/morale/);
});
