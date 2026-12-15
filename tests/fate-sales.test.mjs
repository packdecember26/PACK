import test from 'node:test';
import assert from 'node:assert/strict';
import {R,PACK_COST,FATE_SALE_BASE,fateSaleValue,sellFate,openPack,claimStarter,newSave,normalizeSave,equipItemCopy,itemCopies,itemCopyHolder} from '../engine.mjs';

test('level-1 sales have steep rarity scaling without making buy-and-sell profitable on average',()=>{
 assert.deepEqual(FATE_SALE_BASE,[500,750,1000,2000,4000,12000,60000,300000]);
 for(let r=0;r<R.length;r++){
  assert.equal(fateSaleValue({r,lv:1}),FATE_SALE_BASE[r]);
  assert.equal(fateSaleValue({r,lv:11}),2*FATE_SALE_BASE[r]);
 }
 const resale=R.reduce((v,t,r)=>v+t[1]*fateSaleValue({r,lv:1})/100,0);
 assert.ok(Math.abs(resale-658.712495)<1e-6);
 assert.ok(resale<PACK_COST);
 assert.equal(fateSaleValue({r:0,lv:0}),0);
});

test('sale removes the exact pulled copy once, credits Units, and survives reload',()=>{
 const s=newSave();claimStarter(s);s.units=2000;
 const pull=openPack(s,0,()=>.10)[0],same=openPack(s,0,()=>.10)[0];
 assert.equal(sellFate(s,pull.id,501),0);
 assert.equal(sellFate(s,pull.id,500),500);
 assert.equal(s.units,500);assert.equal(sellFate(s,pull.id,500),0);
 assert.equal(s.owned.some(f=>f.id===same.id),true);
 assert.equal(s.owned.some(f=>f.id===pull.id),false);
 const loaded=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(loaded.units,500);assert.equal(sellFate(loaded,pull.id,500),0);
 assert.equal(loaded.opened,s.opened);
});

test('removing a deployed Fate requires an explicit choice and keeps the item copy',()=>{
 const s=newSave();claimStarter(s);s.units=2000;
 const f=s.owned[0],slug='ritual-shield-scroll';s.relics=[slug];
 const copy=itemCopies(s,slug)[0];
 assert.equal(equipItemCopy(s,f.id,0,copy.id),true);
 assert.equal(sellFate(s,f.id,500),0);
 assert.equal(sellFate(s,f.id,500,{removeFromTeam:true}),500);
 assert.equal(s.team.includes(f.id),false);
 assert.equal(itemCopies(s,slug).length,1);
 assert.equal(itemCopyHolder(s,copy.id),null);
});
