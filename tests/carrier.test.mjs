import test from 'node:test';
import assert from 'node:assert/strict';
import {carrierView,buildDock,upgradeCarrier,carrierUpgradeCost,dockBuildCost,commissionShip,equipStarship} from '../fleet.mjs';
import {newSave,normalizeSave,commandStarship,recallStarship} from '../engine.mjs';

function fixture(){
 const s=newSave();s.fleet.items=[{id:1,key:'vesper'},{id:2,key:'vela'},{id:3,key:'wake'},{id:4,key:'maeve'},{id:5,key:'reliquary'},{id:6,key:'vela'}];
 return s;
}
test('the six plots are empty until a dock is built; commissioning requires a vacant berth',()=>{
 const s=fixture(),fuel=s.units;
 assert.deepEqual(carrierView(s.fleet).plots.map(p=>p.state),Array(6).fill('empty'));
 assert.equal(commissionShip(s.fleet,1,[2]),false);
 assert.equal(buildDock(s,6),false);
 assert.equal(buildDock(s,4),true);
 assert.equal(s.units,fuel);
 assert.equal(carrierView(s.fleet).plots[4].state,'open');
 assert.equal(commissionShip(s.fleet,1,[2]),true);
 assert.equal(carrierView(s.fleet).plots[4].ship.hull.id,1);
 assert.equal(commissionShip(s.fleet,3,[4]),false);
 const cost=dockBuildCost(s.fleet);
 assert.equal(buildDock(s,1),true);assert.equal(s.units,fuel-cost);
 assert.equal(commissionShip(s.fleet,3,[4]),true);
 const r=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(carrierView(r.fleet).plots[4].ship.hull.id,1);
 assert.equal(carrierView(r.fleet).plots[1].ship.hull.id,3);
});
test('away ship reserves, active ship is docked, and recall returns ship to its berth',()=>{
 const s=fixture();
 buildDock(s,0);commissionShip(s.fleet,1,[2]);buildDock(s,5);commissionShip(s.fleet,3,[4]);
 equipStarship(s.fleet,1);
 assert.equal(commandStarship(s,3,'origin',1000),true);
 let v=carrierView(normalizeSave(s).fleet);
 assert.equal(v.plots[0].state,'docked');assert.equal(v.plots[5].state,'reserved');
 assert.equal(v.plots[5].ship.hull.id,3);
 assert.equal(commissionShip(s.fleet,5,[6]),false);
 assert.equal(recallStarship(s,3,2000),true);
 v=carrierView(s.fleet);assert.equal(v.plots[5].state,'docked');
});
test('existing ships migrate to berths and overflow is retained without creating new berths beyond six',()=>{
 const s=newSave();delete s.fleet.carrier;
 for(let n=0;n<8;n++){
  const id=n*2+1;s.fleet.items.push({id,key:'vesper'},{id:id+1,key:'vela'});
  s.fleet.ships.push({hull:id,crew:[id+1]});
 }
 s.fleet.activeHull=15;
 const r=normalizeSave(s),v=carrierView(r.fleet);
 assert.equal(r.fleet.ships.length,8);
 assert.equal(v.plots.length,6);
 assert.ok(v.plots.every(p=>p.state==='docked'));
 assert.deepEqual(v.overflow.map(x=>x.ship.hull.id),[13,15]);
 assert.equal(r.fleet.activeHull,15);
});
test('upgrades are saved, stop at level five, and make future docks cheaper',()=>{
 const s=fixture();s.units=10000;buildDock(s,0);
 const old=dockBuildCost(s.fleet),units=s.units,cost=carrierUpgradeCost(s.fleet);
 assert.equal(upgradeCarrier(s),true);assert.equal(s.units,units-cost);assert.equal(dockBuildCost(s.fleet),old-35);
 for(let n=0;n<3;n++)assert.equal(upgradeCarrier(s),true);
 assert.equal(upgradeCarrier(s),false);
 assert.equal(carrierView(normalizeSave(s).fleet).level,5);
 assert.equal(carrierView(s.fleet).plots.filter(p=>p.state==='open').length,1);
});
