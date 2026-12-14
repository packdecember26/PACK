import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,claimStarter,openPack} from '../engine.mjs';
import {CHARTER_PACK_COST,openCharterPack,commissionShip,fleetView,buildDock} from '../fleet.mjs';
test('Standard remains a single Fate and rarity editions cannot be bought',()=>{
 const s=newSave();claimStarter(s);
 for(const tier of [1,2,3,4,-1,'0'])assert.equal(openPack(s,tier),null);
 assert.equal(s.units,1000);
 const first=openPack(s,0,()=>.999);
 assert.equal(first.length,1);assert.equal(first[0].r,4);assert.equal(s.units,900);
});
test('Charter grants ship and crew only, and the first pack always includes a Pilot',()=>{
 const s=newSave();claimStarter(s);
 const ids=s.team.slice();
 const [ship,pilot]=openCharterPack(s,()=>.999);
 assert.equal(ship.kind,'ship');assert.equal(pilot.role,'Pilot');
 const [ship2,war]=openCharterPack(s,()=>.999);
 assert.equal(war.role,'Warfighter');assert.notEqual(ship2.id,ship.id);
 assert.equal(s.units,1000-2*CHARTER_PACK_COST);
 assert.equal(openCharterPack(s),null);
 assert.deepEqual(s.team,ids);assert.equal(s.owned.length,3);
 assert.equal(commissionShip(s.fleet,ship.id,[war.id]),false);
 assert.equal(commissionShip(s.fleet,ship.id,[pilot.id,pilot.id]),false);
 assert.equal(buildDock(s,0),true);
 assert.equal(commissionShip(s.fleet,ship.id,[pilot.id,war.id]),true);
 assert.equal(commissionShip(s.fleet,ship2.id,[pilot.id]),false);
 const r=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(fleetView(r.fleet).ships[0].crew.length,2);
 assert.deepEqual(fleetView(r.fleet).available.map(x=>x.id),[ship2.id]);
 assert.deepEqual(r.team,ids);
});
test('Pilot alone is sufficient and missing fleet data leaves prior saves intact',()=>{
 const s=newSave();delete s.fleet;
 const r=normalizeSave(s);
 const [ship,pilot]=openCharterPack(r,()=>0);
 assert.equal(buildDock(r,0),true);
 assert.equal(commissionShip(r.fleet,ship.id,[pilot.id]),true);
 assert.equal(fleetView(r.fleet).available.length,0);
});
