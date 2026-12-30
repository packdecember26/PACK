import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,openPacks,collectionStacks,mergePlan,mergeDuplicates,upgrade,MAX_FATE_LEVEL} from '../engine.mjs';
const fixture=()=>normalizeSave({...newSave(),owned:[
 {name:'Ivory',id:1,r:0,lv:5},{name:'Ivory',id:2,r:0,lv:1},
 {name:'Ivory',id:3,r:0,lv:2},{name:'Ivory',id:4,r:2,lv:1},
 {name:'Ivory',id:5,r:0,lv:1},{name:'Chapel',id:6,r:0,lv:1}
],team:[1,5,6],seq:6});
test('same Fate and grade stack, while other grades stay separate',()=>{
 const s=fixture();
 assert.deepEqual(collectionStacks(s).map(x=>x.map(f=>f.id)),[[4],[1,3,2,5],[6]]);
});
test('merge preserves every donor level and protects deployed and other grades',()=>{
 const s=fixture(),balance=s.units,plan=mergePlan(s,1);assert.deepEqual(plan.copies.map(f=>f.id),[2,3]);assert.equal(plan.deployed,1);
 assert.equal(plan.next,8);assert.equal(mergeDuplicates(s,1,[2]),false);
 assert.equal(mergeDuplicates(s,1,[2,3]),2);assert.deepEqual(s.team,[1,5,6]);
 assert.equal(s.owned.find(f=>f.id===1).lv,8);assert.equal(s.units,balance);
 assert.deepEqual(s.owned.map(f=>f.id),[1,4,5,6]);
 assert.equal(normalizeSave(JSON.parse(JSON.stringify(s))).owned[0].lv,8);
 assert.equal(upgrade(s,1),true);assert.equal(s.owned[0].lv,9);assert.equal(s.units,balance-640);
});
test('a cap never consumes more copies than can give a level',()=>{
 const s=fixture();s.owned[0].lv=MAX_FATE_LEVEL-1;
 const p=mergePlan(s,1);assert.equal(p.next,MAX_FATE_LEVEL);assert.deepEqual(p.copies.map(f=>f.id),[2]);
 assert.equal(mergeDuplicates(s,1,[2]),1);assert.ok(s.owned.some(f=>f.id===3));
 assert.equal(upgrade(s,1),false);
});
test('Fuse 1 consumes exactly one lowest-level reserve, then Fuse All uses the rest',()=>{
 const s=newSave();openPacks(s,3,true,()=>0);
 const survivor=s.owned[0],other=s.owned[1];
 s.owned.push({...survivor,id:20,lv:2},{...survivor,id:21,lv:1},{...survivor,id:22,lv:1},{...survivor,id:23,r:1});
 s.team=[survivor.id,other.id,22];
 const ids=mergePlan(s,survivor.id,1).copies.map(x=>x.id);
 assert.deepEqual(ids,[21]);assert.equal(mergeDuplicates(s,survivor.id,[20],1),false);
 assert.equal(mergeDuplicates(s,survivor.id,ids,1),1);
 assert.equal(s.owned.find(x=>x.id===survivor.id).lv,2);
 assert.equal(s.owned.some(x=>x.id===20),true);
 assert.equal(mergeDuplicates(s,survivor.id,mergePlan(s,survivor.id).copies.map(x=>x.id)),1);
 assert.equal(s.owned.find(x=>x.id===survivor.id).lv,4);
 assert.ok(s.owned.some(x=>x.id===22));assert.ok(s.owned.some(x=>x.id===23));
 assert.deepEqual(s.team,[survivor.id,other.id,22]);
});

test('paid Upgrade and Fuse All both hard cap at level 99',()=>{
 const s=newSave();openPacks(s,3,true,()=>0);s.units=50000;
 const first=s.owned[0],second=s.owned[1];first.lv=98;second.lv=98;
 assert.equal(upgrade(s,first.id),true);
 assert.equal(s.owned.find(c=>c.id===first.id).lv,99);
 const balance=s.units;assert.equal(upgrade(s,first.id),false);assert.equal(s.units,balance);
 for(let i=0;i<4;i++)s.owned.push({...second,id:++s.seq,lv:1});
 const plan=mergePlan(s,second.id);
 assert.equal(plan.next,99);assert.equal(plan.copies.length,1);
 assert.equal(mergeDuplicates(s,second.id,plan.copies.map(c=>c.id)),1);
 assert.equal(s.owned.filter(x=>x.name===second.name).length,4);
 assert.equal(mergePlan(s,second.id).copies.length,0);
 assert.equal(MAX_FATE_LEVEL,99);
});
