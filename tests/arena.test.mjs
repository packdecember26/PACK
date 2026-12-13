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
test('a Tank standing between an ally and a damage attacker intercepts the hit',()=>{
 const [s,b]=game();b.e[0].role='Damage';b.e[0].temper=.4;
 put(b.e[0],50,40);put(b.a[2],50,51);put(b.a[0],54,46);put(b.a[1],85,70);
 const a=next(s,b,1);assert.equal(a.kind,'guard');assert.equal(a.to,b.a[0].id);assert.equal(a.protected,b.a[2].id);
});
test('Tanks prioritize other Tanks even with a closer damage opponent',()=>{
 const [s,b]=game();put(b.a[0],50,52);put(b.e[0],50,42);put(b.e[1],46,51);
 const a=next(s,b,0);assert.equal(a.to,b.e[0].id);
});
test('damage usually hunts an exposed healer, but takes a different opening when healer is out of range',()=>{
 const [s,b]=game();b.cursor[0]=1;b.a[1].temper=.4;
 b.e[1].role='Support';put(b.a[1],50,41);put(b.e[0],49,47);put(b.e[1],53,35);
 assert.equal(next(s,b,0).to,b.e[1].id);
 b.cursor[0]=1;put(b.e[1],78,17);
 assert.equal(next(s,b,0).to,b.e[0].id);
});
test('healthy healers hold their home line while tanks and damage move independently',()=>{
 const [s,b]=game();b.e[1].role='Support';
 const y=b.a[2].y;let distinct=false;
 for(let i=0;i<26&&!b.done;i++){
  advanceBattle(s,b,100);
  assert.ok(b.a[2].y>=59&&b.e[1].y<=41);
  distinct ||= Math.abs(b.a[0].y-b.a[2].y)>15 && Math.abs(b.a[1].x-b.a[0].x)>9;
 }
 assert.ok(Math.abs(y-b.a[2].y)<18&&distinct);
});
test('a flanker that gets around the first line hits the rear instead',()=>{
 const [s,b]=game();b.a[1].name='Eclipse';b.cursor[0]=1;
 put(b.a[1],38,25);put(b.e[0],44,34);put(b.e[1],43,20);
 const a=next(s,b,0);assert.equal(a.kind,'flank');assert.equal(a.to,b.e[1].id);assert.ok(a.range<=MELEE_RANGE);
});
