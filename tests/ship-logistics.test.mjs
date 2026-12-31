import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,settleVoyageReward,itemCopies,tickFleetExpeditions} from '../engine.mjs';
import {baseShipCargo,fleetCard,commissionShip,equipStarship,findShipCargo,shipLogistics,creditShipUnits,claimFleetUnits,fleetClaimable,fitShipCard,fleetView,settleCrewCasualties,orderSpareShip,PASSIVE_EXPEDITION_MS,returnShip,charterConsumables,startMaracaParty,settleMaracaParties,MARACA_PARTY_MS,MORALE_TICK_MS} from '../fleet.mjs';
const load=s=>normalizeSave(JSON.parse(JSON.stringify(s)));
function fixture(){
 const s=newSave();s.fleet.items=['relic-starship','pilotlight','healthneedle','cargo-deck'].map((key,i)=>({key,id:i+1}));
 s.fleet.seq=4;assert.ok(commissionShip(s.fleet,1,[2,3]));assert.ok(equipStarship(s.fleet,1));return s;
}
test('hull capacity scales 6 to 60, survives reload, and stacks with Cargo Deck',()=>{
 let s=fixture(),f=s.fleet;
 assert.equal(baseShipCargo(1),6);assert.equal(baseShipCargo(2),7);assert.equal(baseShipCargo(50),33);assert.equal(baseShipCargo(99),60);
 assert.equal(fleetCard(f,1).base.cargo,6);assert.equal(shipLogistics(f,1).capacity,6);
 assert.ok(fitShipCard(f,1,null,4));assert.equal(shipLogistics(f,1).capacity,8);
 f.items.find(c=>c.id===4).lv=99;assert.equal(shipLogistics(f,1).capacity,12);
 f.items.find(c=>c.id===1).lv=99;
 s=load(s);assert.equal(fleetCard(s.fleet,1).base.cargo,60);assert.equal(shipLogistics(s.fleet,1).capacity,66);
});
test('both kinds of active voyage loot unload instantly and never recall the ship',()=>{
 let s=fixture();
 assert.equal(creditShipUnits(s.fleet,1,100),60); // Existing dispatched balance stays claimable.
 const first=settleVoyageReward(s,{units:100,xp:7},'origin',false,()=>0);
 assert.equal(first.crewGear.inCargo,false);assert.equal(first.item.inCargo,undefined);
 assert.equal(first.paidUnits,60);assert.equal(s.units,1060);assert.equal(s.xp,7);assert.equal(fleetClaimable(s.fleet),60);
 s=load(s);let f=s.fleet;
 assert.equal(shipLogistics(f,1).cargo.length,0);assert.equal(itemCopies(s).length,1);
 assert.equal(fleetView(f).available.some(c=>c.key==='shield-spike'),true);
 for(let i=0;i<6;i++)assert.equal(findShipCargo(f,1,false,()=>0).returned,false);
 assert.equal(f.activeHull,1);assert.equal(shipLogistics(f,1).cargo.length,0);
 assert.equal(fleetView(f).available.filter(c=>c.key==='shield-spike').length,7);
 assert.equal(claimFleetUnits(s,1),60);assert.equal(claimFleetUnits(s,1),0);assert.equal(s.units,1120);
});
test('full passive hold stays assigned, keeps earning, and unloads only on recall',()=>{
 const s=fixture(),f=s.fleet,t=1000,before=s.units;
 returnShip(f,1);orderSpareShip(f,1,'origin',t);
 const picks=Array.from({length:6},()=>[.5,0,0]).flat();
 const result=tickFleetExpeditions(s,t+8*PASSIVE_EXPEDITION_MS,()=>picks.shift()??.5);
 assert.equal(result.explored,8);assert.equal(f.orders[1].galaxy,'origin');
 assert.equal(result.units,8*360);assert.equal(s.units,before+8*360);
 assert.equal(shipLogistics(f,1).cargo.length,6);
 assert.equal(fleetView(f).available.filter(c=>c.key==='shield-spike').length,0);
 const loaded=load(s);assert.equal(fleetClaimable(loaded.fleet),0);
 assert.equal(tickFleetExpeditions(loaded,t+8*PASSIVE_EXPEDITION_MS,()=>.5).units,0);
 assert.equal(tickFleetExpeditions(loaded,t+9*PASSIVE_EXPEDITION_MS,()=>.5).units,360);
 assert.equal(claimFleetUnits(loaded),0);returnShip(loaded.fleet,1);
 assert.equal(fleetView(loaded.fleet).available.filter(c=>c.key==='shield-spike').length,6);
 assert.equal(tickFleetExpeditions(loaded,t+10*PASSIVE_EXPEDITION_MS,()=>.5).units,0);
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
test('Active Maraca drops directly; one item starts a persisted 60s party and buffs living crew once',()=>{
 let s=fixture(),f=s.fleet,t=1000;
 const rolls=[.8,0];assert.equal(findShipCargo(f,1,false,()=>rolls.shift()).key,'maraca');
 assert.equal(charterConsumables(f).length,1);assert.equal(startMaracaParty(f,1,t),false);
 returnShip(f,1);assert.equal(charterConsumables(f).length,1);
 assert.ok(startMaracaParty(f,1,t));assert.equal(charterConsumables(f).length,0);
 assert.equal(shipLogistics(f,1,t).morale,'Content');
 assert.equal(shipLogistics(f,1,t).partyUntil,t+MARACA_PARTY_MS);
 assert.equal(equipStarship(f,1,t+1),false);
 s=load(s);f=s.fleet;
 assert.deepEqual(settleMaracaParties(f,t+MARACA_PARTY_MS-1),[]);
 assert.equal(shipLogistics(f,1,t+1).morale,'Content');
 assert.equal(fleetCard(f,2).lv,1);
 assert.deepEqual(settleMaracaParties(f,t+MARACA_PARTY_MS),[1]);
 assert.equal(fleetCard(f,2).lv,2);assert.equal(fleetCard(f,3).lv,2);
 assert.equal(shipLogistics(f,1,t+MARACA_PARTY_MS).morale,'Content');
 assert.deepEqual(settleMaracaParties(f,t+MARACA_PARTY_MS+1),[]);
});

test('Maraca caps at Motivated and a legacy party still awards morale once',()=>{
 let s=fixture(),f=s.fleet,t=1000;
 const rolls=[.8,0];findShipCargo(f,1,false,()=>rolls.shift());returnShip(f,1);
 f.ships[0].morale=4;f.ships[0].moraleAt=t;
 assert.ok(startMaracaParty(f,1,t));
 assert.equal(shipLogistics(f,1,t).morale,'Motivated');
 settleMaracaParties(f,t+MARACA_PARTY_MS);
 assert.equal(shipLogistics(f,1,t+MARACA_PARTY_MS).morale,'Motivated');
 f.ships[0].morale=2;f.ships[0].partyUntil=t+2*MARACA_PARTY_MS;
 s=load(s);f=s.fleet;
 assert.deepEqual(settleMaracaParties(f,t+2*MARACA_PARTY_MS),[1]);
 assert.equal(shipLogistics(f,1,t+2*MARACA_PARTY_MS).morale,'Content');
});
