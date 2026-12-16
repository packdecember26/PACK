import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,shipRetirementQuote,retireStarship,itemSaleValue,createBattle,advanceBattle} from '../engine.mjs';
import {fleetCard,fleetView,commissionShip,fitShipCard,equipStarship,recordShipExpedition,shipSuccessfulExpeditions,charterCardSaleValue,charterConsumableSale,RETIRE_UNITS_PER_VOYAGE} from '../fleet.mjs';
function fixture(){
 const s=newSave(),f=s.fleet;
 f.items=['relic-starship','pilotlight','healthneedle','phase-drive','medkit','medkit','stardust','relic-starship','pilotlight'].map((key,i)=>({key,id:i+1}));
 f.seq=f.items.length;f.carrier.docks[1]={hullId:null};
 assert.ok(commissionShip(f,1,[2,3]));assert.ok(commissionShip(f,8,[9]));
 assert.ok(fitShipCard(f,1,null,4));assert.ok(fitShipCard(f,1,3,5));
 return s;
}
test('retirement pays installed card values, cargo, recorded voyages and pending Units exactly once',()=>{
 const s=fixture(),f=s.fleet,h=f.ships[0],old=s.units;
 h.cargo=[7];f.items[6].finderLevel=5;
 h.battleCargo=[80];s.itemInventory=[{id:80,slug:'magic-twin-chalice',lv:2}];s.relics=['magic-twin-chalice'];
 f.shipExplored[1]={origin:4};for(let i=0;i<3;i++)recordShipExpedition(f,1,'origin');
 f.passiveExplored.origin=4;h.pendingUnits=55;
 const q=shipRetirementQuote(s,1);
 const expected=[1,2,3,4,5].reduce((n,id)=>n+charterCardSaleValue(fleetCard(f,id)),0)+charterConsumableSale('stardust',5)+itemSaleValue(s.itemInventory[0]);
 assert.equal(q.contents,expected);assert.equal(q.expeditions,7);assert.equal(q.total,expected+7*RETIRE_UNITS_PER_VOYAGE+55);
 h.pendingUnits++;assert.equal(retireStarship(s,q),null);assert.equal(s.units,old);h.pendingUnits--;
 assert.equal(retireStarship(s,q).total,q.total);assert.equal(s.units,old+q.total);
 assert.equal(retireStarship(s,q),null);assert.deepEqual(f.items.map(c=>c.id),[6,8,9]);assert.equal(s.itemInventory.length,0);
 assert.equal(f.carrier.docks[0].hullId,null);assert.equal(f.carrier.docks[1].hullId,8);assert.equal(f.passiveExplored.origin,4);
 assert.equal(shipRetirementQuote(normalizeSave(s),1),null);assert.equal(fleetView(f).ships.length,1);
});
test('retirement is rejected until docked, and voyage history survives reload',()=>{
 const s=fixture(),f=s.fleet;
 f.orders[1]={galaxy:'origin',at:0};assert.equal(shipRetirementQuote(s,1),null);
 delete f.orders[1];assert.ok(equipStarship(f,1));assert.equal(shipRetirementQuote(s,1),null);
 const b=createBattle(s,0,()=>.8);for(const e of b.e)e.cur=0;
 assert.ok(advanceBattle(s,b,1,()=>.9));assert.equal(advanceBattle(s,b,1,()=>.9),false);
 f.shipExplored[1].veil=2;assert.equal(shipSuccessfulExpeditions(f,1),3);
 const restored=normalizeSave(s);assert.equal(shipSuccessfulExpeditions(restored.fleet,1),3);
 assert.ok(equipStarship(restored.fleet,null));assert.equal(shipRetirementQuote(restored,1).expeditions,3);
});
