import test from 'node:test';
import assert from 'node:assert/strict';
import {N,newSave,openPacks,createBattle,advanceBattle} from '../engine.mjs';
import {fateArt} from '../fate-art.mjs';
import {BEAT_MS,MELEE_RANGE,MEND_RANGE} from '../spatial.mjs';
function game(){const s=newSave();openPacks(s,3,true,()=>0);return [s,createBattle(s,0)];}
function next(s,b,side){b.creditMs=BEAT_MS-1;b.turn=side;advanceBattle(s,b,1);return b.actions[0];}
const put=(f,x,y)=>Object.assign(f,{x,y});
test('all current Fates get a unique vector emblem',()=>assert.equal(new Set(N.map(([n])=>fateArt(n))).size,N.length));
test('positions change before melee, and strikes stay in range at no more than two per second',()=>{
 const [s,b]=game();const y=b.a[0].y;
 advanceBattle(s,b,250);assert.notEqual(b.a[0].y,y);assert.equal(b.actions.length,0);
 const log=[];
 for(let i=0;i<140&&!b.done;i++){advanceBattle(s,b,100);log.push(...b.actions);}
 assert.ok(log.length>8);assert.ok(b.done);
 assert.ok(log.every((a,i)=>!i||a.at-log[i-1].at>=BEAT_MS-1));
 assert.ok(log.every(a=>a.kind==='heal'?a.range<=MEND_RANGE:a.range<=MELEE_RANGE));
});
test('ranged healing is explicit and reaches beyond melee range',()=>{
 const [s,b]=game();put(b.a[2],50,48);put(b.a[0],50,75);b.a[0].cur=30;b.cursor[0]=2;
 const a=next(s,b,0);
 assert.equal(a.kind,'heal');assert.equal(a.to,b.a[0].id);assert.equal(a.amount,25);
 assert.ok(a.range>MELEE_RANGE&&a.range<=MEND_RANGE);
});
test('a Tank standing between an ally and its attacker intercepts the hit',()=>{
 const [s,b]=game();put(b.e[0],50,40);put(b.a[1],50,51);put(b.a[0],54,46);put(b.a[2],85,70);
 // Aim at the nearer Tank only if it is actually closest. Set the enemy’s
 // target side by positioning the Tank slightly laterally, within the attack line.
 put(b.a[0],56.4,48.9);put(b.a[1],50,50.4);
 const a=next(s,b,1);assert.equal(a.kind,'guard');assert.equal(a.to,b.a[0].id);assert.equal(a.protected,b.a[1].id);
});
test('a flanker that gets around the first line hits the rear instead',()=>{
 const [s,b]=game();b.a[1].name='Eclipse';b.cursor[0]=1;
 put(b.a[1],38,25);put(b.e[0],44,34);put(b.e[1],43,20);
 const a=next(s,b,0);assert.equal(a.kind,'flank');assert.equal(a.to,b.e[1].id);assert.ok(a.range<=MELEE_RANGE);
});
