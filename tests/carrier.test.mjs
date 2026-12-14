import test from 'node:test';
import assert from 'node:assert/strict';
import {carrierView,setCarrierStructure,updateLegacyCharter,fleetView,commissionShip,equipStarship} from '../fleet.mjs';
import {newSave,normalizeSave,commandStarship,recallStarship} from '../engine.mjs';

function fixture(){
 const s=newSave();s.fleet.items=[{id:1,key:'vesper'},{id:2,key:'vela'},{id:3,key:'wake'},{id:4,key:'maeve'},{id:5,key:'reliquary'},{id:6,key:'vela'}];
 return s;
}
test('one starter dock, no Units purchase, extra dock installs only from a pulled card',()=>{
 const s=fixture(),fuel=s.units;
 assert.deepEqual(carrierView(s.fleet).plots.map(p=>p.state),['open','empty','empty','empty','empty','empty']);
 assert.equal(commissionShip(s.fleet,1,[2]),true);
 assert.equal(commissionShip(s.fleet,3,[4]),false);
 assert.equal(setCarrierStructure(s.fleet,1,7),false);
 s.fleet.items.push({id:7,key:'starship-dock'});
 assert.equal(setCarrierStructure(s.fleet,0,7),false);
 assert.equal(setCarrierStructure(s.fleet,6,7),false);
 assert.equal(setCarrierStructure(s.fleet,1,7),true);
 assert.equal(s.units,fuel);
 assert.equal(setCarrierStructure(s.fleet,2,7),false);
 assert.ok(!s.fleet.items.some(c=>c.id===7));
 assert.equal(commissionShip(s.fleet,3,[4]),true);
 const r=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(carrierView(r.fleet).plots[0].ship.hull.id,1);
 assert.equal(carrierView(r.fleet).plots[1].ship.hull.id,3);
});
test('away ship reserves, active ship is docked, and recall returns ship to its berth',()=>{
 const s=fixture();
 s.fleet.items.push({id:7,key:'starship-dock'});commissionShip(s.fleet,1,[2]);setCarrierStructure(s.fleet,5,7);commissionShip(s.fleet,3,[4]);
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
test('older unbuilt carriers gain a starter dock; existing structures and docks are not erased',()=>{
 const s=fixture();
 s.fleet.items.push({id:7,key:'refinery'});
 s.fleet.carrier={level:4,docks:Array(6).fill(null),structures:{0:7}};
 const r=normalizeSave(s),v=carrierView(r.fleet);
 assert.equal(v.level,4);assert.equal(v.plots[0].structure.key,'refinery');assert.equal(v.plots[1].state,'open');
 assert.deepEqual(normalizeSave(r).fleet.carrier,r.fleet.carrier);
});
test('optional Charter card refresh keeps IDs, assignments, equipment, orders and dock occupancy',()=>{
 const s=fixture();
 s.fleet.items.push({id:7,key:'survey-array'},{id:8,key:'salvage-kit'},{id:9,key:'starship-dock'});
 const f=s.fleet;f.opened=8;
 assert.equal(commissionShip(f,1,[2]),true);assert.ok(equipStarship(f,1));
 f.ships[0].part=7;f.ships[0].gear[2]=8;
 assert.ok(setCarrierStructure(f,1,9));assert.ok(commissionShip(f,3,[4]));
 assert.ok(commandStarship(s,3,'origin',100));
 const snapshot=structuredClone(f);assert.equal(updateLegacyCharter(f),8);
 const r=normalizeSave(s),ships=fleetView(r.fleet).ships;
 assert.equal(ships[0].hull.name,'Relic Starship');assert.equal(ships[0].crew[0].name,'Pilotlight');
 assert.equal(ships[0].part.name,'Survey Drones');assert.equal(ships[0].crew[0].gear.name,'Supply Backpack');
 for(const key of ['activeHull','ships','carrier','orders','opened'])assert.deepEqual(r.fleet[key],snapshot[key]);
 assert.equal(updateLegacyCharter(r.fleet),0);
});
