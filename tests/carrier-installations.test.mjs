import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave} from '../engine.mjs';
import {beginCarrierInstallation,settleCarrierInstallations,carrierView,fleetSaleValue,commissionShip,setCarrierStructure,equipStarship,carrierUpgradePlan,upgradeCarrierStructure,carrierSalvagePlan,destroyCarrierStructure,voyageStats} from '../fleet.mjs';
function fixture(){
 const s=newSave();
 s.fleet.items=['relic-starship','pilotlight','starship-dock','refinery','observatory','starship-dock'].map((key,i)=>({key,id:i+1}));
 return s;
}
test('Common construction takes 60 seconds, reserves the card, persists and completes once',()=>{
 const s=fixture(),f=s.fleet;
 assert.ok(beginCarrierInstallation(f,1,3,5000));assert.equal(fleetSaleValue(f,3),0);
 assert.equal(beginCarrierInstallation(f,2,3,5000),false);
 assert.equal(beginCarrierInstallation(f,1,4,5000),false);
 assert.ok(commissionShip(f,1,[2]));
 const r=normalizeSave(s),g=r.fleet;
 assert.equal(carrierView(g).plots[1].state,'installing');
 assert.deepEqual(settleCarrierInstallations(g,64999),[]);
 assert.deepEqual(settleCarrierInstallations(g,65000),[1]);
 assert.deepEqual(settleCarrierInstallations(g,65000),[]);
 assert.equal(carrierView(g).plots[1].state,'open');
 assert.equal(g.items.some(c=>c.id===3),false);
});
test('installing bonuses are inactive until completion; upgrades scale actual rewards',()=>{
 const s=fixture(),f=s.fleet;assert.ok(commissionShip(f,1,[2]));assert.ok(equipStarship(f,1));
 assert.ok(beginCarrierInstallation(f,2,4,1000));assert.equal(voyageStats(f).salvage,0);
 settleCarrierInstallations(f,61000);assert.equal(voyageStats(f).salvage,10);
 const normal=carrierUpgradePlan(s,2);assert.ok(upgradeCarrierStructure(s,2,false,normal));
 assert.equal(voyageStats(f).salvage,11);
 const max=carrierUpgradePlan(s,2,true),prior=s.units;
 assert.equal(upgradeCarrierStructure(s,2,true,{...max,cost:max.cost-1}),false);
 assert.ok(upgradeCarrierStructure(s,2,true,max));assert.equal(s.units,prior-max.cost);
 const r=normalizeSave(s);assert.equal(carrierView(r.fleet).plots[2].structure.lv,max.level);
 const refund=carrierSalvagePlan(r.fleet,2);assert.equal(refund.refund,Math.floor(refund.worth/2));
 const balance=r.units;assert.equal(destroyCarrierStructure(r,2,refund),refund.refund);
 assert.equal(r.units,balance+refund.refund);assert.equal(carrierView(r.fleet).plots[2].state,'empty');
 assert.equal(destroyCarrierStructure(r,2,refund),0);assert.equal(voyageStats(r.fleet).salvage,0);
});
test('salvaging an occupied berth preserves its ship, and starter dock cannot respawn',()=>{
 const s=fixture(),f=s.fleet;
 assert.ok(commissionShip(f,1,[2]));assert.equal(carrierSalvagePlan(f,0).canDestroy,false);
 assert.ok(setCarrierStructure(f,1,3));const plan=carrierSalvagePlan(f,0);assert.ok(plan.canDestroy);
 assert.equal(destroyCarrierStructure(s,0,plan),125);
 assert.equal(carrierView(f).plots[1].ship.hull.id,1);
 const first=newSave(),quote=carrierSalvagePlan(first.fleet,0);
 assert.equal(destroyCarrierStructure(first,0,quote),125);
 assert.ok(carrierView(normalizeSave(first).fleet).plots.every(p=>p.state==='empty'));
});

test('player level unlocks Carrier upgrades without creating docks or changing install time',async()=>{
 const {syncCarrierLevel,CARRIER_INSTALL_MS}=await import('../fleet.mjs');
 const s=fixture(),f=s.fleet;
 assert.equal(syncCarrierLevel(f,9),1);assert.equal(syncCarrierLevel(f,10),2);assert.equal(syncCarrierLevel(f,40),5);
 assert.equal(syncCarrierLevel(f,999),5);
 assert.equal(f.carrier.docks.filter(Boolean).length,1);assert.equal(CARRIER_INSTALL_MS,60000);
});
