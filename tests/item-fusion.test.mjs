import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,claimStarter,normalizeSave,itemCopies,equipItemCopy,itemSlots,itemFusePlan,fuseItem,createBattle} from '../engine.mjs';
import {CHALICE,itemDescription,scaledItem} from '../items.mjs';
import {attackReach,triggerDeathItems} from '../item-effects.mjs';

const fixture=()=>{
 const s=newSave();claimStarter(s);
 const one=s.owned[0],two={...one,id:++s.seq,name:'Ivory',klass:'Healer'};
 s.owned.push(two);s.relics=[CHALICE];
 s.itemInventory=[1,2,3,4].map(id=>({id,slug:CHALICE,lv:id===1?97:1}));
 s.itemSeq=4;return {s,one,two};
};
test('Chalice can only equip to a Healer; legacy invalid gear returns to inventory',()=>{
 const {s,one,two}=fixture();
 assert.equal(equipItemCopy(s,one.id,0,1),false);
 assert.equal(equipItemCopy(s,two.id,0,2),true);
 s.itemLoadout[one.id]=[1];
 const loaded=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(itemSlots(loaded,one.id)[0],null);
 assert.equal(itemSlots(loaded,two.id)[0].id,2);
 assert.equal(itemCopies(loaded).length,4);
});
test('Fuse 1 and Fuse All count +1 per spare, preserve equipped copies, and stop at 99',()=>{
 const {s,two}=fixture();
 assert.equal(equipItemCopy(s,two.id,0,2),true);
 assert.deepEqual(itemFusePlan(s,1).spares.map(c=>c.id),[3,4]);
 assert.equal(fuseItem(s,1,1),1);
 assert.equal(fuseItem(s,1,Infinity),1);
 assert.equal(fuseItem(s,1,Infinity),0);
 const loaded=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(itemCopies(loaded).map(({id,lv})=>[id,lv]),[[1,99],[2,1]]);
 assert.equal(itemSlots(loaded,two.id)[0].id,2);
});
test('Chalice gives each Healer body half HP at level 1 and 75% at 99, and copies no items',()=>{
 for(const [lv,fraction] of [[1,.50],[50,.625],[99,.75]]){
  const {s,two}=fixture();const c=s.itemInventory[0];c.lv=lv;
  s.team=[two.id];s.formation=[null,two.id,null];
  assert.equal(equipItemCopy(s,two.id,0,1),true);
  const {a}=createBattle(s,0,()=>.25);
  const healer=a.find(f=>f.id===two.id),twin=a.find(f=>f.twinOf===two.id);
  assert.equal(healer.cur,Math.ceil(healer.hp*fraction));
  assert.equal(twin.cur,Math.floor(twin.hp*fraction));
  assert.deepEqual(twin.itemCopies,[]);
 }
 assert.match(itemDescription({slug:CHALICE,lv:99}),/75%/);
});
test('every item effect has a positive level curve',()=>{
 const base=scaledItem(1),max=scaledItem(99);
 for(const name of Object.keys(base))assert.ok(max[name]>base[name],name);
 assert.equal(attackReach({items:['templar-crossbow'],itemCopies:[{slug:'templar-crossbow',lv:99}]},23),58);
 const owner={id:4,side:0,cur:40,items:['ritual-shield-scroll'],itemCopies:[{slug:'ritual-shield-scroll',lv:99}],ritualShields:0};
 const foe={id:-1,side:1,cur:0};
 triggerDeathItems({a:[owner],e:[foe],actions:[],zones:[]},foe,owner);
 assert.equal(owner.ritualShields,5);
});
