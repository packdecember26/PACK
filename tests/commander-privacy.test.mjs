import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,claimStarter,createBattle} from '../engine.mjs';
import {publicCommanderName} from '../commander-privacy.mjs';
import {arenaMarkup} from '../arena.mjs';

test('new and legacy saves are anonymous, and an explicit opt-out persists',()=>{
 const s=newSave();s.accountName='Star Captain';
 assert.equal(s.anonymousCommander,true);
 delete s.anonymousCommander;assert.equal(normalizeSave(s).anonymousCommander,true);
 s.anonymousCommander='false';assert.equal(normalizeSave(s).anonymousCommander,true);
 s.anonymousCommander=false;
 const reloaded=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(reloaded.anonymousCommander,false);
 assert.equal(reloaded.accountName,'Star Captain');
});
test('opponent-facing name does not reveal a private or missing profile',()=>{
 assert.equal(publicCommanderName({accountName:'Star Captain',anonymousCommander:true}),'Anonymous Commander');
 assert.equal(publicCommanderName({accountName:'Star Captain'}),'Anonymous Commander');
 assert.equal(publicCommanderName({accountName:'Star Captain',anonymousCommander:false}),'Star Captain');
 assert.equal(publicCommanderName({anonymousCommander:false}),'Anonymous Commander');
});
test('both local battle modes display the anonymous AI opponent even if the player opts out',()=>{
 const s=newSave();s.accountName='Star Captain';s.anonymousCommander=false;claimStarter(s);
 for(const stage of [null,'ranked']){
  const markup=arenaMarkup(createBattle(s,stage,()=>.4));
  assert.match(markup,/<span>Anonymous Commander<\/span>/);
  assert.doesNotMatch(markup,/Star Captain/);
 }
});
