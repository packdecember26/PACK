import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,createBattle,advanceBattle,resolveSurvey} from '../engine.mjs';
import {testCharterCrew} from './charter-fixture.mjs';
import {findVoyageCrewGear,fleetView,fitShipCard} from '../fleet.mjs';
import {systemWaypoint,markArrival} from '../charter.mjs';

test('voyage rewards use 15% main and 30% side chances; all crew items use Fleet inventory IDs',()=>{
 const s=testCharterCrew(newSave());
 s.fleet.seq=5;
 assert.equal(findVoyageCrewGear(s.fleet,false,()=>.15),null);
 assert.equal(findVoyageCrewGear(s.fleet,true,()=>.30),null);
 const items=Array.from({length:5},(_,i)=>{
  const rolls=[.20,i/5];
  return findVoyageCrewGear(s.fleet,true,()=>rolls.shift());
 });
 assert.deepEqual(items.map(c=>c.name),['Shield Spike','Signal Journal','Medkit','Relic Handgun','Supply Backpack']);
 assert.equal(findVoyageCrewGear(s.fleet,false,()=>0).duplicate,true);
 const loaded=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(fleetView(loaded.fleet).available.length,6);
 assert.ok(fitShipCard(loaded.fleet,1,2,items[0].id));
});
test('only a newly completed voyage stop awards crew gear, not a replay or Quick Match',()=>{
 const s=testCharterCrew(newSave());s.fleet.seq=5;
 let b=createBattle(s,0,()=>.5);b.e.forEach(x=>x.cur=0);
 assert.equal(advanceBattle(s,b,1,()=>0),true);assert.equal(b.crewGear.name,'Shield Spike');
 assert.equal(advanceBattle(s,b,1,()=>0),false);
 b=createBattle(s,0,()=>.5);b.e.forEach(x=>x.cur=0);
 assert.equal(advanceBattle(s,b,1,()=>0),true);assert.equal(b.crewGear,undefined);
 assert.equal(s.fleet.items.length,6);
});
test('main survey awards crew gear once',()=>{
 const s=testCharterCrew(newSave());s.fleet.seq=5;s.cleared=4;
 while(systemWaypoint(s.voyage).kind==='hostile')s.voyage.legs++;
 const {index,kind}=systemWaypoint(s.voyage);
 assert.ok(markArrival(s,index));
 assert.equal(resolveSurvey(s,index,kind,'origin',()=>0).crewGear.name,'Shield Spike');
 assert.equal(resolveSurvey(s,index,kind,'origin',()=>0),null);
});
