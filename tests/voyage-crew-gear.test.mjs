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
test('Charter crew unlock four gear slots; every fitted item reaches battle and older saves migrate',()=>{
 const s=testCharterCrew(newSave()),f=s.fleet;f.seq=5;
 const [shield,medkit,pack,journal,dupe]=['shield-spike','medkit','supply-backpack','signal-journal','medkit'].map((key,i)=>{
  const id=++f.seq;f.items.push({id,key,lv:20+i});return id;
 });
 const member=f.items.find(c=>c.id===2);
 assert.ok(fitShipCard(f,1,2,shield));
 assert.equal(fitShipCard(f,1,2,medkit,1),false);
 member.lv=20;assert.ok(fitShipCard(f,1,2,medkit,1));
 assert.equal(fitShipCard(f,1,2,pack,2),false);
 member.lv=50;assert.ok(fitShipCard(f,1,2,pack,2));
 assert.equal(fitShipCard(f,1,2,dupe,2),false);
 member.lv=99;assert.ok(fitShipCard(f,1,2,journal,3));
 const restored=normalizeSave(JSON.parse(JSON.stringify(s)));
 const equipped=fleetView(restored.fleet).ships[0].crew.find(c=>c.id===2).gearSlots;
 assert.deepEqual(equipped.map(c=>c.id),[shield,medkit,pack,journal]);
 assert.deepEqual(fleetView(restored.fleet).available.map(c=>c.id),[dupe]);
 const b=createBattle(restored,0,()=>.5),fighter=b.a.find(c=>c.crewId===2);
 assert.equal(Object.keys(fighter.crewGearPerks).length,4);
 assert.ok(fighter.bonusHp>0);assert.ok(b.a.every(c=>c.bonusHp>0));
 b.e.forEach(x=>x.cur=0);assert.ok(advanceBattle(restored,b,1,()=>.9));
 assert.equal(restored.fleet.jumpStatus[1].journal,2);
 assert.ok(fitShipCard(restored.fleet,1,2,null,1));
 assert.deepEqual(fleetView(restored.fleet).ships[0].crew.find(c=>c.id===2).gearSlots.map(c=>c?.id??null),[shield,null,pack,journal]);
 const older=JSON.parse(JSON.stringify(s));older.fleet.ships[0].gear[2]=medkit;
 assert.deepEqual(fleetView(normalizeSave(older).fleet).ships[0].crew.find(c=>c.id===2).gearSlots.map(c=>c?.id??null),[medkit,null,null,null]);
});
