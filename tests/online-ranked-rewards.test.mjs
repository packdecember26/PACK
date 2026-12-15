import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,grant} from '../engine.mjs';
import {rankedRewards,quickMatchRewards,rankedRewardReceipt} from '../ranked.mjs';
import {readFileSync} from 'node:fs';
test('ranked pays 1.5x the Quick Match Units and XP for win or loss',()=>{
 for(const won of [true,false]){
  const q=quickMatchRewards(won),r=rankedRewards(won);
  assert.deepEqual(r,{units:Math.floor(q.units*1.5),xp:Math.floor(q.xp*1.5)});
 }
});
test('verified match reward grants once, including after save reload',()=>{
 const before=newSave(),req='da100000-0000-4000-8000-100000000000';
 assert.equal(rankedRewardReceipt(before,req,'yes'),null);
 const r=rankedRewardReceipt(before,req,true);
 grant(before,r.units,r.xp);
 assert.deepEqual([before.units,before.xp],[5225,37]);
 assert.equal(rankedRewardReceipt(before,req,true),null);
 const migrated=normalizeSave(JSON.parse(JSON.stringify(before)));
 assert.equal(rankedRewardReceipt(migrated,req,false),null);
 assert.deepEqual([migrated.units,migrated.xp],[5225,37]);
});
test('auto queues the remembered online squad; the editor is explicit',()=>{
 const js=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 assert.match(js,/onReady:match=>match\.onlineResult\?startOnlineRanked\(\{automatic:true\}\)/);
 assert.match(js,/if\(action==='ranked'\)return account\.signedIn\(\)\?void startOnlineRanked\(\)/);
 assert.match(js,/function onlineRankPicks[\s\S]*?exactRankedGods\(s\.onlineGods\)/);
 assert.match(js,/if\(b\.onlineResult\)\{clearTimeout\(rankedWaitTimer\);rankedWaitTimer=null;rankedAutoConnecting=false;rankedNotice='';s\.onlineRankAuto=false/);
});
