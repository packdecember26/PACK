import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,claimStarter,openPack} from '../engine.mjs';
import {FIRST_CHARTER_PACK_COST,CHARTER_PACK_COST,CHARTER_ODDS,openCharterPack,commissionShip,fleetView} from '../fleet.mjs';
test('Standard remains a single Fate and rarity editions cannot be bought',()=>{
 const s=newSave();claimStarter(s);
 for(const tier of [1,2,3,4,-1,'0'])assert.equal(openPack(s,tier),null);
 assert.equal(s.units,1000);
 const first=openPack(s,0,()=>.999);
 assert.equal(first.length,1);assert.equal(first[0].r,4);assert.equal(s.units,900);
});
test('Charter offers the first guaranteed pair, then rolls two independent cards at the new price',()=>{
 const s=newSave();claimStarter(s);const ids=s.team.slice();
 assert.equal(FIRST_CHARTER_PACK_COST,900);assert.equal(CHARTER_PACK_COST,2400);
 const [ship,pilot]=openCharterPack(s,()=>.999);
 assert.equal(ship.kind,'ship');assert.equal(pilot.role,'Pilot');
 assert.equal(s.units,1000-FIRST_CHARTER_PACK_COST);
 assert.equal(openCharterPack(s),null);assert.equal(s.fleet.opened,1);
 s.units=CHARTER_PACK_COST*2;
 const rolls=[.999,.999,.46,0];
 const [gear,structure]=openCharterPack(s,()=>rolls.shift());
 assert.equal(gear.kind,'gear');assert.equal(structure.kind,'structure');
 assert.equal(s.units,CHARTER_PACK_COST);
 assert.equal(CHARTER_ODDS.reduce((n,x)=>n+x.chance,0),100);
 assert.deepEqual(s.team,ids);assert.equal(s.owned.length,3);
 assert.equal(commissionShip(s.fleet,ship.id,[pilot.id]),true);
 const r=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(fleetView(r.fleet).ships[0].crew.length,1);
 assert.deepEqual(fleetView(r.fleet).available.map(x=>x.id),[gear.id,structure.id]);
 assert.deepEqual(r.team,ids);
});
test('Pilot alone is sufficient and missing fleet data leaves prior saves intact',()=>{
 const s=newSave();delete s.fleet;
 const r=normalizeSave(s);
 const [ship,pilot]=openCharterPack(r,()=>0);
 assert.equal(commissionShip(r.fleet,ship.id,[pilot.id]),true);
 assert.equal(fleetView(r.fleet).available.length,0);
});
