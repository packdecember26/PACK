import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,settleVoyageReward,itemCopies,tickFleetExpeditions} from '../engine.mjs';
import {fleetCard,commissionShip,equipStarship,findShipCargo,shipLogistics,creditShipUnits,claimFleetUnits,fleetClaimable,fitShipCard,fleetView,settleCrewCasualties,orderSpareShip,PASSIVE_EXPEDITION_MS,returnShip,charterConsumables,startMaracaParty,settleMaracaParties,MARACA_PARTY_MS,MORALE_TICK_MS} from '../fleet.mjs';
const load=s=>normalizeSave(JSON.parse(JSON.stringify(s)));
function fixture(){
 const s=newSave();s.fleet.items=['relic-starship','pilotlight','healthneedle','cargo-deck'].map((key,i)=>({key,id:i+1}));
 s.fleet.seq=4;assert.ok(commissionShip(s.fleet,1,[2,3]));assert.ok(equipStarship(s.fleet,1));return s;
}
test('Relic holds 3 cargo slots; Cargo Deck adds 2 at level 1 and 6 at 99',()=>{
 const s=fixture(),f=s.fleet;
 assert.equal(shipLogistics(f,1).capacity,3);
 assert.ok(fitShipCard(f,1,null,4));assert.equal(shipLogistics(f,1).capacity,5);
 f.items.find(c=>c.id===4).lv=99;
 assert.equal(shipLogistics(f,1).capacity,9);
});
test('both kinds of voyage items are inaccessible until automatic return and unload',()=>{
 let s=fixture();
 const first=settleVoyageReward(s,{units:100,xp:0},'origin',false,()=>0);
 assert.equal(first.crewGear.inCargo,true);assert.equal(first.item.inCargo,true);
 assert.equal(first.fleetUnits,60);assert.equal(s.units,1000);
 s=load(s);let f=s.fleet;
 assert.equal(shipLogistics(f,1).cargo[0].name,'Shield Spike');assert.equal(itemCopies(s).length,0);
 assert.equal(fleetView(f).available.some(c=>c.key==='shield-spike'),false);
 const final=findShipCargo(f,1,false,()=>0);
 assert.ok(final.returned);assert.equal(f.activeHull,null);
 assert.equal(shipLogistics(f,1).cargo.length+shipLogistics(f,1).battleCargo.length,0);
 assert.equal(fleetView(f).available.filter(c=>c.key==='shield-spike').length,2);
 assert.equal(itemCopies(s).length,1);
 assert.equal(claimFleetUnits(s,1),60);assert.equal(claimFleetUnits(s,1),0);assert.equal(s.units,1060);
});
test('full passive hold returns and stops earning at that stop, with claims persisted',()=>{
 const s=fixture(),f=s.fleet,t=1000;
 returnShip(f,1);orderSpareShip(f,1,'origin',t);
 const picks=[.5,0,0,.5,0,0,.5,0,0];
 const result=tickFleetExpeditions(s,t+8*PASSIVE_EXPEDITION_MS,()=>picks.shift());
 assert.equal(result.explored,3);assert.equal(f.orders[1],undefined);
 assert.equal(fleetView(f).available.filter(c=>c.key==='shield-spike').length,3);
 const loaded=load(s);assert.equal(fleetClaimable(loaded.fleet),27);
 assert.equal(claimFleetUnits(loaded),27);assert.equal(claimFleetUnits(loaded),0);
});
test('hourly morale stays in middle states and applies 2x and half production at extremes',()=>{
 const s=fixture(),f=s.fleet,t=1000,ship=f.ships[0];ship.moraleAt=t;
 ship.morale=4;assert.equal(creditShipUnits(f,1,100,t),120);
 const m=shipLogistics(f,1,t+MORALE_TICK_MS).mood;
 assert.ok(m>=1&&m<=3);assert.notEqual(shipLogistics(f,1,t+2*MORALE_TICK_MS).mood,m);
 ship.morale=0;assert.equal(creditShipUnits(f,1,100,t),30);
 ship.morale=3;ship.moraleAt=Date.now();
 f.items.find(x=>x.id===3).condition='wounded';
 settleCrewCasualties(f,1,[{crewId:2,crewRole:'Pilot',cur:20},{crewId:3,crewRole:'Medic',cur:0}]);
 assert.equal(ship.morale,2);
});
test('Maraca stays in cargo; one item starts a persisted 60s party and buffs living crew once',()=>{
 let s=fixture(),f=s.fleet,t=1000;
 const rolls=[.8,0];assert.equal(findShipCargo(f,1,false,()=>rolls.shift()).key,'maraca');
 assert.equal(charterConsumables(f).length,0);assert.equal(startMaracaParty(f,1,t),false);
 returnShip(f,1);assert.equal(charterConsumables(f).length,1);
 assert.ok(startMaracaParty(f,1,t));assert.equal(charterConsumables(f).length,0);
 assert.equal(equipStarship(f,1,t+1),false);
 s=load(s);f=s.fleet;
 assert.deepEqual(settleMaracaParties(f,t+MARACA_PARTY_MS-1),[]);
 assert.equal(fleetCard(f,2).lv,1);
 assert.deepEqual(settleMaracaParties(f,t+MARACA_PARTY_MS),[1]);
 assert.equal(fleetCard(f,2).lv,2);assert.equal(fleetCard(f,3).lv,2);
 assert.equal(shipLogistics(f,1,t+MARACA_PARTY_MS).morale,'Content');
 assert.deepEqual(settleMaracaParties(f,t+MARACA_PARTY_MS+1),[]);
});
