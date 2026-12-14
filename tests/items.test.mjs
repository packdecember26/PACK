import test from 'node:test';
import assert from 'node:assert/strict';
import {ITEMS,itemByClass} from '../items.mjs';
import {catalogFates,claimStarter,createBattle,equipItem,equippedItem,itemHolder,mergeDuplicates,newSave,normalizeSave,unequipItem,upgrade} from '../engine.mjs';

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
test('catalog defines one item per class',()=>{
 assert.equal(ITEMS.length,9);
 assert.equal(itemByClass.size,9);
 assert.equal(new Set(ITEMS.map(item=>item.id)).size,9);
 for(const item of ITEMS)assert.equal(catalogFates().some(f=>f.klass===item.klass),true);
 assert.deepEqual(newSave().equipment,{});
 assert.deepEqual(newSave().relics,[]);
});
test('class-limited equipment explicitly moves and unequips',()=>{
 const {s,guardian,healer,spare}=fixture(),slug='ritual-shield-scroll';
 assert.equal(equipItem(s,healer.id,slug),false);
 assert.equal(equipItem(s,9000,slug),false);
 assert.equal(equipItem(s,guardian.id,'constructor'),false);
 assert.equal(equipItem(s,guardian.id,slug),true);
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
 raw.equipment['magic-twin-chalice']=String(healer.id);
 raw.equipment['kept-promise-ring']=spare.id;
 raw.equipment['yellow-funeral-flowers']=9000;
 raw.equipment.unknown=guardian.id;
 const loaded=normalizeSave(raw);
 assert.deepEqual(loaded.equipment,{[slug]:guardian.id});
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
 const battle=createBattle(s,0,()=>0.25);
 assert.equal(battle.a.find(f=>f.id===guardian.id).item,slug);
 assert.equal(battle.a.find(f=>f.id===healer.id).item,undefined);
 assert.equal(battle.e.some(f=>f.item),false);
 unequipItem(s,guardian.id,slug);
 assert.equal(battle.a.find(f=>f.id===guardian.id).item,slug);
});
