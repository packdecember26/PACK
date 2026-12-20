import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave} from '../engine.mjs';
import {blueDeck,blueHandTotal,blueStakeLimit,dealBlueTwentyOne,hitBlueTwentyOne,standBlueTwentyOne,foldBlueTwentyOne,offerBlueTwentyOne,activeBlueTwentyOne,leaveBlueTwentyOne,startBlueTwentyOneFromStamp} from '../blue-twenty-one.mjs';
import {encounterCrew} from '../charter-encounter-items.mjs';
import {startVowrailBountyFromPoster,collectVowrailBounty,activeVowrailBounty} from '../vowrail-bounty.mjs';
const fixture=()=>{
 const s=newSave();s.units=6000;s.fleet.seq=7;s.fleet.activeHull=1;
 s.fleet.items=[{id:1,key:'relic-starship'},{id:2,key:'keelglass'},{id:3,key:'railvow'},{id:4,key:'bounty-poster'},{id:5,key:'bounty-poster'},{id:6,key:'nightclub-stamp'},{id:7,key:'nightclub-stamp'}];
 s.fleet.ships=[{hull:1,crew:[2,3]}];return s;
};
const natural=hand=>hand.length===2&&blueHandTotal(hand)===21;
function findSeed(pred){
 for(let i=0;i<20000;i++){const deck=blueDeck(i);if(pred([deck[0],deck[2]],[deck[1],deck[3]],deck))return i;}
 throw new Error('No hand found');
}
const offer=(s,seed,leg=0)=>offerBlueTwentyOne(s,{galaxy:'origin',leg},(()=>{const vals=[.025,seed/4294967296];return ()=>vals.shift();})());
test('52 rank-only cards, face values, soft and hard aces',()=>{
 const deck=blueDeck(57);assert.equal(deck.length,52);
 assert.equal(new Set(deck).size,13);
 assert([...new Set(deck)].every(r=>deck.filter(k=>r===k).length===4));
 assert.equal(blueHandTotal(['A','J']),21);
 assert.equal(blueHandTotal(['A','A','9']),21);
 assert.equal(blueHandTotal(['10','Q','A']),21);
 assert.equal(blueHandTotal(['K','Q','2']),22);
});
test('single hand pays 2× gross for a win, loses a stake, or pushes',()=>{
 const choices=[['win',(p,d)=>natural(p)&&!natural(d),6500],['loss',(p,d)=>!natural(p)&&natural(d),5500],['push',(p,d)=>natural(p)&&natural(d),6000]];
 for(const [outcome,predicate,units] of choices){
  const s=fixture();offer(s,findSeed(predicate));
  assert(dealBlueTwentyOne(s,500));assert.equal(s.units,units);
  assert.equal(activeBlueTwentyOne(s).outcome,outcome);
  assert(!dealBlueTwentyOne(s,1));assert(!hitBlueTwentyOne(s));assert(!standBlueTwentyOne(s));
  assert(leaveBlueTwentyOne(s));
  assert.equal(offer(s,0),null);
 }
});
test('hit/dealer draw survive reload, bust loses the stake, and balances are validated',()=>{
 let s=fixture();
 const seed=findSeed((p,d,deck)=>!natural(p)&&!natural(d)&&blueHandTotal([...p,deck[4]])>21);
 offer(s,seed);
 for(const n of ['100',0,-4,300.9,6001,Infinity])assert(!dealBlueTwentyOne(s,n));
 assert.equal(blueStakeLimit(s.units),6000);
 assert(dealBlueTwentyOne(s,500));assert(!leaveBlueTwentyOne(s));
 s=normalizeSave(JSON.parse(JSON.stringify(s)));assert.equal(s.units,5500);
 assert.equal(activeBlueTwentyOne(s).stage,'playing');assert(hitBlueTwentyOne(s));
 assert.equal(s.blueTwentyOne.outcome,'loss');assert.equal(s.units,5500);
 assert.equal(normalizeSave(s).blueTwentyOne.stage,'settled');
 const second=fixture();offer(second,findSeed((p,d)=>!natural(p)&&!natural(d)&&blueHandTotal(d)<17),1);
 assert(dealBlueTwentyOne(second,500));assert(standBlueTwentyOne(second));assert(second.blueTwentyOne.dealer.length>2);
 assert(normalizeSave(second).blueTwentyOne);
});
test('random encounters need assigned Blue; instant item routes need ownership instead and consume exactly one',()=>{
 const s=fixture();s.fleet.activeHull=null;
 assert.equal(offer(s,1),null);
 assert(startBlueTwentyOneFromStamp(s,()=>.5));assert.equal(s.fleet.items.filter(c=>c.key==='nightclub-stamp').length,1);
 assert.equal(s.fleet.charterBoosts?.['nightclub-stamp'],undefined);
 assert.equal(startBlueTwentyOneFromStamp(s),null);
 assert.equal(normalizeSave(s).blueTwentyOne.source,'item');
 assert(startVowrailBountyFromPoster(s,()=>.21));
 assert.equal(s.fleet.items.filter(c=>c.key==='bounty-poster').length,1);
 assert.equal((s.fleet.bountyPosters??[]).length,0);
 assert.equal(startVowrailBountyFromPoster(s),null);
 const p=activeVowrailBounty(s);p.ticket.hit=true;
 const reward=collectVowrailBounty(s,p.ticket.seed);
 assert(reward&&!reward.rewards.some(c=>c.key==='bounty-poster'));
 assert.equal(s.fleet.items.filter(c=>c.key==='bounty-poster').length,1);
 const absent=fixture();absent.fleet.items=absent.fleet.items.filter(c=>!['keelglass','railvow'].includes(c.key));
 assert.equal(startBlueTwentyOneFromStamp(absent),null);assert.equal(startVowrailBountyFromPoster(absent),null);
 const random=fixture();assert.equal(offerBlueTwentyOne(random,{galaxy:'origin',leg:1},()=>.10),null);
 assert(offerBlueTwentyOne(random,{galaxy:'origin',leg:2},()=>.099));
});

test('fold discards the full stake exactly once; neither offers nor committed hands can simply leave',()=>{
 let s=fixture();
 const nonNatural=findSeed((p,d)=>!natural(p)&&!natural(d));
 assert(offer(s,nonNatural));assert(!leaveBlueTwentyOne(s));
 assert(dealBlueTwentyOne(s,600));assert(!leaveBlueTwentyOne(s));
 assert(foldBlueTwentyOne(s));assert.equal(s.units,5400);assert.equal(s.blueTwentyOne.returned,0);
 s=normalizeSave(s);
 assert.equal(s.blueTwentyOne.folded,true);assert.equal(s.blueTwentyOne.outcome,'loss');
 assert(!foldBlueTwentyOne(s));assert(!standBlueTwentyOne(s));assert(leaveBlueTwentyOne(s));
 assert.equal(offer(s,nonNatural),null);
 assert(offer(s,nonNatural,1));assert(foldBlueTwentyOne(s));
 s=normalizeSave(s);
 assert.equal(s.units,5400);assert.equal(s.blueTwentyOne.stake,0);assert.equal(s.blueTwentyOne.folded,true);
});
test('alternate portraits and access disappear after the last living specialist dies',()=>{
 const s=fixture();
 assert.equal(encounterCrew(s.fleet,'nightclub-stamp').name,'Blue');
 s.fleet.items.push({id:20,key:'keelglass',lv:10});
 s.fleet.items.find(c=>c.id===2).condition='dead';
 assert.equal(encounterCrew(s.fleet,'nightclub-stamp').id,20);
 s.fleet.items.find(c=>c.id===20).condition='dead';
 assert.equal(encounterCrew(s.fleet,'nightclub-stamp'),null);
 assert.equal(startBlueTwentyOneFromStamp(s),null);
 assert.equal(s.fleet.items.filter(x=>x.key==='nightclub-stamp').length,2);
 assert.equal(encounterCrew(s.fleet,'bounty-poster').name,'Vowrail');
 s.fleet.items.find(c=>c.key==='railvow').condition='dead';
 assert.equal(encounterCrew(s.fleet,'bounty-poster'),null);
 assert.equal(startVowrailBountyFromPoster(s),null);
});
