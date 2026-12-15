import {testCharterCrew} from './charter-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,claimStarter,createBattle,battleRound} from '../engine.mjs';
import {rankOf,rankedOpponent,rankedStrength,settleRanked} from '../ranked.mjs';

test('rank thresholds and defaults survive round trips without changing legacy saves',()=>{
 const s=newSave();
 assert.deepEqual(s.ranked,{elo:500,wins:0,losses:0});
 assert.equal(rankOf(s.ranked.elo).name,'Bronze');
 assert.equal(rankOf(499).name,'Iron');
 assert.deepEqual(rankOf(799).next,{name:'Silver',min:800});
 assert.equal(rankOf(9999).next,null);
 delete s.ranked;s.units=73;
 const loaded=normalizeSave(s);
 assert.equal(loaded.units,73);
 assert.equal(loaded.ranked.elo,500);
 loaded.ranked={elo:924,wins:13,losses:4};
 assert.deepEqual(normalizeSave(JSON.parse(JSON.stringify(loaded))).ranked,loaded.ranked);
});

test('Elo rewards upsets, penalizes losses and clamps the floor',()=>{
 const s={elo:500,wins:0,losses:0};
 const harder=rankedOpponent(500,()=>1),easier=rankedOpponent(500,()=>0),fair=rankedOpponent(500,()=>.5);
 const win=settleRanked(s,fair,true),loss=settleRanked(s,fair,false);
 assert.deepEqual(win.record,{elo:524,wins:1,losses:0});
 assert.deepEqual(loss.record,{elo:476,wins:0,losses:1});
 assert.equal(loss.result.rankAfter,'Iron');
 assert.ok(settleRanked(s,harder,true).result.delta>settleRanked(s,easier,true).result.delta);
 assert.ok(settleRanked(s,harder,false).result.delta>settleRanked(s,easier,false).result.delta);
 assert.equal(settleRanked({elo:0},rankedOpponent(0,()=>0),false).record.elo,0);
 assert.ok(rankedStrength(1100)>rankedStrength(500));
});

test('Ranked AI scales by opponent Elo, never team wins; Quick and Charter stay isolated',()=>{
 const s=newSave();
 assert.equal(createBattle(s,'ranked'),null);
 claimStarter(s);
 const a=createBattle(s,'ranked',()=>.5);
 s.wins=999;
 const same=createBattle(s,'ranked',()=>.5);
 assert.deepEqual(a.e,same.e);
 s.ranked.elo=1800;
 const harder=createBattle(s,'ranked',()=>.5);
 assert.ok(harder.e[0].hp>a.e[0].hp);
 assert.ok(harder.e.length>a.e.length);
 testCharterCrew(s);
 for(const stage of [null,0]){
  const battle=createBattle(s,stage,()=>.5);
  assert.equal(battle.ranked,undefined);
  for(let i=0;i<260&&!battle.done;i++)battleRound(s,battle);
  assert.deepEqual(s.ranked,{elo:1800,wins:0,losses:0});
 }
});

test('real battle entry settles ranked wins and losses once and leaves Charter alone',()=>{
 const s=newSave();claimStarter(s);
 const win=createBattle(s,'ranked',()=>.5);
 for(let i=0;i<260&&!win.done;i++)battleRound(s,win);
 assert.ok(win.won);
 assert.equal(win.ranked.delta,24);
 assert.equal(win.reward,225);
 assert.equal(s.cleared,0);
 assert.deepEqual(s.ranked,{elo:524,wins:1,losses:0});
 const units=s.units;
 assert.equal(battleRound(s,win),false);
 assert.equal(s.units,units);
 s.ranked.elo=3800;
 const loss=createBattle(s,'ranked',()=>.5);
 for(let i=0;i<260&&!loss.done;i++)battleRound(s,loss);
 assert.equal(loss.done,true);
 assert.equal(loss.won,false);
 assert.equal(loss.ranked.delta,-24);
 assert.equal(loss.reward,15);
 assert.equal(s.ranked.losses,1);
 assert.equal(s.cleared,0);
});
test('real Ranked squads gain levels, equipped item slots, item levels and combat stats with Elo',()=>{
 const s=newSave();claimStarter(s);
 const sample=[500,800,1400,2000,2800,3800,6500,9999].map(elo=>{
  s.ranked.elo=elo;
  const b=createBattle(s,'ranked',()=>.5);
  const fighters=b.e.filter(f=>!f.twinOf),front=fighters[0];
  assert.equal(front.lv,b.ranked.enemyLevel);
  assert.equal(fighters.reduce((n,f)=>n+f.itemCopies.length,0),b.ranked.enemyGear);
  return {level:front.lv,gear:front.itemCopies.length,itemLevel:front.itemCopies[0]?.lv??0,hp:front.hp,atk:front.atk};
 });
 assert.deepEqual(sample.map(x=>x.level),[1,3,13,31,62,99,99,99]);
 assert.deepEqual(sample.map(x=>x.gear),[0,1,1,2,3,4,4,4]);
 for(let i=1;i<sample.length;i++){
  assert.ok(sample[i].hp>sample[i-1].hp);
  assert.ok(sample[i].atk>sample[i-1].atk);
  assert.ok(sample[i].itemLevel>=sample[i-1].itemLevel);
 }
});
