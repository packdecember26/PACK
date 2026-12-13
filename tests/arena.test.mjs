import test from 'node:test';
import assert from 'node:assert/strict';
import {N,newSave,openPacks,createBattle,battleRound} from '../engine.mjs';
import {fateArt} from '../fate-art.mjs';
test('all current Fates get a unique vector emblem',()=>assert.equal(new Set(N.map(([n])=>fateArt(n))).size,N.length));
test('normal attacks are intercepted, flankers bypass guard, heals report actual HP',()=>{
 const s=newSave();openPacks(s,3,true,()=>0);const b=createBattle(s,0);
 b.a=[{...b.a[2],cur:20},{...b.a[0]},{...b.a[1],name:'Eclipse'}];
 b.e[0].atk=10;b.e[1].atk=10;b.e[0].hp=200;b.e[0].cur=200;b.e[1].hp=200;b.e[1].cur=200;
 battleRound(s,b);
 assert.deepEqual(b.actions[0],{kind:'heal',from:b.a[0].id,to:b.a[0].id,amount:25,hp:45});
 assert.ok(b.actions.some(x=>x.kind==='guard'&&x.to===b.a[1].id&&x.protected===b.a[0].id));
 assert.ok(b.actions.some(x=>x.kind==='flank'&&x.from===b.a[2].id&&x.to===b.e[1].id));
});
