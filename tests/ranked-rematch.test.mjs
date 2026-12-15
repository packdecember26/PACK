import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rematchClock,rematchMode,autoBattleEnabled,stopAutoBattle} from '../rematch.mjs';
test('Ranked and Quick Match share the clock but select their own mode',()=>{
 for(const stage of [null,'ranked']){
  let now=0,next,launch=[];
  const match={stage,done:true},state={visible:true};
  const clock=rematchClock({now:()=>now,later:fn=>(next=fn,1),cancel:()=>{},
   allowed:m=>m===match&&m.done&&state.visible&&Boolean(rematchMode(m.stage)),paint:()=>{},onReady:m=>launch.push(rematchMode(m.stage).stage)});
  assert.ok(clock.start(match));now=999;next();assert.deepEqual(launch,[]);
  now=1000;next();next();assert.deepEqual(launch,[stage]);
  assert.equal(rematchMode(stage).action,stage===null?'quick':'ranked');
 }
 for(const stage of [undefined,'detour','frontier',0])assert.equal(rematchMode(stage),null);
});
test('expedition reward clock fills continuously and expires once after 1.3 seconds',()=>{
 let now=0,next;const elapsed=[],closed=[],item={title:'Cargo recovered'};
 const clock=rematchClock({durationSeconds:1.3,now:()=>now,later:fn=>(next=fn,1),cancel:()=>{},
  allowed:m=>m===item,paint:t=>elapsed.push(t),onReady:m=>closed.push(m)});
 assert.ok(clock.start(item));
 for(const ms of [375,1000,1299]){now=ms;next();assert.equal(closed.length,0);}
 now=1300;next();next();assert.deepEqual(elapsed,[0,.375,1,1.299,1.3]);assert.deepEqual(closed,[item]);
 assert.equal(clock.isFor(item),false);
});

test('stopping Auto Battle mid-match leaves combat running and suppresses the next queue',()=>{
 for(const stage of [null,'ranked']){
  const match={stage,done:false};let queued=0;
  const clock=rematchClock({allowed:m=>m.done&&autoBattleEnabled(m),paint:()=>{},onReady:()=>queued++});
  assert.equal(autoBattleEnabled(match),true);assert.equal(stopAutoBattle(match),true);
  assert.equal(match.done,false);match.done=true;
  assert.equal(clock.start(match),false);assert.equal(queued,0);
  assert.equal(autoBattleEnabled({stage,done:false}),true);
 }
});
test('online countdown tracks the real cooldown and starts exactly at the end',()=>{
 let now=0,next,result=0,last;
 const match={stage:'ranked',onlineResult:true,done:true};
 const clock=rematchClock({durationSeconds:m=>m.onlineResult?6.35:1,now:()=>now,later:fn=>(next=fn,1),cancel:()=>{},
  allowed:m=>m===match,paint:(t,d)=>{last=[t,d]},onReady:()=>result++});
 assert.ok(clock.start(match));assert.equal(clock.totalSeconds(),6.35);
 now=6349;next();assert.equal(result,0);
 now=6350;next();next();assert.deepEqual(last,[6.35,6.35]);assert.equal(result,1);
});
