import test from 'node:test';
import assert from 'node:assert/strict';
import {ITEMS,itemById} from '../items.mjs';
import {claimStarter,createBattle,equipItem,equippedItem,itemHolder,mergeDuplicates,newSave,normalizeSave,unequipItem,upgrade} from '../engine.mjs';

function fixture(){
 const s=newSave();
 claimStarter(s);
 s.relics.push("ritual-shield-scroll");
 const guardian=s.owned.find(x=>x.klass==='Guardian');
 const healer=s.owned.find(x=>x.klass==='Healer');
 const spare={...guardian,id:++s.seq};
 s.owned.push(spare);
 return {s,guardian,healer,spare};
}
test('catalog defines nine class-independent collectible items',()=>{
 assert.equal(ITEMS.length,9);
 assert.equal(itemById.size,9);
 assert.equal(new Set(ITEMS.map(item=>item.id)).size,9);
 for(const item of ITEMS)assert.equal(Object.hasOwn(item,'klass'),false);
 assert.deepEqual(newSave().equipment,{});
 assert.deepEqual(newSave().relics,[]);
});
test('equipment explicitly moves between classes and unequips',()=>{
 const {s,guardian,healer,spare}=fixture(),slug='ritual-shield-scroll';
 assert.equal(equipItem(s,healer.id,slug),true);
 assert.equal(itemHolder(s,slug).id,healer.id);
 assert.equal(equipItem(s,9000,slug),false);
 assert.equal(equipItem(s,guardian.id,'constructor'),false);
 assert.equal(equipItem(s,guardian.id,slug,healer.id),true);
 assert.equal(equipItem(s,spare.id,slug),false);
 assert.equal(equipItem(s,spare.id,slug,healer.id),false);
 assert.equal(equipItem(s,spare.id,slug,guardian.id),true);
 assert.equal(equippedItem(s,guardian),null);
 assert.equal(equippedItem(s,spare)?.id,slug);
 assert.equal(unequipItem(s,guardian.id,slug),false);
 assert.equal(unequipItem(s,spare.id,slug),true);
 assert.equal(itemHolder(s,slug),null);
});
test('save round-trip accepts valid items only and upgrade preserves ownership',()=>{
 const {s,guardian,healer,spare}=fixture(),slug='ritual-shield-scroll';
 equipItem(s,guardian.id,slug);
 assert.equal(upgrade(s,guardian.id),true);
 const raw=JSON.parse(JSON.stringify(s));
 delete raw.itemLoadout;delete raw.itemInventory;delete raw.itemSeq;
 raw.equipment['magic-twin-chalice']=String(healer.id);
 raw.equipment['kept-promise-ring']=spare.id;
 raw.equipment['yellow-funeral-flowers']=9000;
 raw.equipment.unknown=guardian.id;
 const loaded=normalizeSave(raw);
 assert.deepEqual(loaded.equipment,{[slug]:guardian.id,'kept-promise-ring':spare.id});
 assert.equal(itemHolder(loaded,slug).lv,2);
 delete raw.equipment;
 assert.deepEqual(normalizeSave(raw).equipment,{});
});
test('fusing a spare returns its item and battle gets only allied equipment snapshots',()=>{
 const {s,guardian,healer,spare}=fixture(),slug='ritual-shield-scroll';
 equipItem(s,spare.id,slug);
 assert.equal(mergeDuplicates(s,guardian.id,[9000],1),false);
 assert.equal(itemHolder(s,slug).id,spare.id);
 assert.equal(mergeDuplicates(s,guardian.id,[spare.id],1),1);
 assert.equal(itemHolder(s,slug),null);
 assert.equal(equipItem(s,guardian.id,slug),true);
 const battle=createBattle(s,null,()=>0.25);
 assert.equal(battle.a.find(f=>f.id===guardian.id).item,slug);
 assert.equal(battle.a.find(f=>f.id===healer.id).item,undefined);
 assert.equal(battle.e.some(f=>f.item),false);
 unequipItem(s,guardian.id,slug);
 assert.equal(battle.a.find(f=>f.id===guardian.id).item,slug);
});

test('replacing or transferring an item never gives a Fate two slots or destroys a relic',()=>{
 const {s,guardian,healer}=fixture(),scroll='ritual-shield-scroll',cloak='tattered-black-cloak';
 s.relics.push(cloak);
 assert.equal(equipItem(s,guardian.id,scroll),true);
 assert.equal(equipItem(s,healer.id,cloak),true);
 assert.equal(equipItem(s,guardian.id,cloak,healer.id),true);
 assert.deepEqual(s.equipment,{[cloak]:guardian.id});
 assert.deepEqual(s.relics,[scroll,cloak]);
 const loaded=normalizeSave({...s,equipment:{...s.equipment,[scroll]:guardian.id}});
 assert.equal(Object.keys(loaded.equipment).length,1);
 assert.deepEqual(loaded.relics,s.relics);
 const battle=createBattle(s,null,()=>.25);
 assert.equal(battle.a.find(f=>f.id===guardian.id).item,cloak);
});
