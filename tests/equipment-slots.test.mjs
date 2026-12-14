import test from 'node:test';
import assert from 'node:assert/strict';
import {ITEMS} from '../items.mjs';
import {createBattle,itemSlotCount,equippedItems,equipItem,itemHolder,unequipItem,claimStarter,newSave,normalizeSave,mergeDuplicates,upgrade} from '../engine.mjs';
import {triggerDeathItems,attackReach,hasItem} from '../item-effects.mjs';

const all=ITEMS.map(i=>i.id).filter(id=>id!=='templar-crossbow');
function fixture(level){
 const saved=newSave();claimStarter(saved);Object.assign(saved.owned[0],{name:'Ivory',klass:'Healer',lv:level});
 saved.units=100000;saved.relics=[...all];return normalizeSave(saved);
}
test('all four thresholds unlock at exactly 1, 20, 50, and 99',()=>{
 for(const [lv,count] of [[1,1],[19,1],[20,2],[49,2],[50,3],[98,3],[99,4]]){
  const s=fixture(lv), f=s.owned[0];assert.equal(itemSlotCount(f),count);
  for(const slug of all.slice(0,count))assert.equal(equipItem(s,f.id,slug),true);
  if(count>1)assert.equal(equipItem(s,f.id,all[count]),false);
  const loaded=normalizeSave(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(equippedItems(loaded,f).map(i=>i.id),all.slice(0,count));
  assert.deepEqual(createBattle(loaded,null,()=>.25).a.find(a=>a.id===f.id).items,all.slice(0,count));
 }
});
test('an upgrade or fuse unlocks the new slot immediately, without disturbing existing gear',()=>{
 const s=fixture(19),f=s.owned[0];assert.equal(equipItem(s,f.id,all[0]),true);
 assert.equal(upgrade(s,f.id),true);assert.equal(equipItem(s,f.id,all[1]),true);
 s.owned[0].lv=49;
 const spare={...s.owned[0],lv:20,id:++s.seq};s.owned.push(spare);
 assert.equal(equipItem(s,spare.id,all[2]),true);assert.equal(equipItem(s,spare.id,all[3]),true);
 assert.equal(mergeDuplicates(s,f.id,[spare.id],1),1);
 assert.equal(itemHolder(s,all[2]),null);assert.equal(itemHolder(s,all[3]),null);
 assert.equal(equipItem(s,f.id,all[2]),true);assert.equal(equipItem(s,f.id,all[3]),false);
 assert.equal(unequipItem(s,f.id,all[1]),true);
 assert.equal(equipItem(s,f.id,all[3]),true);
 assert.deepEqual(equippedItems(s,f).map(i=>i.id),[all[0],all[3],all[2]]);
});
test('all equipped item effects coexist in combat, with no gear copied by the Chalice',()=>{
 const s=fixture(99),f=s.owned[0],loadout=['magic-twin-chalice','yellow-funeral-flowers','white-war-banner','bloodied-iron-mask'];
 for(const slug of loadout)assert.equal(equipItem(s,f.id,slug),true);
 const b=createBattle(s,null,()=>.25),wearer=b.a.find(a=>a.id===f.id),twin=b.a.find(a=>a.twinOf===f.id);
 assert.deepEqual(wearer.items,loadout);
 assert.equal(attackReach(wearer,23),23);
 assert.deepEqual(twin.items,[]);
 assert.equal(hasItem(twin,'magic-twin-chalice'),false);
 const enemy=b.e[0];enemy.cur=0;triggerDeathItems(b,enemy,wearer);
 assert.equal(wearer.bannerActs,3);assert.equal(wearer.maskActs,5);
 assert.equal(twin.bannerActs,3);assert.equal(twin.maskActs,0);
});
