import test from 'node:test';
import assert from 'node:assert/strict';
import {R,PACK_COST,FATE_SALE_BASE,fateSaleValue,sellFate,openPack,claimStarter,newSave,normalizeSave,discoverVoyageItem,equipItemCopy,itemCopies,itemCopyHolder} from '../engine.mjs';

test('level-1 sales have steep rarity scaling without making buy-and-sell profitable on average',()=>{
 assert.deepEqual(FATE_SALE_BASE,[50,100,225,550,1250]);
 for(let r=0;r<R.length;r++){
  assert.equal(fateSaleValue({r,lv:1}),FATE_SALE_BASE[r]);
  assert.equal(fateSaleValue({r,lv:11}),2*FATE_SALE_BASE[r]);
 }
 assert.equal(R.reduce((v,t,r)=>v+t[1]*fateSaleValue({r,lv:1})/100,0),95.75);
 assert.ok(95.75<PACK_COST);
 assert.equal(fateSaleValue({r:0,lv:0}),0);
});

test('sale removes the exact pulled copy once, credits Units, and survives reload',()=>{
 const s=newSave();claimStarter(s);
 const pull=openPack(s,0,()=>.10)[0],same=openPack(s,0,()=>.10)[0];
 assert.equal(sellFate(s,pull.id,51),0);
 assert.equal(sellFate(s,pull.id,50),50);
 assert.equal(s.units,850);assert.equal(sellFate(s,pull.id,50),0);
 assert.equal(s.owned.some(f=>f.id===same.id),true);
 assert.equal(s.owned.some(f=>f.id===pull.id),false);
 const loaded=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(loaded.units,850);assert.equal(sellFate(loaded,pull.id,50),0);
 assert.equal(loaded.opened,s.opened);
});

test('removing a deployed Fate requires an explicit choice and keeps the item copy',()=>{
 const s=newSave();claimStarter(s);
 const f=s.owned[0],found=discoverVoyageItem(s,'origin'),copy=itemCopies(s,found.id)[0];
 assert.equal(equipItemCopy(s,f.id,0,copy.id),true);
 assert.equal(sellFate(s,f.id,50),0);
 assert.equal(sellFate(s,f.id,50,{removeFromTeam:true}),50);
 assert.equal(s.team.includes(f.id),false);
 assert.equal(itemCopies(s,found.id).length,1);
 assert.equal(itemCopyHolder(s,copy.id),null);
});
