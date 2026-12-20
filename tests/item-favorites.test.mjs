import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {newSave,normalizeSave,grantGodMerchantItem,itemSaleStack,itemFusePlan,collectionFusionPlan,sellItemBatch,sellItemCopy,shipRetirementQuote,retireStarship} from '../engine.mjs';
import {newFleet,normalizeFleet,fleetCard,fleetSaleValue,fleetEquipmentSaleStack,charterFusePlan,charterConsumableSaleStack,grantCharterConsumable,sellCharterConsumableBatch,sellFleetEquipmentBatch,commissionShip,fitShipCard,useCharterConsumable} from '../fleet.mjs';
import {toggleGodItemFavorite,toggleCharterItemFavorite,toggleConsumableFavorite,isFavoriteItem,isFavoriteConsumable} from '../item-favorites.mjs';
test('God-item favorites persist per copy and cannot be sold or donated to fusion',()=>{
 const s=newSave();
 for(let i=0;i<3;i++)grantGodMerchantItem(s,'magic-twin-chalice');
 const [a,b,c]=s.itemInventory;
 const stale={rows:itemSaleStack(s,a.id).slice(0,1),value:itemSaleStack(s,a.id)[0].value};
 assert.equal(toggleGodItemFavorite(s,a.id),true);
 assert.equal(toggleGodItemFavorite(s,999),null);
 assert.equal(sellItemBatch(s,a.id,stale),0);
 assert.equal(sellItemCopy(s,a.id,stale.value),0);
 assert.ok(itemSaleStack(s,b.id).every(x=>x.id!==a.id));
 assert.deepEqual(itemFusePlan(s,b.id).spares.map(x=>x.id),[c.id]);
 assert.ok(collectionFusionPlan(s,'items').every(x=>x.spares.every(c=>c.id!==a.id)));
 const restored=normalizeSave({...s,favoriteItems:[a.id,a.id,999]});
 assert.deepEqual(restored.favoriteItems,[a.id]);assert.equal(toggleGodItemFavorite(restored,a.id),false);
});
test('Charter item favorites remove exact copies from sale and fuse donors',()=>{
 const f=newFleet();
 f.items=[{key:'phase-drive',id:1},{key:'phase-drive',id:2},{key:'phase-drive',id:3},{key:'pilotlight',id:4}];
 assert.equal(toggleCharterItemFavorite(f,fleetCard(f,1)),true);
 assert.equal(toggleCharterItemFavorite(f,fleetCard(f,4)),null);
 assert.equal(fleetSaleValue(f,1,{}),0);
 assert.deepEqual(fleetEquipmentSaleStack(f,2,{}).map(x=>x.id),[2,3]);
 assert.deepEqual(charterFusePlan(f,2).spares.map(x=>x.id),[3]);
 const restored=normalizeFleet({...f,favoriteItems:[1,4,500]});
 assert.deepEqual(restored.favoriteItems,[1]);assert.equal(isFavoriteItem(restored,1),true);
});
test('A favorited Charter consumable stack rejects stale selling quotes without blocking use',()=>{
 const s=newSave(),key='bounty-poster';
 assert.ok(grantCharterConsumable(s.fleet,key));
 const rows=charterConsumableSaleStack(s,key);
 assert.equal(rows.length,1);
 const quote={rows,value:rows[0].value};
 assert.equal(toggleConsumableFavorite(s.fleet,key),true);
 assert.deepEqual(charterConsumableSaleStack(s,key),[]);
 assert.equal(sellCharterConsumableBatch(s,key,quote),0);
 const restored=normalizeSave(s);assert.ok(isFavoriteConsumable(restored.fleet,key));
 const use=structuredClone(restored.fleet);assert.equal(useCharterConsumable(use,key),true);
 assert.equal(toggleConsumableFavorite(restored.fleet,key),false);
 assert.equal(charterConsumableSaleStack(restored,key).length,1);
});
test('A fitted favorite blocks stale retirement and a loose favorite blocks a stale sale',()=>{
 const s=newSave(),f=s.fleet;
 f.items=['relic-starship','pilotlight','phase-drive','phase-drive'].map((key,i)=>({id:i+1,key}));
 f.seq=4;
 assert.ok(commissionShip(f,1,[2]));assert.ok(fitShipCard(f,1,null,3));
 const q=shipRetirementQuote(s,1),rows=fleetEquipmentSaleStack(f,4,{}),quote={rows,value:rows[0].value};
 assert.ok(q);
 toggleCharterItemFavorite(f,fleetCard(f,3));toggleCharterItemFavorite(f,fleetCard(f,4));
 assert.equal(retireStarship(s,q),null);
 assert.equal(sellFleetEquipmentBatch(s,4,quote),0);
});
test('Clicking Favorite on an owned God item saves state and updates the dialog',()=>{
 const source=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 const from=source.indexOf("  if(action==='toggle-god-item-favorite'");
 const to=source.indexOf("  if(action==='review-item-sale')",from);
 const actionCode=source.slice(from,to);assert.ok(actionCode.length>50);
 const s=newSave();grantGodMerchantItem(s,'magic-twin-chalice');const id=s.itemInventory[0].id;
 let saved=0,painted=0,focused=0;
 const click=runInNewContext('(action)=>{let notice="";'+actionCode+'}',{
  s,id,toggleGodItemFavorite,fateReview:null,fateSaleReview:null,save(){saved++},render(){},redrawDialog(){painted++},
  fateDialog:{querySelector(){return {focus(){focused++}}}}
 });
 click('toggle-god-item-favorite');assert.ok(isFavoriteItem(s,id));
 click('toggle-god-item-favorite');assert.ok(!isFavoriteItem(s,id));
 assert.deepEqual([saved,painted,focused],[2,2,2]);
});
