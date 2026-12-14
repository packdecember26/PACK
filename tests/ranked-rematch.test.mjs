import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rematchClock,rematchMode} from '../rematch.mjs';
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
