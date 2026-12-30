import test from 'node:test';
import assert from 'node:assert/strict';
import {createDeveloperRewardMonitor} from '../developer-reward.mjs';
import {readFileSync} from 'node:fs';
test('one receipt is displayed exactly once; overlapping polls coalesce',async()=>{
 let claims=0,seen=[],credit=0;
 const monitor=createDeveloperRewardMonitor({account:()=> 'test',canShow:()=>true,
  claim:async()=>++claims===1?{gems:300,balance:300}:null,
  show:receipt=>seen.push(receipt.gems),acceptReceipt:receipt=>{credit=receipt.balance;}});
 const a=monitor.check(),b=monitor.check();assert.equal(a,b);
 assert.equal(await a,true);assert.deepEqual(seen,[300]);assert.equal(credit,300);
 assert.equal(await monitor.check(),false);assert.deepEqual(seen,[300]);assert.equal(claims,2);
});
test('busy UI does not claim, and a newly busy UI defers a received notice',async()=>{
 let ready=false,claims=0,shown=0,release;
 const monitor=createDeveloperRewardMonitor({account:()=> 'test',canShow:()=>ready,
  claim:()=>{claims++;return new Promise(r=>release=r);},show:()=>{shown++;}});
 assert.equal(await monitor.check(),false);assert.equal(claims,0);
 ready=true;const result=monitor.check();await Promise.resolve();ready=false;release({gems:300,balance:300});
 assert.equal(await result,false);assert.equal(shown,0);
 ready=true;assert.equal(await monitor.check(),true);assert.equal(shown,1);assert.equal(claims,1);
});
test('account switch during a request cannot display another player’s award',async()=>{
 let account='first',shown=0,resolve;
 const monitor=createDeveloperRewardMonitor({account:()=>account,canShow:()=>true,
  claim:()=>new Promise(r=>resolve=r),show:()=>{shown++;}});
 const result=monitor.check();await Promise.resolve();account='second';resolve({gems:300,balance:300});
 assert.equal(await result,false);assert.equal(shown,0);
});
test('reward dialog has requested wording and server grant is private and account scoped',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const sql=readFileSync(new URL('../supabase/migrations/20261230063305_pack_developer_gem_rewards.sql',import.meta.url),'utf8');
 assert.match(html,/You found a bug! The dev is giving you Gems for your good work!/);
 assert.match(sql,/WHERE uid=who AND shown_at IS NULL/);
 assert.match(sql,/FOR UPDATE SKIP LOCKED/);
 assert.match(sql,/ENABLE ROW LEVEL SECURITY/);
 assert.match(sql,/GRANT EXECUTE .* TO authenticated/);
 assert.doesNotMatch(sql,/Imnumber1|doomedsnow/i);
});
