import test from 'node:test';
import assert from 'node:assert/strict';
import {byFateName,standardOrdinaryPools,standardPackPools,ROSTER,STANDARD_THERIAN_CHANCE} from '../roster.mjs';
import {newSave,openPack,normalizeSave,STANDARD_PACK_DROP_PERCENTS,STANDARD_PACK_TICKETS,STANDARD_PACK_WEIGHTS} from '../engine.mjs';
import {prepareBulkPacks} from '../bulk-packs.mjs';
const rollIn=tier=>(STANDARD_PACK_WEIGHTS.slice(0,tier).reduce((a,b)=>a+b,0)+Math.floor(STANDARD_PACK_WEIGHTS[tier]/2))/STANDARD_PACK_TICKETS;
test('every new Standard card has the native rarity of its name and portrait in single and bulk pulls',()=>{
 for(const source of ['units','gems'])for(let tier=0;tier<=8;tier++)for(const pick of [0,.5,.899999999,.9,.949999999,.95,.999999]){
  let rolls=[rollIn(tier),pick];const save=newSave();
  const [single]=openPack(save,0,()=>rolls.shift(),source);
  assert.equal(single.r,byFateName.get(single.name).tier,single.name);
  save.units=100000;save.gems=1000;
  rolls=Array.from({length:9},()=>[rollIn(tier),pick]).flat();
  const batch=prepareBulkPacks(save,0,9,source,{rng:()=>rolls.shift()});
  assert.equal(batch.cards.length,9);
  for(const card of batch.cards)assert.equal(card.r,byFateName.get(card.name).tier,card.name);
 }
});
test('Legendary Standard draws stay native and reserve 5% of that tier for its original Therians',()=>{
 const cards=standardOrdinaryPools[4].map(i=>ROSTER[i]);
 assert.deepEqual(cards.map(f=>f[0]),['Aura', 'Bell', 'Omen', 'Solarshield', 'Warguard', 'Sunqueen', 'Royal', 'Guilt', 'Harrow']);
 assert.equal(new Set(cards.map(f=>f[2])).size,9);
 assert.deepEqual(standardPackPools[4].slice(9).map(i=>ROSTER[i][0]),['Darktitan','Blackregent','Starghost','Triumph']);
 for(const [chance,name,therian] of [[0,'Aura',false],[.949999,'Harrow',false],[.95,'Darktitan',true],[.999999,'Triumph',true]]){
  const values=[rollIn(4),chance];
  const [card]=openPack(newSave(),0,()=>values.shift());
  assert.equal(card.name,name);assert.equal(card.r,4);assert.equal(card.type==='Therian',therian);
 }
 assert.equal(STANDARD_PACK_DROP_PERCENTS[4],.5);
 assert.ok(Math.abs(STANDARD_PACK_DROP_PERCENTS.reduce((a,b)=>a+b,0)-100)<1e-9);
});
test('every Standard tier uses the 5% Therian boundary for both single and bulk purchases without changing tier odds',()=>{
 assert.equal(STANDARD_THERIAN_CHANCE,.05);
 for(let tier=0;tier<=8;tier++){
  assert.equal(STANDARD_PACK_DROP_PERCENTS[tier],100*STANDARD_PACK_WEIGHTS[tier]/STANDARD_PACK_TICKETS);
  for(const source of ['units','gems']){
   let rolls=[rollIn(tier),.949999999];
   assert.notEqual(openPack(newSave(),0,()=>rolls.shift(),source)[0].type,'Therian');
   rolls=[rollIn(tier),.95];
   assert.equal(openPack(newSave(),0,()=>rolls.shift(),source)[0].type,'Therian');
   const save=newSave();save.units=100000;save.gems=1000;
   rolls=Array.from({length:9},(_,i)=>[rollIn(tier),i===8?.95:.949999999]).flat();
   const bulk=prepareBulkPacks(save,0,9,source,{rng:()=>rolls.shift()});
   assert.equal(bulk.cards.filter(c=>c.type==='Therian').length,1);
   assert.ok(bulk.cards.every(c=>c.r===tier));
  }
 }
});
test('the drop fix does not rewrite owned or ascended cards',()=>{
 const save=newSave();
 save.owned=[{id:1,name:'Sister',r:4,lv:99,ascended:true}];save.team=[1];
 const [card]=normalizeSave(save).owned;
 assert.equal(card.name,'Sister');assert.equal(card.r,4);assert.equal(card.ascended,true);
});
