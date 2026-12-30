import test from 'node:test';
import assert from 'node:assert/strict';
import {claimStarter,newSave,normalizeSave,createBattle,battleRound} from '../engine.mjs';
import {RANKS,RANK_DECAY_PERIOD_MS as decayPeriod,rankOf,rankedInactivity,rankedOpponent,settleLocalRanked} from '../ranked.mjs';

const played=Date.UTC(2026,11,20,2,1,25);
const record={elo:1924,wins:21,losses:8,lastPlayedAt:played};

test('elapsed 100-day periods drop one full tier at a time, never below Iron',()=>{
 assert.equal(decayPeriod,100*24*60*60*1000);
 assert.equal(rankedInactivity(record,played+24*60*60*1000).elo,1924);
 assert.equal(rankedInactivity(record,played+99*24*60*60*1000).elo,1924);
 assert.equal(rankedInactivity(record,played+decayPeriod-1).elo,1924);
 assert.equal(rankedInactivity(record,played+decayPeriod).elo,1400);
 assert.equal(rankedInactivity(record,played+2*decayPeriod).elo,1100);
 assert.equal(rankedInactivity(record,played+20*decayPeriod).elo,0);
 for(let i=1;i<RANKS.length;i++){
  const current={...record,elo:(RANKS[i+1]?.min??10000)-1};
  assert.equal(rankOf(rankedInactivity(current,played+decayPeriod).elo).name,RANKS[i-1].name);
 }
 assert.equal(rankedInactivity({...record,elo:70},played+decayPeriod).elo,0);
 assert.equal(record.elo,1924,'projection does not consume decay twice');
});

test('new players don’t decay and legacy ratings start with 100 days of grace',()=>{
 assert.equal(rankedInactivity(newSave().ranked,played+100*decayPeriod).elo,500);
 const {lastPlayedAt:_,...legacy}=record;
 assert.equal(rankedInactivity(legacy,played).elo,1924);
 assert.equal(rankedInactivity(legacy,played+decayPeriod).elo,1400);
});

test('settlement applies decay first and only completion resets the clock',()=>{
 const now=played+decayPeriod;
 const match=rankedOpponent(record.elo,()=>.5);
 const {record:next,result}=settleLocalRanked(record,match,true,now);
 assert.equal(result.before,1400);
 assert.equal(result.rankBefore,'Platinum');
 assert.equal(next.elo,1446);
 assert.equal(next.lastPlayedAt,now);
 assert.equal(next.wins,22);
 assert.equal(next.losses,8);
 assert.equal(rankedInactivity(next,now+decayPeriod-1).elo,1446);
 assert.equal(rankedInactivity(next,now+decayPeriod).elo,1100);
});

test('real local battle entry uses decayed Elo and persists only on Ranked completion',()=>{
 const s=newSave();claimStarter(s);
 s.ranked={...record,lastPlayedAt:Date.now()-2*decayPeriod-1000};
 const ranked=createBattle(s,'ranked',()=>.5);
 assert.equal(ranked.ranked.before,1100);
 const initial={...s.ranked};
 const unranked=createBattle(s,'unranked',()=>.5);
 for(let i=0;i<260&&!unranked.done;i++)battleRound(s,unranked);
 assert.equal(unranked.done,true);
 assert.deepEqual(s.ranked,initial);
 for(let i=0;i<260&&!ranked.done;i++)battleRound(s,ranked);
 assert.equal(ranked.done,true);
 assert.ok(s.ranked.lastPlayedAt>initial.lastPlayedAt);
 assert.equal(s.ranked.elo,ranked.won?1124:1076);
 assert.deepEqual(normalizeSave(JSON.parse(JSON.stringify(s))).ranked,s.ranked);
});
