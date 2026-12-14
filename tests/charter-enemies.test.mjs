import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {arenaPortrait} from '../arena.mjs';
import {CHARTER_ENEMIES,charterEnemyRoster} from '../charter-enemies.mjs';
import {waypoint} from '../charter.mjs';
import {newSave,claimStarter,createBattle} from '../engine.mjs';
import {testCharterCrew} from './charter-fixture.mjs';

test('18 illustrated hostiles appear in seeded origin and veil encounters with no repeated names in a squad',()=>{
 const seen=new Set();
 for(const galaxy of ['origin','veil'])for(let i=0;i<160;i++){
  const node=waypoint(i,51002),enemies=charterEnemyRoster(node.enemy,galaxy,node.seed);
  assert.deepEqual(enemies,charterEnemyRoster(node.enemy,galaxy,node.seed));
  assert.equal(enemies.length,node.enemy.length);
  assert.equal(new Set(enemies.map(e=>e.name)).size,enemies.length);
  for(const [j,e] of enemies.entries()){
   assert.equal(e.role,node.enemy[j][2]);seen.add(e.name);
   assert.ok(existsSync(new URL('../assets/charter-enemies/'+e.atlas+'.webp',import.meta.url)));
  }
 }
 assert.equal(CHARTER_ENEMIES.length,18);assert.equal(seen.size,18);
});
test('Charter encounter enemies use new names and portrait atlas tiles; other modes do not',()=>{
 const s=testCharterCrew(newSave());claimStarter(s);
 const initial=createBattle(s,0,()=>.5);
 assert.deepEqual(initial.e.map(e=>e.name),['Hull Warden','Wreck Jackal']);
 for(const f of initial.e)assert.match(arenaPortrait(f),/charter-enemies\/origin\.webp/);
 for(const key of [null,'ranked']){
  const b=createBattle(s,key,()=>.5);
  assert.ok(b.e.every(e=>!e.charterEnemy));
 }
 s.cleared=1;
 s.detours.origin={leg:1,stage:'docked',at:0,nodes:[{id:0,kind:'combat',lane:-1,parent:null}],visited:[0],completed:[],history:[]};
 const side=createBattle(s,'detour',()=>.5);
 assert.ok(side&&[...side.e,...side.reinforcements].every(e=>e.charterEnemy));
});
