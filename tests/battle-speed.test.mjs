import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave} from '../engine.mjs';
import {battleSpeed,nextBattleSpeed} from '../battle-speed.mjs';

test('both menus and the in-battle cycle share a validated save preference',()=>{
 const s=newSave();
 assert.equal(s.battleSpeed,1);
 for(const multiplier of [1,2,5]){
  s.battleSpeed=multiplier;
  assert.equal(normalizeSave(JSON.parse(JSON.stringify(s))).battleSpeed,multiplier);
 }
 for(const invalid of [null,undefined,'5',-1,3,99])assert.equal(battleSpeed(invalid),1);
 assert.deepEqual([1,2,5].map(nextBattleSpeed),[2,5,1]);
});
