import test from 'node:test';
import assert from 'node:assert/strict';
import {arrivalClock} from '../arrival-clock.mjs';

function setup(){
 const pending=new Map(),arrivals=[];let id=0,ms=0;
 const c=arrivalClock(x=>arrivals.push(x),{after:(fn,delay)=>{pending.set(++id,{fn,at:ms+delay});return id;},cancel:i=>pending.delete(i)});
 return {c,arrivals,advance(n){ms+=n;for(const [i,job] of pending)if(job.at<=ms){pending.delete(i);job.fn();}}};
}
test('wall clock commits arrival when the animation never calls back',()=>{
 const {c,arrivals,advance}=setup(),trip={name:'Rust Gate'};
 c.start(trip,940);advance(939);assert.deepEqual(arrivals,[]);
 advance(1);assert.deepEqual(arrivals,[trip]);assert.equal(c.finish(trip),false);
});
test('frame and wall clock deduplicate arrivals, including stale frames and abandoned travel',()=>{
 const {c,arrivals,advance}=setup(),old={},next={};
 c.start(old,940);c.start(next,500);assert.equal(c.finish(old),false);
 assert.equal(c.finish(next),true);advance(2000);assert.deepEqual(arrivals,[next]);
 c.start(old,20);c.clear();assert.equal(c.finish(old),false);advance(500);assert.deepEqual(arrivals,[next]);
});
