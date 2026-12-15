import test from 'node:test';
import assert from 'node:assert/strict';
import {carrierBoard,circuitSolved,startCircuit,extendCircuit,derelictSignal} from '../carrier-terminal.mjs';
import {carrierDetour,finishCarrierDetour,nextSideObjective,visitDetour,stageDerelictTrials} from '../route-detours.mjs';
import {newSave,normalizeSave,resolveCarrierCache,tickFleetExpeditions} from '../engine.mjs';
import {commissionShip,equipStarship,orderSpareShip,openCharterPack,checkMechanicalFailure,shipLogistics,shipHasHack,fleetView,PASSIVE_EXPEDITION_MS} from '../fleet.mjs';
function setup(hack=false){
 const s=newSave();s.cleared=1;
 s.fleet.items=['relic-starship','pilotlight',hack?'hack':'wrenchhand'].map((key,i)=>({key,id:i+1}));s.fleet.seq=3;
 assert.ok(commissionShip(s.fleet,1,[2,3]));assert.ok(equipStarship(s.fleet,1));
 s.detours.origin={leg:1,stage:'fork',nodes:[{id:0,kind:'derelict',lane:-1,parent:null},{id:1,kind:'survey',lane:1,parent:null}],visited:[],completed:[],at:null,history:[]};
 return s;
}
test('hundreds of terminals are deterministic, solvable, randomized, and cover the whole grid',()=>{
 const layouts=new Set();
 for(let seed=1;seed<=250;seed++){
  const b=carrierBoard(seed);assert.deepEqual(b,carrierBoard(seed));assert.ok(circuitSolved(b,b.solution));
  assert.equal(new Set(b.pairs.map(x=>x.code)).size,5);
  layouts.add(JSON.stringify(b.pairs.map(x=>[x.start,x.end])));
 }
 assert.ok(layouts.size>180);
 const sampled=Array.from({length:20000},(_,i)=>i).filter(derelictSignal).length;
 assert.ok(sampled>150&&sampled<250);
});
test('dragging wires can backtrack, cannot cross another line or short pins, and validates the whole board',()=>{
 const b=carrierBoard(327618),paths=b.pairs.map(()=>[]);
 const path=b.solution[0],idx=startCircuit(b,paths,path[0]);
 assert.equal(idx,0);assert.equal(extendCircuit(b,paths,idx,b.pairs[1].start),false);
 assert.equal(extendCircuit(b,paths,idx,path[1]),true);
 assert.equal(extendCircuit(b,paths,idx,path[0]),true);
 assert.equal(paths[idx].length,1);assert.equal(circuitSolved(b,paths),false);
 b.solution.forEach((p,i)=>{
  assert.equal(startCircuit(b,paths,p.at(-1)),i);
  p.slice(0,-1).reverse().forEach(cell=>assert.equal(extendCircuit(b,paths,i,cell),true));
 });
 assert.ok(circuitSolved(b,paths));
});
test('skip setting skips only derelict targets; abandoning is preserved and cannot pay',()=>{
 const s=setup();
 const nodes=s.detours.origin.nodes;
 assert.equal(nextSideObjective({available:nodes},true).id,1);assert.equal(nextSideObjective({available:nodes},false).id,0);
 assert.equal(nextSideObjective({available:[nodes[0]]},true),null);
 assert.ok(visitDetour(s,'origin',1,0));assert.ok(finishCarrierDetour(s,'origin',1,0,false));
 const saved=normalizeSave(s);assert.equal(saved.detours.origin.stage,'mapped');assert.deepEqual(saved.detours.origin.abandoned,[0]);
 assert.equal(resolveCarrierCache(saved,[]),null);assert.equal(saved.derelictHacked,false);assert.equal(saved.fleet.items.length,3);
});
test('correct solution pays loot and Units directly, once',()=>{
 let s=setup();assert.ok(visitDetour(s,'origin',1,0));s=normalizeSave(s);
 const site=carrierDetour(s),b=carrierBoard(site.seed);
 assert.equal(resolveCarrierCache(s,[]),null);assert.equal(s.derelictHacked,false);
 const before=s.units,result=resolveCarrierCache(s,b.solution,{rng:()=>0});
 assert.deepEqual(result.rewards.map(c=>c.kind),['structure','part','gear','ship']);
 assert.equal(s.derelictHacked,true);
 assert.equal(normalizeSave(s).derelictHacked,true);
 const oldSave=structuredClone(s);delete oldSave.derelictHacked;
 assert.equal(normalizeSave(oldSave).derelictHacked,true);
 const archived=structuredClone(oldSave.detours.origin);
 oldSave.detours.origin={leg:archived.leg+1,stage:'fork',nodes:[{id:0,lane:1,parent:null,kind:'survey'}],visited:[],completed:[],history:[archived]};
 assert.equal(normalizeSave(oldSave).derelictHacked,true);
 assert.equal(result.cargoReturned,false);assert.equal(s.fleet.activeHull,1);
 assert.ok(fleetView(s.fleet).available.some(c=>c.kind==='structure'));assert.equal(shipLogistics(s.fleet,1).pendingUnits,0);assert.ok(result.paidUnits>0);assert.equal(s.units,before+result.paidUnits);
 assert.equal(resolveCarrierCache(normalizeSave(s),b.solution),null);
});
test('Hack is Uncommon within crew pulls and repairs like an engineer',()=>{
 const s=setup(true);s.units=10000;s.fleet.opened=1;
 const rolls=[.381,.70,0];
 const items=openCharterPack(s,()=>rolls.shift());
 assert.equal(items[0].name,'Hack');assert.equal(items[0].rarity,'Uncommon');assert.ok(shipHasHack(s.fleet,1));
 assert.deepEqual(checkMechanicalFailure(s.fleet,1,0,1000),{onboard:true,until:0});
});
test('dispatched ships only claim carrier terminals with Hack aboard',()=>{
 for(const canHack of [false,true]){
  const s=setup(canHack),f=s.fleet,t=1000;
  equipStarship(f,null);assert.ok(orderSpareShip(f,1,'origin',t));
  const rolls=[.5,0,0,0,0,0,0];
  assert.equal(tickFleetExpeditions(s,t+PASSIVE_EXPEDITION_MS,()=>rolls.shift()).explored,1);
  const structures=shipLogistics(f,1).cargo.filter(c=>c.kind==='structure');
  assert.equal(structures.length,canHack?1:0);assert.equal(Boolean(f.orders[1]),true);
 }
});

test('private trial queue inserts two playable carriers without replacing any existing side quests',()=>{
 let s=setup();
 s.derelictTrial=2;
 assert.equal(stageDerelictTrials(s),2);
 assert.equal(s.detours.origin.nodes.length,4);
 assert.deepEqual(s.detours.origin.nodes.filter(n=>n.trial).map(n=>n.trial),[1,2]);
 s=normalizeSave(s);assert.equal(stageDerelictTrials(s),0);
 for(const trial of [1,2]){
  const choices=s.detours.origin.nodes.filter(n=>!s.detours.origin.visited.includes(n.id));
  const n=nextSideObjective({available:choices},true);
  assert.equal(n.trial,trial);assert.ok(visitDetour(s,'origin',1,n.id));
  const site=carrierDetour(s);assert.equal(site.trial,trial);
  const result=resolveCarrierCache(s,carrierBoard(site.seed).solution,{rng:()=>0});
  assert.equal(result.inCargo,false);assert.equal(s.fleet.activeHull,1);
 }
 assert.equal(s.detours.origin.completed.length,2);assert.equal(s.cleared,1);
});
test('private trials wait for an already docked objective to resolve',()=>{
 const s=setup();assert.ok(visitDetour(s,'origin',1,0));s.derelictTrial=2;
 assert.equal(stageDerelictTrials(s),0);assert.equal(s.derelictTrial,2);
 assert.ok(finishCarrierDetour(s,'origin',1,0,false));
 assert.equal(stageDerelictTrials(s),2);
});

test('primary Hack bypasses the circuit, unlocks the ignore setting, and pays five times the old Unit amount',()=>{
 const s=setup(true);assert.ok(visitDetour(s,'origin',1,0));
 const before=s.units;
 const reward=resolveCarrierCache(s,[],{automatic:true,rng:()=>0.99});
 assert.ok(reward);
 assert.equal(reward.paidUnits,Math.floor(reward.units*.6));
 assert.ok(reward.units>=1300,'base 65 ×20 or higher');
 assert.equal(s.units,before+reward.paidUnits);
 assert.equal(s.derelictHacked,true);
 assert.equal(resolveCarrierCache(s,[],{automatic:true}),null);
 assert.equal(normalizeSave(s).derelictHacked,true);
});
test('an unequipped or dead Hack cannot bypass a primary terminal',()=>{
 for(const scenario of ['none','dead']){
  const s=setup(scenario==='dead');assert.ok(visitDetour(s,'origin',1,0));
  if(scenario==='dead')s.fleet.items.find(c=>c.key==='hack').condition='dead';
  assert.equal(resolveCarrierCache(s,[],{automatic:true}),null);
  assert.equal(s.units,5000);
  assert.ok(carrierDetour(s),'manual terminal is still available');
 }
});
