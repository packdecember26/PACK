import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,createBattle,voyageReward} from '../engine.mjs';
import {testCharterCrew} from './charter-fixture.mjs';
import {PLANET_STRUCTURES,VACANT_PLANET_CHANCE,vacantPlanet,discoverPlanet,discoveryName,colonizePlanet,installPlanetStructure,colonyBonuses,colonyYield,collectColonyYield} from '../colonies.mjs';
const candidate=(s,id,start=0)=>{const seed=id==='origin'?s.voyage.seed:s.veilVoyage.seed;while(!vacantPlanet(id,start,seed))start++;return start;};
const state=()=>{const s=testCharterCrew(newSave());s.voyage.seed=47;s.veilVoyage.seed=72;s.units=20000;return s;};
test('one percent deterministic discovery, with stable commander codes across galaxies and reload',()=>{
 const s=state(),leg=candidate(s,'origin');
 assert.equal(VACANT_PLANET_CHANCE,.01);
 for(const id of ['origin','veil']){
  const n=Array.from({length:30000},(_,i)=>vacantPlanet(id,i,47)).filter(Boolean).length;
  assert.ok(n>245&&n<355);
 }
 assert.equal(discoverPlanet(s,'origin',leg).name,'COM00');
 assert.equal(discoverPlanet(s,'origin',leg),null);
 assert.equal(discoverPlanet(s,'veil',candidate(s,'veil')),null);
 s.cleared=4;s.voyage.legs=96;assert.equal(discoverPlanet(s,'veil',candidate(s,'veil')).name,'COM01');
 const fresh=normalizeSave(structuredClone(s));fresh.accountName='Aster';
 assert.equal(fresh.colonies[0].name,'COM00');
 assert.equal(discoverPlanet(fresh,'origin',candidate(fresh,'origin',leg+1)).name,'AST02');
 assert.equal(discoveryName('Commander',100),'COM100');
});
test('colonization has nine plots; purchases validate ownership, cost and slot',()=>{
 const s=state(),p=discoverPlanet(s,'origin',candidate(s,'origin')),now=10000;
 assert.equal(p.plots.length,9);
 assert.equal(installPlanetStructure(s,p.id,0,'refinery',now),false);
 assert.ok(colonizePlanet(s,p.id));assert.equal(colonizePlanet(s,p.id),false);
 const old=s.units;assert.ok(installPlanetStructure(s,p.id,0,'refinery',now));
 assert.equal(s.units,old-500);assert.equal(installPlanetStructure(s,p.id,1,'refinery',now),false);
 assert.equal(installPlanetStructure(s,p.id,0,'archive',now),false);
 assert.equal(installPlanetStructure(s,p.id,9,'archive',now),false);
 assert.ok(PLANET_STRUCTURES.length>9);
 s.units=0;assert.equal(installPlanetStructure(s,p.id,1,'clinic',now),false);
 const loaded=normalizeSave(s).colonies[0];assert.equal(loaded.plots.length,9);assert.equal(loaded.plots[0].key,'refinery');
});
test('structures affect own voyage rewards and combat; production neither backdates nor pays twice',()=>{
 let s=state();const p=discoverPlanet(s,'origin',candidate(s,'origin')),now=60000;
 const before=createBattle(s,0,()=>.5).a[0];
 colonizePlanet(s,p.id);
 ['refinery','archive','reclamation','array','relay','clinic','foundry','range','port'].forEach((key,i)=>assert.ok(installPlanetStructure(s,p.id,i,key,now)));
 const stats=colonyBonuses(s);
 assert.equal(stats.navigation,10);assert.equal(stats.recon,5);
 assert.deepEqual(voyageReward(s,{units:100,xp:100},{salvage:0,survey:0},true),{units:120,xp:108});
 const after=createBattle(s,0,()=>.5).a[0];assert.ok(after.hp>before.hp);assert.ok(after.atk>before.atk);assert.equal(after.crewDefense,before.crewDefense+4);
 assert.deepEqual(colonyYield(s,now+59999),{units:0,xp:0});
 const later=now+60000*900;assert.deepEqual(colonyYield(s,later),{units:720,xp:720});
 assert.deepEqual(collectColonyYield(s,later),{units:720,xp:720});
 s=normalizeSave(s);assert.deepEqual(collectColonyYield(s,later),{units:0,xp:0});assert.deepEqual(collectColonyYield(s,later+60000),{units:1,xp:1});
});
