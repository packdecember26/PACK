import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newSave} from '../engine.mjs';
import {BULK_PACK_PRESETS,bulkPackQuote,prepareBulkPacks} from '../bulk-packs.mjs';

test('Gem prices halve for large packs and remain unchanged for 1 and 9',()=>{
 const save=newSave();
 assert.deepEqual(BULK_PACK_PRESETS.map(n=>bulkPackQuote(save,0,n,'gems').cost),[2,10,50,500,5000]);
 assert.deepEqual(BULK_PACK_PRESETS.map(n=>bulkPackQuote(save,1,n,'gems').cost),[4,20,100,1000,10000]);
});

test('the actual 99 Standard Gem purchase uses the quoted discounted cost',()=>{
 const save=newSave();save.gems=50;
 const order=prepareBulkPacks(save,0,99,'gems',{rng:()=>0.2});
 assert.equal(order.cost,50);
 assert.equal(order.earned,50);
 assert.equal(order.draft.gems,3*(order.draft.level-save.level));
 assert.equal(order.cards.length,99);
 assert.equal(save.gems,50);
});
