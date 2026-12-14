import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,claimStarter,createBattle} from '../engine.mjs';
import {fleetView,fleetCard,commissionShip,fitShipCard,setShipCrew,setCarrierStructure,equipStarship,upgradeCharterCard,charterFusePlan,fuseCharterCard,MAX_CHARTER_LEVEL,voyageStats} from '../fleet.mjs';
function fixture(){
 const s=newSave();claimStarter(s);
 const keys=['relic-starship','pilotlight','healthneedle','phase-drive','medkit','pilotlight','healthneedle','starship-dock','relic-starship','pilotlight','phase-drive','phase-drive','medkit','relic-starship'];
 s.fleet.items=keys.map((key,i)=>({id:i+1,key}));
 assert.ok(commissionShip(s.fleet,1,[2,3]));assert.ok(equipStarship(s.fleet,1));
 assert.ok(fitShipCard(s.fleet,1,null,4));assert.ok(fitShipCard(s.fleet,1,3,5));
 return s;
}
test('removing optional crew returns her and fitted gear; a pilot may only be replaced',()=>{
 const s=fixture(),f=s.fleet;
 assert.equal(setShipCrew(f,1,'Pilot',null),false);
 assert.equal(setShipCrew(f,1,'Pilot',7),false);
 assert.ok(setShipCrew(f,1,'Pilot',6));assert.ok(setShipCrew(f,1,'Medic',null));
 assert.deepEqual(f.ships[0].crew,[6]);assert.deepEqual(f.ships[0].gear,{});
 assert.ok([2,3,5].every(id=>fleetView(f).available.some(c=>c.id===id)));
 assert.ok(setShipCrew(f,1,'Medic',7));assert.ok(fitShipCard(f,1,null,null));
 assert.deepEqual(normalizeSave(s).fleet.ships[0],f.ships[0]);
});
test('upgrade and fuse keep a fitted card ID, scale real stats, and survive reload',()=>{
 const s=fixture(),f=s.fleet;
 const units=s.units;
 assert.ok(upgradeCharterCard(s,4));assert.ok(s.units<units);
 assert.equal(voyageStats(f).navigation,21);
 let plan=charterFusePlan(f,4,Infinity);
 assert.deepEqual(plan.spares.map(c=>c.id),[11,12]);
 assert.equal(fuseCharterCard(f,4,Infinity,[11]),false);
 assert.ok(fuseCharterCard(f,4,Infinity,[11,12]));assert.equal(f.ships[0].part,4);
 assert.ok(upgradeCharterCard(s,3));assert.ok(upgradeCharterCard(s,5));
 const r=normalizeSave(s),crew=createBattle(r,0,()=>.5).a.find(c=>c.crewKey==='healthneedle');
 assert.equal(fleetCard(r.fleet,4).lv,4);
 assert.equal(crew.hp,64);assert.ok(crew.crewPerks.medkitPercent>25);
});
test('fusion never uses installed ships or parts; max level and away locks hold',()=>{
 const s=fixture(),f=s.fleet;
 assert.ok(setCarrierStructure(f,1,8));assert.ok(commissionShip(f,9,[10]));
 assert.ok(fitShipCard(f,9,null,11));
 assert.deepEqual(charterFusePlan(f,1).spares.map(x=>x.id),[14]);
 assert.deepEqual(charterFusePlan(f,4).spares.map(x=>x.id),[12]);
 f.items.find(x=>x.id===4).lv=MAX_CHARTER_LEVEL;
 assert.equal(upgradeCharterCard(s,4),false);assert.equal(charterFusePlan(f,4).spares.length,0);
 f.orders[9]={galaxy:'origin',at:0};
 assert.equal(upgradeCharterCard(s,9),false);assert.equal(charterFusePlan(f,9).card,null);
 assert.equal(setShipCrew(f,9,'Pilot',6),false);
});

test('a crew candidate can be assigned together with staged gear',()=>{
 const s=fixture(),f=s.fleet;
 f.items.find(c=>c.id===7).lv=20;
 f.items.push({id:15,key:'signal-journal'});
 const before=structuredClone(f);
 assert.equal(setShipCrew(f,1,'Medic',7,Date.now(),[13,5]),false);
 assert.deepEqual(f,before); // The existing medic's gear is not available.
 assert.ok(setShipCrew(f,1,'Medic',7,Date.now(),[13,15]));
 assert.deepEqual(fleetView(f).ships[0].primary.Medic.gearSlots.map(c=>c.id),[13,15]);
 assert.deepEqual(normalizeSave(s).fleet.ships[0].gear,{7:[13,15]});
 assert.ok(fleetView(f).available.some(c=>c.id===5));
});

test('commissioning validates staged gear across the whole crew without partial changes',()=>{
 const f=fixture().fleet;assert.ok(setCarrierStructure(f,1,8));
 const before=structuredClone(f);
 assert.equal(commissionShip(f,9,[10,7],'Fixture',{10:[13],7:[13]}),false);
 assert.equal(commissionShip(f,9,[10,7],'Fixture',{10:[null,13]}),false);
 assert.deepEqual(f,before);
 assert.ok(commissionShip(f,9,[10,7],'Fixture',{7:[13]}));
 assert.equal(fleetView(f).ships[1].primary.Medic.gearSlots[0].id,13);
});
