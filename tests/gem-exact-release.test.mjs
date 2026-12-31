import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newSave,openPack,normalizeSave} from '../engine.mjs';
import {openCharterPack,fleetItem} from '../fleet.mjs';
import {charterCardStats} from '../charter-card-stats.mjs';
import {bulkPackQuote,prepareBulkPacks,BULK_PACK_PRESETS} from '../bulk-packs.mjs';
import {buyGemPack} from '../merchant.mjs';
import {PACK_RELEASE,releaseIsNewer,createReleaseMonitor} from '../release.mjs';
test('all ten Gem presets deduct the exact displayed price including multiple level ups and mixed wallet balances',()=>{
 for(const tier of [0,1])for(const count of BULK_PACK_PRESETS){
  const s=newSave();s.xp=99;
  const cost=bulkPackQuote(s,tier,count,'gems').cost;
  s.gems=Math.floor(cost/2)+1;const wallet=cost-s.gems+17;
  const q=prepareBulkPacks(s,tier,count,'gems',{wallet,rng:()=>.4});
  assert.equal(q.cards.length,count*(tier?2:1));assert.equal(q.cost,cost);
  assert.equal(s.gems+wallet-(q.draft.gems+wallet-q.paidSpent),cost);
  assert.equal(normalizeSave(q.draft).gems,q.draft.gems);
  assert.ok(q.draft.level>s.level);assert.equal(s.xp,99);
 }
});
test('single Gem packs crossing a level never refund Gems; Units packs still give 3 per level',()=>{
 for(const tier of [0,1]){
  const s=newSave();s.gems=20;s.xp=99;
  const q=buyGemPack(s,tier,{rng:()=>.4});assert.equal(s.gems,20-(tier?4:2));assert.equal(s.level,2);
  assert.equal(q.paidSpent,0);
  const units=newSave();units.xp=99;
  if(tier)openCharterPack(units,()=>.4);else openPack(units,0,()=>.4);
  assert.equal(units.level,2);assert.equal(units.gems,3);
 }
});
test('release monitor detects higher minimum, coalesces requests, ignores stale or unreachable releases',async()=>{
 let n=0,notified=0;
 const monitor=createReleaseMonitor({base:'https://example.com/PACK/',fetcher:async(url,options)=>{
  n++;assert.equal(options.cache,'no-store');assert.equal(url.pathname,'/PACK/release.json');
  return {ok:true,json:async()=>({minimum:n===1?PACK_RELEASE:'0.1.'+(Number(PACK_RELEASE.split('.').at(-1))+1)})};
 },onRequired:()=>notified++});
 assert.equal(await monitor.check(),false);
 const one=monitor.check(),two=monitor.check();assert.equal(one,two);
 assert.equal(await one,true);assert.equal(await monitor.check(),true);assert.equal(n,2);assert.equal(notified,1);
 assert.equal(releaseIsNewer('0.1.99'),false);assert.equal(releaseIsNewer('invalid'),false);
 const offline=createReleaseMonitor({base:'https://example.com/',fetcher:async()=>{throw Error('offline');}});assert.equal(await offline.check(),false);
});
test('percentage chance rows use percent, not pp',()=>{
 const stats=charterCardStats(fleetItem('patchbay',1,1));
 assert.equal(stats.rows.find(r=>r.label==='Extra scan chance').value,'+7%');
});
test('signed-in zero-paid pack transactions await cloud CAS and invalidate stale wallet reads',()=>{
 const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8'),account=readFileSync(new URL('../account-ui.mjs',import.meta.url),'utf8');
 assert.match(app,/purchase\.currency==='gems'&&account\.signedIn\(\)/);
 assert.match(app,/\+\+walletReadVersion;wallet=reply.balance/);
 assert.match(account,/cost>0\?api\.writeProgressWithGems\(revision,state,request,cost\):api\.writeProgress\(revision,state\)/);
});
