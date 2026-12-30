import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,mergePlan,mergeDuplicates,itemFusePlan,fuseItem,collectionFusionPlan,fuseCollection} from '../engine.mjs';
import {newFleet,charterFusePlan,fuseCharterCard,fleetCard} from '../fleet.mjs';

const levelsOf=cards=>cards.map(c=>[c.id,c.lv]).sort((a,b)=>a[0]-b[0]);
function godSave(entries){
 return normalizeSave({...newSave(),owned:entries.map(([id,lv,r=0])=>({id,name:'Ivory',r,lv})),team:[],seq:100});
}
function itemSave(entries){
 const s=newSave();s.itemInventory=entries.map(([id,lv])=>({id,lv,slug:'ritual-shield-scroll'}));s.relics=['ritual-shield-scroll'];s.itemSeq=100;
 return s;
}
function charterFleet(entries){
 const f=newFleet();f.items=entries.map(([id,lv])=>({id,lv,key:'phase-drive'}));f.seq=100;return f;
}

test('God, God item and Charter all combine actual levels, never consume 99 or overflow',()=>{
 const entries=[[1,30],[2,20],[3,99],[4,80]],god=godSave(entries),item=itemSave(entries),fleet=charterFleet(entries);
 const g=mergePlan(god,1),i=itemFusePlan(item,1),c=charterFusePlan(fleet,1);
 assert.deepEqual(g.copies.map(x=>x.id),[2]);assert.equal(g.next,50);
 assert.deepEqual(i.spares.map(x=>x.id),[2]);assert.equal(i.next,50);
 assert.deepEqual(c.spares.map(x=>x.id),[2]);assert.equal(c.level,50);
 assert.equal(mergeDuplicates(god,1,[2]),1);assert.equal(fuseItem(item,1,Infinity),1);assert.ok(fuseCharterCard(fleet,1,Infinity,[2]));
 for(const cards of [god.owned,item.itemInventory,fleet.items])assert.deepEqual(levelsOf(cards),[[1,50],[3,99],[4,80]]);
 assert.equal(mergePlan(god,3).copies.length,0);assert.equal(itemFusePlan(item,3).spares.length,0);assert.equal(charterFusePlan(fleet,3).spares.length,0);
 assert.equal(mergePlan(god,1).copies.length,0);assert.equal(itemFusePlan(item,1).spares.length,0);assert.equal(charterFusePlan(fleet,1).spares.length,0);
});
test('a level-1 card may never consume a level-99 copy; eligible exact-cap copies combine',()=>{
 const g=godSave([[1,1],[2,99]]),i=itemSave([[1,1],[2,99]]),c=charterFleet([[1,1],[2,99]]);
 assert.equal(mergePlan(g,1).copies.length,0);assert.equal(itemFusePlan(i,1).spares.length,0);assert.equal(charterFusePlan(c,1).spares.length,0);
 assert.equal(mergeDuplicates(g,1,[2]),false);assert.equal(fuseItem(i,1,Infinity),0);assert.equal(fuseCharterCard(c,1,Infinity,[2]),false);
 const x=godSave([[1,49],[2,50],[3,99]]);
 const plan=mergePlan(x,1,1);assert.equal(plan.next,99);assert.equal(mergeDuplicates(x,1,[2],1),1);
 assert.deepEqual(levelsOf(x.owned),[[1,99],[3,99]]);
 assert.deepEqual(levelsOf(normalizeSave(x).owned),[[1,99],[3,99]]);
});
test('collection-wide fusion consumes only eligible level-1 remainders, preserving all trained and capped identities',()=>{
 const entries=[[1,30],[2,20],[3,99],[4,1],[5,1],[6,1],[7,1]];
 for(const [s,category,field] of [[godSave(entries),'fates','owned'],[itemSave(entries),'items','itemInventory']]){
  if(category==='fates'){s.team=[5];s.favoriteFates=[6];}
  else s.favoriteItems=[5,6];
  const p=collectionFusionPlan(s,category);
  assert.deepEqual(p.flatMap(x=>x.spares.map(c=>c.id)),[4,7]);
  assert.equal(fuseCollection(s,category,p),2);
  for(const id of [1,2,3,5,6])assert.ok(s[field].some(c=>c.id===id),category+' retained '+id);
  assert.equal(s[field].reduce((n,c)=>n+c.lv,0),153);
  assert.deepEqual(collectionFusionPlan(s,category),[]);
 }
});
test('manual plan ignores favorite/deployed/fitted copies, selects low-level eligible donors first and rejects stale identities',()=>{
 const g=godSave([[1,30],[2,20],[3,1],[4,2],[5,10]]);g.team=[3];g.favoriteFates=[4];
 const p=mergePlan(g,1,1);assert.deepEqual(p.copies.map(c=>c.id),[5]);assert.equal(p.next,40);
 assert.equal(mergeDuplicates(g,1,[2],1),false);assert.equal(mergeDuplicates(g,1,[5],1),1);
 const fleet=charterFleet([[1,30],[2,20],[3,1],[4,99]]);fleet.favoriteItems=[3];
 assert.equal(charterFusePlan(fleet,1,1).level,50);assert.equal(fuseCharterCard(fleet,1,1,[3]),false);
 assert.ok(fuseCharterCard(fleet,1,1,[2]));assert.equal(fleetCard(fleet,1).lv,50);
});
