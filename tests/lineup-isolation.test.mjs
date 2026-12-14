import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newSave,claimStarter,createBattle,battleRound,team} from '../engine.mjs';
import {openCharterPack,commissionShip,equipStarship} from '../fleet.mjs';
import {rankReveal} from '../ranked.mjs';
import {testCharterCrew} from './charter-fixture.mjs';

test('Charter refuses a Battle-only account and uses only the active ship crew',()=>{
 const s=newSave();claimStarter(s);
 assert.equal(createBattle(s,0),null);
 testCharterCrew(s);
 assert.deepEqual(createBattle(s,0,()=>.4).a.map(f=>f.crewKey),['shipserpent','pilotlight','healthneedle','wrenchhand']);
 for(const stage of [null,'ranked'])assert.deepEqual(createBattle(s,stage,()=>.4).a.map(f=>f.name),team(s).map(f=>f.name));
 assert.equal(createBattle(s,0,()=>.4).a.some(f=>f.items?.length),false);
});
test('the guaranteed Pilot can win the first Charter encounter with no Battle collection',()=>{
 for(const value of [.05,.4,.95]){
  const s=newSave(),[ship,pilot]=openCharterPack(s,()=>value);
  assert.ok(commissionShip(s.fleet,ship.id,[pilot.id]));assert.ok(equipStarship(s.fleet,ship.id));
  assert.equal(createBattle(s,null),null);assert.equal(createBattle(s,'ranked'),null);
  const battle=createBattle(s,0,()=>value);
  for(let i=0;i<200&&!battle.done;i++)battleRound(s,battle);
  assert.equal(battle.won,true);assert.equal(s.cleared,1);assert.equal(s.owned.length,0);
 }
});
test('post-match rank colors track the new rank and only promotions earn the reveal',()=>{
 const rise=rankReveal({before:790,after:814}),drop=rankReveal({before:810,after:792}),steady=rankReveal({before:830,after:810});
 assert.equal(rise.name,'Silver');assert.equal(rise.promoted,true);
 assert.equal(drop.name,'Bronze');assert.equal(drop.promoted,false);
 assert.notEqual(rise.color,drop.color);assert.equal(steady.color,rise.color);assert.equal(steady.promoted,false);
});
