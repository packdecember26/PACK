import test from 'node:test';
import assert from 'node:assert/strict';
import {createOnlineBattle,exactDeployedRankedLineup,onlineLoadoutFromSave,scoreOnlineBattle,stepOnline,RANKED_CURRENT_VERSION} from '../online-ranked.mjs';
const roster=[{id:101,name:'Seer',r:8,lv:1,ascended:false,slot:0},{id:102,name:'Chapel',r:0,lv:10,ascended:false,slot:1}];
const request={elo:1500,wins:25,losses:10,gods:roster.map(f=>f.name),gear:[[],[]],lineup:roster,seed:317873003,loadoutVersion:8};
test('V8 and later accept correctly tiered Infinite cards',()=>{
 assert.equal(RANKED_CURRENT_VERSION,13);
 assert.equal(exactDeployedRankedLineup(roster,7),false);
 assert.equal(exactDeployedRankedLineup([{...roster[0],r:7}],7),false);
 assert.equal(exactDeployedRankedLineup([{...roster[1],r:8}],8),false);
 assert.equal(exactDeployedRankedLineup(roster,8),true);
 const state={owned:roster,team:roster.map(f=>f.id),formation:[101,102,null]};
 assert.deepEqual(onlineLoadoutFromSave(state,8).lineup.sort((a,b)=>a.slot-b.slot),roster);
});
test('Infinite V8 live simulation and deterministic scoring agree',()=>{
 const b=createOnlineBattle(request.elo,request.gods,request.seed,request.gear,8,roster);
 assert.equal(b.infEnabled,true);
 let outcome;
 for(let i=0;i<2600&&!outcome;i++)outcome=stepOnline(b,40);
 assert.ok(outcome);
 const score=scoreOnlineBattle(request);
 assert.equal(score.won,outcome==='win');
 assert.deepEqual(score,scoreOnlineBattle(request));
});
test('V7 keeps progressive opponents and never runs Infinite abilities',()=>{
 const lineup=roster.slice(1),names=lineup.map(f=>f.name),b=createOnlineBattle(3880,names,456,[[]],7,lineup);
 assert.equal(b.ranked.enemyRarity,'Eternal');
 assert.ok(!b.infEnabled);
 assert.throws(()=>createOnlineBattle(request.elo,request.gods,request.seed,request.gear,7,roster),/eligible Gods/);
});
test('V9 enables allied-only Scrolls without changing V8 replays',()=>{
 assert.equal(createOnlineBattle(request.elo,request.gods,request.seed,request.gear,8,roster).legacyRitualScroll,true);
 assert.equal(createOnlineBattle(request.elo,request.gods,request.seed,request.gear,9,roster).legacyRitualScroll,false);
});
