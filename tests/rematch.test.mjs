import assert from 'node:assert/strict';
import {test} from 'node:test';
import {REMATCH_SECONDS,rematchClock} from '../rematch.mjs';
function scenario(){
 let time=0,seq=0,allowed=true;
 const queue=new Map(),painted=[],matches=[];
 const match={done:true,stage:null};
 const clock=rematchClock({now:()=>time,later:(callback,delay)=>{
  queue.set(++seq,{callback,at:time+delay});return seq;
 },cancel:id=>queue.delete(id),allowed:m=>m===match&&allowed,paint:n=>painted.push(n),onReady:m=>matches.push(m)});
 const to=target=>{
  while(queue.size){
   const [id,entry]=[...queue].sort((a,b)=>a[1].at-b[1].at)[0];
   if(entry.at>target)break;
   time=entry.at;queue.delete(id);entry.callback();
  }
  time=target;
 };
 return {clock,painted,matches,match,to,leave:()=>{allowed=false;}};
}
test('counts up in real seconds and starts exactly one rematch at the end',()=>{
 const {clock,painted,matches,match,to}=scenario();
 assert.equal(REMATCH_SECONDS,2);assert.ok(clock.start(match));to(1000);
 assert.equal(painted[0],0);assert.equal(painted.at(-1),1);assert.equal(clock.seconds(),1);
 assert.ok(painted.length>=60);assert.ok(painted.some(n=>n>.45&&n<.55));
 assert.ok(painted.slice(1).every((n,i)=>n>painted[i]&&n-painted[i]<.02));
 to(REMATCH_SECONDS*1000-1);assert.deepEqual(matches,[]);assert.ok(clock.isFor(match));
 to(REMATCH_SECONDS*1000);assert.deepEqual(matches,[match]);assert.equal(painted.at(-1),REMATCH_SECONDS);
 to(25000);assert.deepEqual(matches,[match]);assert.equal(clock.isFor(match),false);
});
test('leaving, explicit stop, and invalid battles never start a rematch',()=>{
 const s=scenario();assert.equal(s.clock.start({stage:0}),false);
 s.clock.start(s.match);s.to(1200);s.leave();s.to(50000);assert.deepEqual(s.matches,[]);
 const e=scenario();e.clock.start(e.match);e.to(1900);assert.ok(e.clock.stop());e.to(15000);assert.deepEqual(e.matches,[]);
});
test('a replacement timer clears the original deadline',()=>{
 const s=scenario();s.clock.start(s.match);s.to(1400);s.clock.start(s.match);
 s.to(3399);assert.deepEqual(s.matches,[]);s.to(3400);assert.deepEqual(s.matches,[s.match]);
});
