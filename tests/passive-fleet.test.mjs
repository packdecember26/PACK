import test from 'node:test';
import assert from 'node:assert/strict';
import {setCarrierStructure,activeStarship,commissionShip,equipStarship,starshipStatus,PASSIVE_EXPEDITION_MS as cycle,PASSIVE_MAX_CYCLES as cap,PASSIVE_REWARD as reward} from '../fleet.mjs';
import {newSave,normalizeSave,commandStarship,recallStarship,tickFleetExpeditions,fleetExplored,totalGalaxyExplored} from '../engine.mjs';

function fixture(){
 const s=newSave();s.fleet.items=[{id:1,key:'vesper'},{id:2,key:'vela'},{id:3,key:'wake'},{id:4,key:'maeve'},{id:5,key:'reliquary'},{id:6,key:'vela'}];
 for(let index=1;index<3;index++){
  const id=100+index;s.fleet.items.push({id,key:'starship-dock'});
  assert.equal(setCarrierStructure(s.fleet,index,id),true);
 }
 assert.equal(commissionShip(s.fleet,1,[2]),true);
 assert.equal(commissionShip(s.fleet,3,[4]),true);
 assert.equal(commissionShip(s.fleet,5,[6]),true);
 return s;
}
test('active ship is explicitly equipped and cannot be passively commanded',()=>{
 const s=fixture();assert.equal(activeStarship(s.fleet),null);
 assert.equal(equipStarship(s.fleet,2),false);
 assert.equal(equipStarship(s.fleet,1),true);
 assert.equal(activeStarship(s.fleet)?.hull.id,1);
 assert.equal(commandStarship(s,1,'origin',1000),false);
 assert.equal(commandStarship(s,3,'veil',1000),false);
 assert.equal(commandStarship(s,3,'invalid',1000),false);
 assert.equal(commandStarship(s,3,'origin',1000),true);
 assert.equal(equipStarship(s.fleet,3),false);
 assert.equal(commandStarship(s,3,'origin',1100),false);
 assert.equal(s.fleet.orders[3].at,1000);
 assert.equal(normalizeSave(s).fleet.activeHull,1);
});
test('statuses cycle, completion is idempotent, and main route remains untouched',()=>{
 const s=fixture(),start=1000;
 equipStarship(s.fleet,1);commandStarship(s,3,'origin',start);
 const route=JSON.stringify(s.voyage);
 assert.equal(starshipStatus(s.fleet,3,start).state,'exploring');
 assert.equal(starshipStatus(s.fleet,3,start+cycle*.6).state,'battling');
 assert.equal(starshipStatus(s.fleet,3,start+cycle*.9).state,'surveying');
 assert.equal(tickFleetExpeditions(s,start+cycle-1).explored,0);
 assert.deepEqual(tickFleetExpeditions(s,start+cycle),{explored:1,...reward,units:Math.floor(reward.units*.6)});
 assert.equal(starshipStatus(s.fleet,3,start+cycle).state,'exploring');
 assert.equal(starshipStatus(s.fleet,3,start+cycle).explored,1);
 assert.equal(tickFleetExpeditions(s,start+cycle).explored,0);
 assert.equal(tickFleetExpeditions(normalizeSave(s),start+cycle).explored,0);
 assert.equal(fleetExplored(s,'origin'),1);
 assert.equal(totalGalaxyExplored(s,'origin'),1);
 assert.equal(JSON.stringify(s.voyage),route);
 assert.equal(s.cleared,0);
 assert.equal(s.fleet.activeHull,1);
});
test('moving and recalling settles old orders without changing the selected galaxy',()=>{
 const s=fixture();s.cleared=1;s.legacyVeilAccess=true;
 assert.equal(commandStarship(s,3,'origin',1000),true);
 assert.equal(commandStarship(s,3,'veil',1000+cycle,()=>1),true);
 assert.equal(fleetExplored(s,'origin'),1);
 assert.equal(s.galaxy,'origin');assert.equal(s.cleared,1);
 assert.equal(totalGalaxyExplored(s,'origin'),2); // One manual, one passive.
 assert.equal(starshipStatus(s.fleet,3,1000+cycle).galaxy,'veil');
 assert.equal(recallStarship(s,3,1000+2*cycle,()=>1),true);
 assert.equal(recallStarship(s,3,1000+2*cycle,()=>1),false);
 assert.equal(fleetExplored(s,'veil'),1);
 assert.equal(starshipStatus(s.fleet,3,1000+2*cycle).state,'idle');
 assert.equal(equipStarship(s.fleet,3),true);
});
test('offline cap applies per ship once, preserving time remainder',()=>{
 const s=fixture();commandStarship(s,3,'origin',1000);commandStarship(s,5,'origin',1000);
 const after=1000+(cap+10)*cycle+cycle/2;
 const loaded=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(tickFleetExpeditions(loaded,after).explored,cap*2);
 assert.equal(fleetExplored(loaded,'origin'),cap*2);
 assert.equal(tickFleetExpeditions(loaded,after).explored,0);
 assert.equal(tickFleetExpeditions(loaded,after-cycle).explored,0);
 assert.equal(tickFleetExpeditions(loaded,after+cycle/2).explored,2);
});

test('commanded ships deposit 40× base Units into wallet, preserve all legacy balances once, and keep orders after reload',()=>{
 const s=fixture(),start=1000,before=s.units;
 s.fleet.bankedUnits=123;s.fleet.ships[0].pendingUnits=45;
 assert.equal(tickFleetExpeditions(s,start).units,168);
 assert.equal(s.units,before+168);assert.equal(tickFleetExpeditions(s,start).units,0);
 commandStarship(s,3,'origin',start,()=>.99);commandStarship(s,5,'origin',start,()=>.99);
 const result=tickFleetExpeditions(s,start+cycle,()=>.99);
 assert.equal(result.explored,2);assert.equal(result.units,2*360);
 assert.equal(s.units,before+168+720);assert.equal(s.fleet.ships.every(x=>x.pendingUnits===0),true);
 const restored=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(tickFleetExpeditions(restored,start+cycle,()=>.99).units,0);
 assert.equal(tickFleetExpeditions(restored,start+2*cycle,()=>.99).units,720);
 assert.equal(restored.units,before+168+1440);
 assert.equal(Object.keys(restored.fleet.orders).length,2);
 assert.ok(recallStarship(restored,3,start+2*cycle,()=>.99));
 assert.equal(tickFleetExpeditions(restored,start+3*cycle,()=>.99).units,360);
});
