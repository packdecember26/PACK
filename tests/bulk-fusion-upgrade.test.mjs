import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,claimStarter,normalizeSave,collectionFusionPlan,fuseCollection,fateUpgradeQuote,applyFateUpgrade,itemSlots,equipItemCopy} from '../engine.mjs';
const scroll='ritual-shield-scroll', cloak='tattered-black-cloak';
function fixture(){
 const s=newSave();claimStarter(s);const [a,b]=s.owned;
 const add=(f,lv=1)=>s.owned.push({...f,id:++s.seq,lv});
 a.lv=98;add(a);add(a);add(a);
 add(b);
 s.relics=[scroll,cloak];s.itemInventory=[[scroll,98],[scroll,1],[scroll,1],[scroll,1],[cloak,99],[cloak,1],[cloak,1]].map(([slug,lv],i)=>({id:i+1,slug,lv}));
 s.itemSeq=s.itemInventory.length;assert.ok(equipItemCopy(s,a.id,0,1));
 return {s,a,b};
}
test('bulk Gods fusion upgrades all eligible stacks, preserves squad and respects the cap',()=>{
 const {s,a,b}=fixture(),team=[...s.team],plan=collectionFusionPlan(s,'fates');
 assert.equal(plan.length,3);assert.equal(plan.reduce((sum,p)=>sum+p.spares.length,0),3);
 assert.equal(fuseCollection(s,'fates',plan),3);
 const loaded=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(loaded.team,team);assert.equal(loaded.owned.find(x=>x.id===a.id).lv,99);
 assert.equal(loaded.owned.find(x=>x.id===b.id).lv,2);
 assert.equal(itemSlots(loaded,a.id)[0].id,1);
 assert.deepEqual(collectionFusionPlan(loaded,'fates'),[]);assert.equal(fuseCollection(loaded,'fates',plan),0);
});
test('bulk Items fusion keeps equipped, capped and in-cargo copies and rejects a stale quote',()=>{
 const {s,a}=fixture();
 s.fleet.ships=[{battleCargo:[7]}];
 const stale=collectionFusionPlan(s,'items');assert.equal(stale.length,2);
 assert.ok(equipItemCopy(s,s.owned[1].id,0,2));
 assert.equal(fuseCollection(s,'items',stale),0);
 const plan=collectionFusionPlan(s,'items');
 assert.deepEqual(plan.map(p=>[p.id,p.to,p.spares.map(c=>c.id)]),[[1,99,[3]],[2,2,[4]]]);
 assert.equal(fuseCollection(s,'items',plan),2);
 assert.equal(itemSlots(s,a.id)[0].lv,99);
 assert.ok(s.itemInventory.some(c=>c.id===5&&c.lv===99));assert.ok(s.itemInventory.some(c=>c.id===7));
 assert.deepEqual(collectionFusionPlan(s,'items'),[]);
});
test('Max Upgrade charges the sum of affordable levels without crossing 99 or changing equipment',()=>{
 const {s,a,b}=fixture();s.units=1000;
 const god=fateUpgradeQuote(s,b.id,{max:true});
 assert.deepEqual(god,{id:b.id,item:false,max:true,from:1,to:5,cost:800});
 assert.equal(applyFateUpgrade(s,god),true);assert.equal(s.units,200);
 const item=fateUpgradeQuote(s,2,{item:true,max:true});assert.equal(item.to,2);assert.equal(item.cost,80);
 assert.ok(applyFateUpgrade(s,item));assert.equal(s.units,120);
 const stale=fateUpgradeQuote(s,3,{item:true,max:true});s.units=1000;assert.equal(applyFateUpgrade(s,stale),false);
 s.units=9000;const capped=fateUpgradeQuote(s,a.id,{max:true});assert.equal(capped.to,99);assert.ok(applyFateUpgrade(s,capped));
 assert.equal(itemSlots(s,a.id)[0].id,1);
});
