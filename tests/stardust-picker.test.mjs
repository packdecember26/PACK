import test from 'node:test';
import assert from 'node:assert/strict';
import {newFleet, fleetCard, fleetView, charterConsumables, charterConsumableTargets, charterConsumableUseLimit, charterConsumablePicker, charterConsumableStacks, quoteCharterConsumableUse, applyCharterConsumableUse, commissionShip, equipStarship, charterCardUpgradeCost} from '../fleet.mjs';
import {choicePage} from '../selection.mjs';
import {newSave, voyageReward, commandStarship, tickFleetExpeditions} from '../engine.mjs';
import {galaxyRewardMultiplier, galaxyDifficulty} from '../charter.mjs';
import {PASSIVE_EXPEDITION_MS} from '../fleet.mjs';
const keys=['stardust','treasure','gun-parts','decommissioned-starship-parts','maraca','supernova-six-pack','bounty-poster','nightclub-stamp'];
test('fast picker keeps target order, names, rarity, quantities and eligibility in every consumable category',()=>{
 const f=newFleet();f.items=[
  {id:1,key:'relic-starship',lv:12},{id:2,key:'pilotlight',lv:4},{id:3,key:'healthneedle',lv:99,ascension:2},
  {id:4,key:'medkit',lv:95},{id:5,key:'wrenchhand',condition:'dead'},{id:6,key:'shipserpent',lv:97},
  {id:7,key:'relic-starship',lv:99},{id:8,key:'pilotlight'},{id:9,key:'healthneedle'},
  ...keys.flatMap((key,i)=>Array.from({length:13},(_,n)=>({id:100+i*20+n,key,finderLevel:22})))
 ];
 assert.ok(commissionShip(f,1,[2]));f.ships[0].callSign='Test Ship';f.ships[0].cargo=[9,100];
 assert.ok(equipStarship(f,1));
 for(const key of keys){
  const timed=key==='bounty-poster'||key==='nightclub-stamp';
  const original=timed?[]:key==='maraca'||key==='supernova-six-pack'?fleetView(f).ships.filter(ship=>(key!=='maraca'||f.activeHull!==ship.hull.id)&&!f.orders[ship.hull.id]&&ship.crew.some(c=>c.condition!=='dead')).map(ship=>({...ship.hull,name:ship.callSign??ship.hull.name})):
   charterConsumableTargets(f,key).map(c=>({...c,name:f.ships.find(x=>x.hull===c.id)?.callSign??c.name}));
  const oldMax=timed?charterConsumableUseLimit(f,key):original.reduce((n,c)=>Math.max(n,charterConsumableUseLimit(f,key,c.id)),0);
  const p=charterConsumablePicker(f,key);
  assert.equal(p.owned,charterConsumables(f,key).length,key);
  assert.deepEqual(p.card,charterConsumables(f,key)[0],key);
  assert.equal(p.max,oldMax,key);
  const expected=original.map(c=>({id:c.id,key:c.key,kind:c.kind,name:c.name,lv:c.lv,rarity:c.rarity,limit:charterConsumableUseLimit(f,key,c.id)}));
  assert.deepEqual(p.targets,expected,key);assert.deepEqual(choicePage(p.targets).cards.map(x=>x.id),choicePage(original).cards.map(x=>x.id));
  assert.equal(charterConsumablePicker(f,key,{includeTargets:false}).max,oldMax,key);
 }
 f.orders[1]={galaxy:'origin',at:0};assert.ok(!charterConsumablePicker(f,'stardust').targets.some(c=>c.id===2));
 const actual=charterConsumableStacks(f);
 for(const {card,count} of actual){assert.equal(count,charterConsumables(f,card.key).length);assert.deepEqual(card,charterConsumables(f,card.key)[0]);}
});
test('Stardust use keeps exact discounts and cannot consume cargo, duplicate or lose copies',()=>{
 const f=newFleet();f.items=[{id:1,key:'pilotlight',lv:7},{id:2,key:'stardust',finderLevel:10},{id:3,key:'stardust'},{id:4,key:'stardust'}];
 const before=charterCardUpgradeCost(f,fleetCard(f,1)),q=quoteCharterConsumableUse(f,'stardust',1,2);
 const aft=applyCharterConsumableUse(f,q,1000);assert.deepEqual(q.ids,[2,3]);assert.equal(f.items.length,4);
 assert.deepEqual(aft.items.map(x=>x.id),[1,4]);assert.equal(aft.items[0].dustUses,2);assert.equal(aft.items[0].dustAt,1000);
 assert.equal(charterCardUpgradeCost(aft,fleetCard(aft,1)),Math.ceil(before*.6**2-1e-9));
 assert.equal(applyCharterConsumableUse(aft,q,1000),null);
});
test('large collection detail and target views are linear and keep every eligible copy',()=>{
 const f=newFleet();f.items=Array.from({length:1200},(_,i)=>({id:i+1,key:i%6===0?'stardust':i%2?'pilotlight':'healthneedle',lv:i%99+1}));
 const t=performance.now();const detail=charterConsumablePicker(f,'stardust',{includeTargets:false});const page=charterConsumablePicker(f,'stardust');
 assert.equal(detail.max,200);assert.equal(detail.targets.length,0);assert.equal(page.targets.length,1000);
 assert.equal(choicePage(page.targets).cards.length,9);console.log('1200-copy detail+picker ms:',Math.round((performance.now()-t)*100)/100);
});
test('Silver gross successful expedition Units and XP are 1000 times Crimson; other galaxies unchanged',()=>{
 const s=newSave();s.cleared=4;s.voyage.legs=96;s.veilVoyage.legs=100;
 assert.equal(galaxyRewardMultiplier('veil'),2);
 assert.equal(galaxyRewardMultiplier('galaxy-2'),2000);
 assert.equal(galaxyRewardMultiplier('galaxy-3'),8);
 const raw={units:150,xp:40},bonus={salvage:0,survey:0};
 for(const side of [true,false])for(const noncombat of [true,false]){
  const a=voyageReward(s,raw,bonus,side,'veil',noncombat),b=voyageReward(s,raw,bonus,side,'galaxy-2',noncombat);
  assert.equal(b.units,a.units*1000);assert.equal(b.xp,a.xp*1000);
 }
 // Send an identical spare ship down the same elapsed voyage, changing only galaxy.
 const fixture=()=>{const s=newSave();s.cleared=4;s.voyage.legs=96;s.veilVoyage.legs=100;
 s.fleet.items=[{id:1,key:'relic-starship'},{id:2,key:'pilotlight'}];assert.ok(commissionShip(s.fleet,1,[2]));return s;};
 const a=fixture(),b=fixture(),start=1000;
 assert.ok(commandStarship(a,1,'veil',start,()=>.99));assert.ok(commandStarship(b,1,'galaxy-2',start,()=>.99));
 const x=tickFleetExpeditions(a,start+PASSIVE_EXPEDITION_MS*10,()=>.99),y=tickFleetExpeditions(b,start+PASSIVE_EXPEDITION_MS*10,()=>.99);
 assert.equal(x.explored,y.explored);assert.ok(x.explored>0);assert.equal(y.xp,x.xp*1000);assert.equal(y.units,x.units*1000);
});
