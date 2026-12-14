import test from 'node:test';
import assert from 'node:assert/strict';
import {fleetItem,buildDock,commissionShip,fitShipCard,addShipCrew,setCarrierStructure,carrierView,equipStarship,voyageStats,fleetView,PASSIVE_EXPEDITION_MS} from '../fleet.mjs';
import {newSave,normalizeSave,claimStarter,createBattle,voyageReward,tickFleetExpeditions,commandStarship} from '../engine.mjs';
function setup(){
 const s=newSave();claimStarter(s);
 const keys=['vesper','vela','sable','lyra','refinery','phase-drive','salvage-kit','survey-array','mira'];
 s.fleet.items=keys.map((key,i)=>({key,id:i+1}));s.fleet.seq=keys.length;
 assert.ok(buildDock(s,0));assert.ok(commissionShip(s.fleet,1,[2]));
 return s;
}
test('ship parts, crew gear and structures persist and cannot be duplicated or installed in the wrong slot',()=>{
 const s=setup(),f=s.fleet;
 assert.equal(fitShipCard(f,1,2,6),false);
 assert.equal(fitShipCard(f,1,null,7),false);
 assert.equal(setCarrierStructure(f,0,5),false);
 assert.equal(setCarrierStructure(f,1,5),true);
 assert.equal(setCarrierStructure(f,2,5),false);
 assert.equal(buildDock(s,1),false);
 assert.equal(fitShipCard(f,1,null,6),true);
 assert.equal(fitShipCard(f,1,2,7),true);
 assert.equal(addShipCrew(f,1,4),false);
 assert.equal(addShipCrew(f,1,3),true);
 assert.equal(addShipCrew(f,1,9),true);
 const r=normalizeSave(JSON.parse(JSON.stringify(s))),g=r.fleet;
 assert.deepEqual(voyageStats(g,1),{navigation:32,salvage:40,survey:18,recon:0});
 assert.equal(fleetView(g).ships[0].crew[0].gear.name,'Salvage Kit');
 assert.equal(carrierView(g).plots[1].structure.name,'Salvage Refinery');
 assert.equal(fleetView(g).available.some(c=>c.id===5),false);
 assert.equal(fitShipCard(g,1,null,8),true);
 assert.equal(fleetView(g).available.some(c=>c.id===6),true);
 assert.equal(setCarrierStructure(g,1,null),true);
 assert.equal(fleetView(g).available.some(c=>c.id===5),true);
 assert.ok(fleetItem('lyra',4).stats.recon>0);
});
test('gear improves Charter rewards without affecting battle stats; recalled ship gear is editable',()=>{
 const s=setup(),f=s.fleet;
 const before=createBattle(s,null,()=>.1).a.map(c=>[c.hp,c.atk,c.heal]);
 equipStarship(f,1);
 setCarrierStructure(f,1,5);addShipCrew(f,1,3);fitShipCard(f,1,2,7);
 assert.deepEqual(voyageReward(s,{units:100,xp:25}),{units:140,xp:25});
 assert.deepEqual(createBattle(s,null,()=>.1).a.map(c=>[c.hp,c.atk,c.heal]),before);
 equipStarship(f,null);assert.ok(commandStarship(s,1,'origin',100));
 assert.equal(fitShipCard(f,1,2,null),false);
 assert.deepEqual(tickFleetExpeditions(s,100+PASSIVE_EXPEDITION_MS),{explored:1,units:21,xp:3});
});
