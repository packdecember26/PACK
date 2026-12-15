import test from 'node:test';
import assert from 'node:assert/strict';
import {R,STANDARD_PACK_WEIGHTS,STANDARD_PACK_TICKETS,roll,newSave,openPack,normalizeSave,fateSaleValue,sellFate,toggleSquadFate} from '../engine.mjs';
import {byFateSlug,rarityPools,RARITY_BORDER} from '../roster.mjs';
test('all Standard rarities have one pool and border, with exact one-in-100M ticket precision',()=>{
 assert.equal(R.length,8);assert.equal(rarityPools.length,R.length);assert.equal(RARITY_BORDER.length,R.length);
 assert.ok(rarityPools.every(p=>p.length>0));assert.deepEqual(rarityPools.slice(5).map(p=>p.length),[9,9,9]);assert.equal(STANDARD_PACK_WEIGHTS.reduce((a,b)=>a+b,0),STANDARD_PACK_TICKETS);
 assert.deepEqual(STANDARD_PACK_WEIGHTS.slice(5),[10000,100,1]);assert.equal(STANDARD_PACK_WEIGHTS[4],500000);
 let total=0;
 for(const [tier,count] of STANDARD_PACK_WEIGHTS.entries()){
  assert.equal(roll(()=>(total+.25)/STANDARD_PACK_TICKETS),tier);
  total+=count;
  assert.equal(roll(()=>(total-.25)/STANDARD_PACK_TICKETS),tier);
 }
});
test('the new God Fates come from Standard, round-trip in saves, and have collectible portraits',()=>{
 for(const [rank,slug,name,klass] of [[5,'vesper','Vesper','Cleric'],[6,'parallax','Parallax','Priestess'],[7,'everwake','Everwake','Guardian']]){
  const s=newSave(),x=STANDARD_PACK_WEIGHTS.slice(0,rank).reduce((a,b)=>a+b,0), draws=[(x+.25)/STANDARD_PACK_TICKETS,0];
  const f=openPack(s,0,()=>draws.shift())[0];
  assert.deepEqual([f.name,f.r,f.klass],[name,rank,klass]);assert.equal(byFateSlug.get(slug).name,name);
  const restored=normalizeSave(JSON.parse(JSON.stringify(s)));
  assert.equal(restored.owned[0].r,rank);assert.ok(fateSaleValue(restored.owned[0])>4000);
  assert.ok(sellFate(s,f.id,fateSaleValue(f),{removeFromTeam:true})>0);
  assert.ok(!s.owned.length&&!s.team.length);
 }
});
