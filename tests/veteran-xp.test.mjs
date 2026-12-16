import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,grant} from '../engine.mjs';
import {grantProgressXP,xpForNextLevel} from '../gem-progress.mjs';
test('level 1,000 crosses over to ten times the former XP requirement',()=>{
 const s={level:999,xp:90,gems:0};
 grantProgressXP(s,1009);assert.deepEqual(s,{level:1000,xp:999,gems:3});
 grantProgressXP(s,1);assert.deepEqual(s,{level:1001,xp:0,gems:6});
 assert.equal(xpForNextLevel(999),100);
 assert.equal(xpForNextLevel(1000),1000);
 assert.equal(xpForNextLevel(1100),8550);
 assert.equal(xpForNextLevel(1999),525475);
});
test('every veteran level costs more and a large payout credits levels and gems exactly once',()=>{
 let total=57;
 for(let i=1000;i<1130;i++){assert.ok(xpForNextLevel(i+1)>xpForNextLevel(i));total+=xpForNextLevel(i);}
 const s={level:1000,xp:20,gems:5};
 grantProgressXP(s,total-20);assert.deepEqual(s,{level:1130,xp:57,gems:395});
});
test('round-trip keeps existing high levels and carries hundreds of earned XP without hidden levels',()=>{
 const s=newSave();s.level=1400;s.xp=82;s.gems=500;
 const prior=s.units;grant(s,50,700);
 const save=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.deepEqual([save.level,save.xp,save.gems,save.units],[1400,782,500,prior+50]);
});
test('very large awards remain safe and efficient',()=>{
 const s={level:1000,xp:0,gems:0};grantProgressXP(s,Number.MAX_SAFE_INTEGER);
 assert.ok(s.level>1000&&Number.isSafeInteger(s.level));
 assert.ok(s.xp>=0&&s.xp<xpForNextLevel(s.level));
});

test('level 2,000 to 2,001 costs ten times the old curve and keeps increasing',()=>{
 assert.equal(xpForNextLevel(2000),5265000);
 assert.equal(xpForNextLevel(2001),5275260);
 assert.equal(xpForNextLevel(2500),11642500);
});
test('a single reward crossing the cutoff uses the correct cost and grants the right gems',()=>{
 const s={level:1999,xp:xpForNextLevel(1999)-1,gems:12};
 grantProgressXP(s,xpForNextLevel(2000));
 assert.deepEqual(s,{level:2000,xp:xpForNextLevel(2000)-1,gems:15});
 grantProgressXP(s,1);
 assert.deepEqual(s,{level:2001,xp:0,gems:18});
});
test('a large award spanning the cutoff agrees with the sum of individual costs',()=>{
 const s={level:1850,xp:37,gems:4};
 let gross=0;
 for(let i=1850;i<2400;i++)gross+=xpForNextLevel(i);
 grantProgressXP(s,gross);
 assert.deepEqual(s,{level:2400,xp:37,gems:4+3*(2400-1850)});
});
test('a high-level save keeps its earned level, current XP, and gems',()=>{
 const s=newSave();s.level=2400;s.xp=123456;s.gems=789;
 const save=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.deepEqual([save.level,save.xp,save.gems],[2400,123456,789]);
});
