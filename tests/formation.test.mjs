import test from 'node:test';
import assert from 'node:assert/strict';
import {claimStarter,createBattle,newSave,normalizeSave,shiftSquadFate,squadSlots,toggleSquadFate} from '../engine.mjs';

test('legacy center-first squads migrate to visible left, center, right and arrows swap adjacent cards',()=>{
 const raw=newSave();claimStarter(raw);delete raw.formation;
 const s=normalizeSave(raw),[c,l,r]=s.team;
 assert.deepEqual(squadSlots(s),[l,c,r]);
 assert.equal(shiftSquadFate(s,l,-1),false);assert.equal(shiftSquadFate(s,r,1),false);
 assert.equal(shiftSquadFate(s,c,-1),true);
 assert.deepEqual(squadSlots(s),[c,l,r]);
 const saved=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(squadSlots(saved),[c,l,r]);
 const b=createBattle(saved,null,()=>.1);
 assert.deepEqual(b.a.map(f=>[f.id,f.x,f.y]),[[l,50,65],[c,24,81],[r,76,81]]);
});

test('empty positions stay empty across reload and are respected when a battle begins',()=>{
 const s=newSave();claimStarter(s);
 const [l,c,r]=squadSlots(s);
 assert.equal(toggleSquadFate(s,l),true);assert.equal(toggleSquadFate(s,r),true);
 assert.equal(shiftSquadFate(s,c,1),true);
 const saved=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(squadSlots(saved),[null,null,c]);
 const b=createBattle(saved,null,()=>.1);
 assert.equal(b.a[0].x,76);assert.equal(b.a[0].y,81);
});
