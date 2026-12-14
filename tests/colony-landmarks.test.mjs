import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,openPack,settleVoyageReward,offerBanditEncounter,resolveBanditEncounter} from '../engine.mjs';
import {openCharterPack,fleetCard,fleetItem,upgradeCharterCard} from '../fleet.mjs';
import {testCharterCrew} from './charter-fixture.mjs';
import {colonizePlanet,discoverPlanet,installPlanetStructure,colonyYield,collectColonyYield,packStock,bankPacks,vacantPlanet,PLANET_BUILD_MS,planetCardKey} from '../colonies.mjs';
const hour=3600000;
function build(s,keys,t=PLANET_BUILD_MS+10000){
 s.units=40000;let leg=0;while(!vacantPlanet('origin',leg,s.voyage.seed))leg++;
 const p=discoverPlanet(s,'origin',leg);
 assert.ok(colonizePlanet(s,p.id));
 keys.forEach((key,i)=>{s.fleet.seq=Math.max(s.fleet.seq,...s.fleet.items.map(c=>c.id));s.fleet.items.push({id:++s.fleet.seq,key:planetCardKey(key)});assert.ok(installPlanetStructure(s,p.id,i,key,t-PLANET_BUILD_MS));});
 return p;
}
test('production accrues in exact cycles and owned packs persist and open without charging',()=>{
 let s=newSave(),t=PLANET_BUILD_MS+10000;
 build(s,['cathedral','merchant-nation','lab'],t);
 assert.deepEqual(colonyYield(s,t+3*hour-1),{units:1790,xp:179});
 assert.deepEqual(colonyYield(s,t+3*hour),{units:1800,xp:180,standard:1});
 assert.equal(collectColonyYield(s,t+3*hour).standard,1);
 assert.equal(packStock(s,'standard'),1);
 assert.equal(packStock(s,'charter'),0);
 assert.deepEqual(collectColonyYield(s,t+3*hour),{units:0,xp:0});
 bankPacks(s,'charter',1);
 s=normalizeSave(s);s.units=0;
 assert.equal(openPack(s,0,()=>0).length,1);
 const [ship,pilot]=openCharterPack(s,()=>0);
 assert.equal(ship.kind,'ship');assert.equal(pilot.role,'Pilot');
 assert.equal(s.units,0);assert.equal(s.xp,35);
 assert.equal(packStock(s,'standard'),0);assert.equal(packStock(s,'charter'),0);
 assert.equal(openPack(s),null);assert.equal(openCharterPack(s),null);
});
test('Great Archive grants 40% more XP to both pack types and the Citadel preserves new-only training',()=>{
 let s=newSave(),before=openCharterPack(s,()=>0)[1];
 assert.equal(s.xp,25);assert.equal(before.lv,1);
 build(s,['great-archive','citadel']);
 s.xp=0;openPack(s,0,()=>0);assert.equal(s.xp,14);
 const [fresh]=openCharterPack(s,()=>.99);
 assert.equal(s.xp,49);assert.equal(fresh.kind,'crew');assert.equal(fresh.lv,2);
 assert.equal(fresh.base.health,Math.round(fleetItem(fresh.key,fresh.id,2).base.health*110)/100);
 assert.equal(fleetCard(s.fleet,before.id).lv,1);assert.equal(fleetCard(s.fleet,before.id).citadel,undefined);
 s=normalizeSave(s);s.colonies=[];assert.equal(fleetCard(s.fleet,fresh.id).citadel,true);
 assert.ok(upgradeCharterCard(s,fresh.id));const up=fleetCard(s.fleet,fresh.id);
 assert.equal(up.base.health,Math.round(fleetItem(up.key,up.id,3).base.health*110)/100);
});
test('Scrapyard triggers at under 5% on completed player side objectives, not main or loss rolls',()=>{
 const s=testCharterCrew(newSave());build(s,['scrapyard']);
 for(const [side,loot,last,expected] of [[false,true,0,0],[true,false,0,0],[true,true,.05,0],[true,true,.049999,1]]){
  const rolls=[.99,.99,last],reward=settleVoyageReward(s,{units:20,xp:4},'origin',side,()=>rolls.shift()??last,s.fleet.activeHull,loot);
  assert.equal(reward.charterPack??0,expected);
 }
 assert.equal(packStock(s,'charter'),1);
});
test('Bandits recruited after the Citadel is built also receive the permanent boost',()=>{
 const s=testCharterCrew(newSave());s.fleet.seq=5;build(s,['citadel']);
 const key='bandit-hull-warden',hull=s.fleet.activeHull;
 assert.ok(offerBanditEncounter(s,{won:true,galaxy:'origin',crewHull:hull,banditPool:[key]},()=>0));
 const r=resolveBanditEncounter(s,'recruit',key);
 assert.equal(r.recruit.lv,2);assert.equal(r.recruit.citadel,true);
 assert.equal(fleetCard(normalizeSave(s).fleet,r.recruit.id).citadel,true);
});
