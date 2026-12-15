import test from 'node:test';
import assert from 'node:assert/strict';
const {newFleet,normalizeFleet,fleetCard,commissionShip,charterAscensionQuote,applyCharterAscension}=await import('../fleet.mjs').catch(()=>import('../dist/fleet.mjs'));
const fixture=()=>{
 const fleet=newFleet();
 fleet.items=[
  {key:'relic-starship',id:1,lv:99},{key:'hack',id:2,lv:99},{key:'shield-spike',id:3,lv:99},
  {key:'phase-drive',id:4,lv:99},{key:'pilotlight',id:5,lv:99,citadel:true},
  {key:'cargo-deck',id:6,lv:99},{key:'maraca',id:7,lv:99},
  {key:'wrenchhand',id:8,lv:50},{key:'shipserpent',id:9,lv:99,condition:'dead'}
 ];
 fleet.seq=9;
 return {fleet,units:1e12};
};
test('Charter ascension preserves ID and Lv99 and scales real ship/crew/part/gear effects',()=>{
 const s=fixture();
 assert.ok(commissionShip(s.fleet,1,[5]));
 for(const [id,read] of [[1,c=>c.base.integrity],[2,c=>c.base.health],[3,c=>c.perks.shieldMs],[4,c=>c.stats.navigation],[6,c=>c.stats.sideSalvage]]){
  const before=fleetCard(s.fleet,id),quote=charterAscensionQuote(s,id),units=s.units;
  assert.ok(quote?.affordable);assert.ok(applyCharterAscension(s,quote));
  const after=fleetCard(s.fleet,id);
  assert.equal(after.lv,99);assert.equal(after.id,before.id);assert.equal(s.units,units-quote.cost);
  assert.ok(read(after)>read(before));assert.ok(!applyCharterAscension(s,quote));
 }
 const normalized=normalizeFleet(JSON.parse(JSON.stringify(s.fleet)));
 for(let id=1;id<=9;id++)assert.deepEqual(fleetCard(normalized,id),fleetCard(s.fleet,id));
 assert.equal(fleetCard(normalized,1).base.cargo,60);assert.equal(fleetCard(normalized,6).perks.cargoSlots,6);
});
test('Charter ascension rejects lower levels, dead crew, consumables, dispatched hulls and unaffordable quotes',()=>{
 const s=fixture();
 assert.ok(commissionShip(s.fleet,1,[5]));
 s.fleet.orders[1]={galaxy:'origin'};
 for(const id of [1,5,7,8,9])assert.equal(charterAscensionQuote(s,id),null);
 s.units=0;
 const q=charterAscensionQuote(s,3);assert.equal(q.affordable,false);assert.equal(applyCharterAscension(s,q),false);
 s.fleet.items.find(c=>c.id===2).ascension=99;assert.equal(fleetCard(s.fleet,2).rarity,'Eternal');assert.equal(charterAscensionQuote(s,2),null);
});
