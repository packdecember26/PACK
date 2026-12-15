import test from 'node:test';
import assert from 'node:assert/strict';
const {combatBalance,combatTriangle}=await import('../combat-triangle.mjs').catch(()=>import('../dist/combat-triangle.mjs'));
test('empty groups contain no role score',()=>assert.deepEqual(combatBalance({},[]).relative,{heal:0,damage:0,defense:0}));
test('healers contribute two heals but no rally damage',()=>{
 const h={hp:100,atk:20,heal:25,klass:'Healer'};
 const warrior={hp:100,atk:40,heal:0,klass:'Warrior'};
 assert.deepEqual(combatBalance({},[h,warrior]).raw,{heal:50,damage:40,defense:200});
 assert.equal(combatBalance({},[h]).relative.heal,1);
 assert.match(combatTriangle({},[warrior],'Solo'),/Low emphasis: healing/);
});
