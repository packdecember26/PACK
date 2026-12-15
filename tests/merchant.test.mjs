import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,grant,openPack,itemCopies} from '../dist/engine.mjs';
import {openCharterPack,charterCardSaleValue} from '../dist/fleet.mjs';
import {buyGemPack,buyMerchantOffer,merchantStock} from '../dist/merchant.mjs';

test('merchant rotates by UTC day with three distinct Charter categories and three distinct God items',()=>{
 const s=newSave(),today=1700000000000;
 const a=merchantStock(s,today);
 assert.deepEqual(a,merchantStock(s,a.resetAt-1));
 assert.equal(merchantStock(s,a.resetAt).day,a.day+1);
 assert.equal(new Set(a.god.map(x=>x.card.id)).size,3);
 assert.equal(new Set(a.charter.map(x=>x.category)).size,3);
 for(const o of a.charter){
  assert.equal(o.unitCost,5*charterCardSaleValue(o.card));
  assert.equal(o.gemCost,Math.ceil(o.unitCost/1000));
 }
});
test('ownership and sold receipts persist and cannot buy yesterday stock',()=>{
 const s=newSave(),now=Date.now(),offer=merchantStock(s,now).god[0];
 const purchase=buyMerchantOffer(s,offer.id,'units',{now});
 assert.equal(purchase.card.slug,offer.card.id);
 assert.equal(s.units,5000-offer.unitCost);
 const load=normalizeSave(s);
 assert.equal(itemCopies(load,offer.card.id).length,1);
 assert.equal(buyMerchantOffer(load,offer.id,'units',{now}),null);
 assert.equal(buyMerchantOffer(load,offer.id,'units',{now:now+86400000}),null);
});
test('gem purchases spend earned balance first and do not use Units or free packs',()=>{
 const s=newSave();s.gems=2;s.packsOwned.standard=1;
 const standard=buyGemPack(s,0,{rng:()=>0});
 assert.deepEqual([standard.earnedSpent,standard.paidSpent,standard.cards.length],[2,0,1]);
 assert.deepEqual([s.units,s.gems,s.packsOwned.standard],[5000,0,1]);
 s.gems=1;
 assert.equal(buyGemPack(s,1,{paid:3}),null);
 const charter=buyGemPack(s,1,{paid:4,rng:()=>0});
 assert.deepEqual([charter.earnedSpent,charter.paidSpent,charter.cards.length],[1,4,2]);
 assert.equal(charter.cards[1].role,'Pilot');
 assert.equal(s.units,5000);
 assert.equal(s.gems,0);
});
test('every actual earned level grants three gems through battle/Standard/Charter XP',()=>{
 const s=newSave();grant(s,0,202);assert.deepEqual([s.level,s.gems],[3,6]);
 s.xp=99;openPack(s,0,()=>0);assert.equal(s.gems,9);
 s.xp=99;openCharterPack(s,()=>0);assert.equal(s.gems,12);
 assert.equal(normalizeSave(s).gems,12);
});
