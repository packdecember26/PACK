import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave} from '../engine.mjs';
import {shipCallSign,commissionShip,fleetView} from '../fleet.mjs';
test('call signs use the first initial and sequential commission count, with two-digit padding',()=>{
 assert.equal(shipCallSign('Commander',1),'C01');
 assert.equal(shipCallSign('Commander',27),'C27');
 assert.equal(shipCallSign('  Vérre  ',9),'V09');
 assert.equal(shipCallSign('Δάφνη',100),'Δ100');
 assert.equal(shipCallSign('',1),'C01');
});
test('ship keeps its call sign after reload or name changes; old ships are named without losing identity',()=>{
 const s=newSave();s.accountName='Vera';
 s.fleet.items=[{id:1,key:'relic-starship'},{id:2,key:'pilotlight'}];
 assert.ok(commissionShip(s.fleet,1,[2],s.accountName));
 assert.equal(fleetView(s.fleet).ships[0].callSign,'V01');
 s.accountName='Dana';assert.equal(fleetView(normalizeSave(s).fleet).ships[0].callSign,'V01');
 const old=structuredClone(s);delete old.fleet.ships[0].callSign;delete old.fleet.ships[0].commissionNo;delete old.fleet.commissioned;
 const r=normalizeSave(old);assert.equal(r.fleet.ships[0].callSign,'D01');assert.equal(r.fleet.ships[0].hull,1);
});
