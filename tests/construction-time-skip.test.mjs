import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave} from '../engine.mjs';
import {beginCarrierInstallation} from '../fleet.mjs';
import {applyTimeSkip,quoteTimeSkip,timeSkipCost} from '../time-skip.mjs';
const now=1_000_000;
test('only new Carrier and Colony construction is 70% cheaper; remaining minutes still round up',()=>{
 for(const kind of ['install','colony','structure','expansion','repair','party','passive']){
  const rate=['install','colony'].includes(kind)?3:10;
  for(const [remaining,minutes] of [[1,1],[60_000,1],[60_001,2],[600_000,10]])assert.equal(timeSkipCost(now+remaining,now,kind),minutes*rate);
  assert.equal(timeSkipCost(now,now,kind),0);
 }
});
test('both construction purchases debit their exact discounted quotes',()=>{
 const s=newSave();s.gems=16;s.fleet.items.push({key:'observatory',id:41,lv:1});
 const slot=s.fleet.carrier.docks.findIndex((v,i)=>!v&&!s.fleet.carrier.structures[i]);
 assert(beginCarrierInstallation(s.fleet,slot,41,now));
 const q=quoteTimeSkip(s,'install',slot,null,now);
 assert.equal(q.cost,3);assert.equal(applyTimeSkip(s,q,{now}).earnedSpent,3);assert.equal(s.gems,13);
 assert.equal(s.fleet.carrier.structures[slot],41);
 s.colonies=[{id:'world',colonized:true,plots:[{key:'refinery',since:now,readyAt:now+600000}]}];
 const c=quoteTimeSkip(s,'colony','world',0,now);
 assert.equal(c.cost,30);assert.equal(applyTimeSkip(s,c,{now,paid:16}),null);
 assert.equal(s.gems,13); const done=applyTimeSkip(s,c,{now,paid:17});
 assert.deepEqual([done.earnedSpent,done.paidSpent],[13,17]);assert.equal(s.gems,0);assert.equal(s.colonies[0].plots[0].readyAt,undefined);
});
