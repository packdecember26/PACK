import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptGlobalMarket,resetGlobalMarket,marketMultiplier,marketSellValue,marketSupply,recordMarketSale} from '../item-market.mjs?v=0.1.222';
import {newSave,normalizeSave,grantGodMerchantItem,itemSaleStack,sellItemBatch,itemSaleValue} from '../engine.mjs';
import {grantCharterConsumable,charterConsumableSaleStack,sellCharterConsumableBatch,charterConsumableSale,fleetEquipmentSaleStack,sellFleetEquipmentBatch} from '../fleet.mjs';
import {equipmentSaleQuote} from '../equipment-sale.mjs';
import {merchantStock,buyMerchantOffer} from '../merchant.mjs';
import {ITEMS} from '../items.mjs';
const snapshot=(counts={},mine={})=>acceptGlobalMarket({version:1,counts,mine});
test('exponential premium is global, monotone, bounded, and unavailable snapshot uses base',()=>{
 resetGlobalMarket();
 const key='god:'+ITEMS[0].id;
 assert.equal(marketMultiplier({},key),1);
 for(const [n,m] of [[0,4],[2,Math.sqrt(8)],[4,2],[6,Math.sqrt(2)],[8,1],[100,1]]){
  snapshot({[key]:n});assert.equal(marketMultiplier({},key),m);
  assert.equal(marketMultiplier({},key),marketMultiplier(newSave().marketSales,key));
 }
 assert.equal(marketMultiplier({},null),1);
 resetGlobalMarket();
});
test('real equipment and consumable sales record per-copy sales only after success; market quote changes fail safely',()=>{
 const s=newSave(),copy=grantGodMerchantItem(s,ITEMS[0].id),key='god:'+copy.slug;
 grantGodMerchantItem(s,copy.slug);
 snapshot();
 const q=equipmentSaleQuote(itemSaleStack(s,copy.id),2);
 assert.equal(q.value,8*itemSaleValue(copy));
 snapshot({[key]:4});
 assert.equal(sellItemBatch(s,copy.id,q),0);
 assert.equal(s.marketSales[key],undefined);
 const q2=equipmentSaleQuote(itemSaleStack(s,copy.id),2);
 assert.equal(sellItemBatch(s,copy.id,q2),q2.value);
 assert.equal(s.marketSales[key],2);
 assert.equal(marketSupply(s.marketSales,key),6);
 snapshot({[key]:6},{[key]:2});
 assert.equal(marketSupply(s.marketSales,key),6);
 for(let i=0;i<3;i++)grantCharterConsumable(s.fleet,'maraca');
 const cq=equipmentSaleQuote(charterConsumableSaleStack(s,'maraca'),3);
 assert.equal(cq.value,3*4*charterConsumableSale('maraca'));
 assert.equal(sellCharterConsumableBatch(s,'maraca',cq),cq.value);
 assert.equal(s.marketSales['consumable:maraca'],3);
 assert.deepEqual(normalizeSave(s).marketSales,s.marketSales);
 resetGlobalMarket();
});
test('demand changes merchant unit and gem quotes; stale displayed cost never charges',()=>{
 const s=newSave();s.units=1e8;s.gems=1e6;const now=Date.now();
 resetGlobalMarket();const base=merchantStock(s,now).god[0];
 snapshot();const expensive=merchantStock(s,now).god[0];
 assert.equal(expensive.unitCost,4*base.unitCost);
 assert.equal(buyMerchantOffer(s,expensive.id,'units',{now,expectedCost:base.unitCost}),null);
 assert.equal(s.units,1e8);
 assert.ok(buyMerchantOffer(s,expensive.id,'units',{now,expectedCost:expensive.unitCost}));
 assert.equal(s.units,1e8-expensive.unitCost);
 resetGlobalMarket();
});
test('charter equipment trade counts only equipment, not crew',()=>{
 const s=newSave();s.fleet.items=[{id:1,key:'medkit',lv:1},{id:2,key:'pilotlight',lv:1}];s.fleet.seq=2;
 snapshot();const q=equipmentSaleQuote(fleetEquipmentSaleStack(s.fleet,1,s.marketSales),1);
 assert.ok(sellFleetEquipmentBatch(s,1,q));assert.equal(s.marketSales['charter:medkit'],1);
 const crew=equipmentSaleQuote(fleetEquipmentSaleStack(s.fleet,2,s.marketSales),1);
 assert.ok(sellFleetEquipmentBatch(s,2,crew));assert.equal(Object.keys(s.marketSales).length,1);
 resetGlobalMarket();
});
