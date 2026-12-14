import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,team,PACK_TIERS,packOdds,openPack,claimStarter,roll} from '../engine.mjs';

test('each tier buys exactly one Fate and can never roll below its floor',()=>{
 for (const {min,cost} of PACK_TIERS) {
  if(min)assert.ok(cost>=3*PACK_TIERS[min-1].cost);
  const odds=packOdds(min);
  assert.equal(odds.slice(0,min).reduce((a,b)=>a+b,0),0);
  assert.ok(Math.abs(odds.reduce((a,b)=>a+b,0)-100)<1e-10);
  for(let i=0;i<1000;i++)assert.ok(roll(()=>i/1000,min)>=min);
  const s=newSave(); s.units=cost; claimStarter(s);
  const cards=openPack(s,min,()=>0);
  assert.equal(cards.length,1); assert.equal(cards[0].r,min);
  assert.equal(s.units,0); assert.equal(s.owned.length,4); assert.equal(s.opened,4);
  const restored=normalizeSave(JSON.parse(JSON.stringify(s)));
  assert.equal(restored.owned.at(-1).r,min);
  assert.deepEqual(team(restored).map(x=>x.name),['Chapel','Greyblade','Ivory']);
 }
 assert.deepEqual(packOdds(4),[0,0,0,0,100]);
});
test('unaffordable or malformed tiers never modify the save; squad cannot be claimed twice',()=>{
 const s=newSave(); s.units=PACK_TIERS[2].cost-1;
 assert.equal(claimStarter(s).length,3); assert.equal(claimStarter(s),null);
 const baseline=structuredClone(s);
 for(const tier of [2,3,4,-1,5,1.5,NaN,'1','__proto__'])assert.equal(openPack(s,tier),null);
 assert.deepEqual(s,baseline);
});
