import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newSave} from '../engine.mjs';
import {BULK_PACK_PRESETS,bulkPackQuote,prepareBulkPacks} from '../bulk-packs.mjs';

test('only the 9,999-pack Gem prices are halved again',()=>{
 const save=newSave();
 assert.deepEqual(BULK_PACK_PRESETS.map(n=>bulkPackQuote(save,0,n,'gems').cost),[2,10,50,500,2500]);
 assert.deepEqual(BULK_PACK_PRESETS.map(n=>bulkPackQuote(save,1,n,'gems').cost),[4,20,100,1000,5000]);
});

test('the actual 99 Standard Gem purchase uses the quoted discounted cost',()=>{
 const save=newSave();save.gems=50;
 const order=prepareBulkPacks(save,0,99,'gems',{rng:()=>0.2});
 assert.equal(order.cost,50);
 assert.equal(order.earned,50);
 assert.equal(order.draft.gems,0);
 assert.ok(order.draft.level>save.level);
 assert.equal(order.cards.length,99);
 assert.equal(save.gems,50);
});

test('the 9,999-pack quote debits earned Gems before the paid wallet',()=>{
 const save=newSave();save.gems=500;
 for(const [tier,cost] of [[0,2500],[1,5000]]){
  const wallet=cost-save.gems;
  assert.equal(bulkPackQuote(save,tier,9999,'gems',wallet-1).affordable,false);
  const quote=bulkPackQuote(save,tier,9999,'gems',wallet);
  assert.equal(quote.affordable,true);
  assert.equal(quote.paidSpent,wallet);
 }
});
