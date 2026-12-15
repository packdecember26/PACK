import test from 'node:test';
import assert from 'node:assert/strict';
const engine=await import('../engine.mjs').catch(()=>import('../dist/engine.mjs'));
const {effectFor}=await import('../item-effects.mjs').catch(()=>import('../dist/item-effects.mjs'));
const {scaledItem}=await import('../items.mjs').catch(()=>import('../dist/items.mjs'));
const {newSave,normalizeSave,fateAscensionQuote,applyFateAscension,itemFusePlan,collectionStacks,equippedItems}=engine;
const save=()=>normalizeSave({...newSave(),units:9000000,owned:[
 {id:1,name:'Ivory',r:0,lv:99},{id:2,name:'Ivory',r:1,lv:99},{id:3,name:'Chapel',r:0,lv:98},{id:4,name:'Eclipse',r:7,lv:99}
],team:[1],favoriteFates:[1],itemInventory:[{id:5,slug:'magic-twin-chalice',lv:99},{id:6,slug:'magic-twin-chalice',lv:1}],itemLoadout:{1:[5]}});
test('Lv99 God advances one rarity with permanent boosted HP, attack, healing and preserved assignments',()=>{
 const s=save();const q=fateAscensionQuote(s,1);
 assert.equal(fateAscensionQuote(s,3),null);
 assert.equal(fateAscensionQuote(s,4),null);
 assert.equal(q.cost,100000);assert.equal(q.after.lv,99);
 for(const k of ['hp','atk','heal'])assert.ok(q.after[k]>s.owned.find(f=>f.id===2)[k],k);
 assert.equal(applyFateAscension(s,q),true);
 assert.equal(applyFateAscension(s,q),false);
 assert.equal(s.units,8900000);
 assert.deepEqual(s.team,[1]);assert.deepEqual(s.favoriteFates,[1]);assert.equal(s.itemLoadout[1][0],5);
 assert.equal(collectionStacks(s).filter(g=>g[0].name==='Ivory').length,2);
 assert.deepEqual(normalizeSave(JSON.parse(JSON.stringify(s))).owned[0],q.after);
});
test('Ascended items improve actual combat effects, stay equipped, and cannot consume a lower-rarity copy',()=>{
 const s=save();
 const q=fateAscensionQuote(s,5,{item:true});assert.equal(q.from,0);
 assert.ok(applyFateAscension(s,q));
 assert.equal(equippedItems(s,s.owned[0])[0].r,1);
 const copy=s.itemInventory.find(c=>c.id===5);
 assert.ok(effectFor({itemCopies:[copy]},copy.slug).twin>scaledItem(99).twin);
 assert.equal(itemFusePlan(s,6).spares.length,0);
 assert.equal(normalizeSave(JSON.parse(JSON.stringify(s))).itemInventory.find(c=>c.id===5).r,1);
});
test('Quotes show full cost even when unaffordable, and stale or unaffordable confirmations cannot spend',()=>{
 const s=save();s.units=99999;const q=fateAscensionQuote(s,1);assert.equal(q.affordable,false);
 assert.equal(applyFateAscension(s,q),false);assert.equal(s.units,99999);
 s.units=200000;assert.equal(applyFateAscension(s,{...q,cost:1}),false);
});
