import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,createBattle,advanceBattle,tickFleetExpeditions} from '../engine.mjs';
import {checkMechanicalFailure,shipRepairUntil,commissionShip,equipStarship,orderSpareShip,releaseSpareShip,setShipCrew,settleCrewCasualties,layCrewToRest,memorialFates,fleetCard,fleetView,fitShipCard,CHARTER_ODDS,CARRIER_REPAIR_MS,ENGINEER_REPAIR_MS,PASSIVE_EXPEDITION_MS} from '../fleet.mjs';
import {preferredTarget} from '../spatial.mjs';

function setup(crew=[2,3,5]){
 const s=newSave();
 s.fleet.items=['relic-starship','pilotlight','healthneedle','wrenchhand','shipserpent','medkit'].map((key,i)=>({key,id:i+1}));
 s.fleet.seq=6;
 assert.ok(commissionShip(s.fleet,1,crew));assert.ok(equipStarship(s.fleet,1));return s;
}
const roundTrip=s=>normalizeSave(JSON.parse(JSON.stringify(s)));
const casualty=(id,role,cur)=>({crewId:id,crewRole:role,cur,name:role});
test('Charter odds distinguish Carrier and Planetary Structures',()=>{
 assert.deepEqual(CHARTER_ODDS.map(x=>x.label),['Starship','Carrier structures','Planetary structures','Ship parts','Crew']);
 assert.deepEqual(CHARTER_ODDS.map(x=>x.chance),[8,8,4,18,62]);
});
test('failure at under 10% recalls uncrewed engineering berth and persists; assigning an engineer shortens the timer',()=>{
 const s=setup([2]);const f=s.fleet;const t=10000;
 assert.equal(checkMechanicalFailure(f,1,.10,t),null);
 assert.deepEqual(checkMechanicalFailure(f,1,.099,t),{onboard:false,until:t+CARRIER_REPAIR_MS});
 assert.equal(f.activeHull,null);assert.equal(f.carrier.docks[0].hullId,1);
 const g=roundTrip(s).fleet;
 assert.equal(equipStarship(g,1,t+1),false);
 assert.equal(setShipCrew(g,1,'Engineer',4,t+100),true);
 assert.equal(shipRepairUntil(g,1,t+101),t+100+ENGINEER_REPAIR_MS);
 assert.equal(equipStarship(g,1,t+5100),true);
 assert.deepEqual(checkMechanicalFailure(g,1,0,t+6000),{onboard:true,until:0});
 assert.equal(g.activeHull,1);
 assert.equal(shipRepairUntil(g,1,t+6000),0);
});
test('passive mechanical failure pauses income and resumes the same order after repair',()=>{
 const s=setup([2]),f=s.fleet,t=1000;
 assert.ok(equipStarship(f,null));assert.ok(orderSpareShip(f,1,'origin',t));
 const rolls=[.5,1,1,.01];
 assert.equal(tickFleetExpeditions(s,t+3*PASSIVE_EXPEDITION_MS,()=>rolls.shift()).explored,1);
 assert.equal(f.orders[1].galaxy,'origin');
 const ready=t+2*PASSIVE_EXPEDITION_MS+CARRIER_REPAIR_MS;
 assert.equal(shipRepairUntil(f,1,t+3*PASSIVE_EXPEDITION_MS),ready);
 assert.equal(tickFleetExpeditions(s,t+4*PASSIVE_EXPEDITION_MS,()=>1).explored,0);
 const restored=roundTrip(s);assert.equal(tickFleetExpeditions(restored,ready+PASSIVE_EXPEDITION_MS-1,()=>1).explored,0);
 assert.equal(tickFleetExpeditions(restored,ready+PASSIVE_EXPEDITION_MS,()=>1).explored,1);
 assert.equal(restored.fleet.orders[1].galaxy,'origin');
});
test('a surviving medic restores an injured crewmate; a dead medic cannot save a defeated ally',()=>{
 let s=setup();let f=s.fleet;
 f.items.find(x=>x.id===5).condition='wounded';
 let result=settleCrewCasualties(f,1,[casualty(2,'Pilot',20),casualty(3,'Medic',20),casualty(5,'Warfighter',0)]);
 assert.deepEqual(result,[{name:'Warfighter',condition:'recovered'}]);
 assert.equal(fleetCard(f,5).condition,undefined);
 f.items.find(x=>x.id===3).condition='wounded';
 settleCrewCasualties(f,1,[casualty(2,'Pilot',25),casualty(3,'Medic',0),casualty(5,'Warfighter',0)]);
 f=roundTrip(s).fleet;
 assert.equal(fleetCard(f,3).condition,'dead');assert.equal(fleetCard(f,5).condition,'dead');
 assert.equal(layCrewToRest(f,1,3),false);
 assert.ok(equipStarship(f,null));
 assert.equal(setShipCrew(f,1,'Medic',null),false);
 assert.equal(layCrewToRest(f,1,3),true);
 assert.equal(layCrewToRest(f,1,3),false);
 assert.equal(fleetCard(f,2).lv,2);
 assert.deepEqual(memorialFates(f).map(c=>c.reason),['DEAD','Laid to rest']);
});
test('without a medic the first defeat is a wound, and a second defeat is permanent',()=>{
 const s=setup([2,5]),f=s.fleet,down=[casualty(2,'Pilot',30),casualty(5,'Warfighter',0)];
 settleCrewCasualties(f,1,down);assert.equal(fleetCard(f,5).condition,'wounded');
 const b=createBattle(s,0,()=>.5),w=b.a.find(x=>x.crewId===5);
 assert.equal(w.cur,Math.ceil(w.hp/2));
 settleCrewCasualties(f,1,down);assert.equal(fleetCard(f,5).condition,'dead');
 assert.equal(createBattle(s,0,()=>.5).a.some(x=>x.crewId===5),false);
});
test('crew wipe destroys hull and fitted gear, frees dock, and memorial survives reload',()=>{
 const s=setup();assert.ok(fitShipCard(s.fleet,1,5,6));
 const b=createBattle(s,0,()=>.5);b.a.forEach(u=>u.cur=0);
 assert.equal(advanceBattle(s,b,10),true);assert.equal(b.lostShip,'C01');
 const f=roundTrip(s).fleet;
 assert.equal(f.ships.length,0);assert.equal(f.carrier.docks[0].hullId,null);
 assert.deepEqual(fleetView(f).available.map(x=>x.name),['Wrenchhand']);
 assert.equal(memorialFates(f).length,5);
 assert.equal(memorialFates(f).find(c=>c.id===1).reason,'Destroyed');
 assert.equal(memorialFates(f).find(c=>c.id===6).reason,'Lost');
 assert.equal(advanceBattle(s,b,10),false);
});
test('Warfighter has stronger base stats and is the first valid target',()=>{
 const s=setup(),b=createBattle(s,0,()=>.5),w=b.a.find(x=>x.crewRole==='Warfighter');
 assert.ok(w.hp>=150&&w.atk>=16&&w.crewDefense>=30);
 for(const e of b.e)assert.equal(preferredTarget(e,b.a,b,b.e),w);
 w.cur=0;
 for(const e of b.e)assert.notEqual(preferredTarget(e,b.a,b,b.e),w);
});

test('saved active engineer repairs do not block departure, while dispatched engineers retain the five-second repair',()=>{
 const s=setup([2,4]),t=10000;
 s.fleet.jumpStatus[1]={failedAt:t,journal:1,repairUntil:t+ENGINEER_REPAIR_MS};
 const f=roundTrip(s).fleet;
 assert.equal(f.activeHull,1);assert.equal(f.jumpStatus[1].repairUntil,0);assert.equal(f.jumpStatus[1].journal,1);
 assert.ok(equipStarship(f,null,t));assert.ok(orderSpareShip(f,1,'origin',t));
 assert.deepEqual(checkMechanicalFailure(f,1,0,t),{onboard:true,until:t+ENGINEER_REPAIR_MS});
 assert.equal(f.orders[1].galaxy,'origin');
});
test('a deceased engineer cannot prevent the active ship from returning for repair',()=>{
 const s=setup([2,4]),t=10000;
 s.fleet.items.find(x=>x.id===4).condition='dead';
 assert.deepEqual(checkMechanicalFailure(s.fleet,1,0,t),{onboard:false,until:t+CARRIER_REPAIR_MS});
 assert.equal(s.fleet.activeHull,null);
});
