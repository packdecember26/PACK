import {test} from 'node:test';
import assert from 'node:assert/strict';
import {openingSteps,PACK_RIP_MS,PACK_REVEAL_MS} from '../opening.mjs';
import {createSound} from '../sound.mjs';
test('pack reveal follows the actual pulls without mutating them',()=>{
 const pulls=Object.freeze([Object.freeze({r:4}),Object.freeze({r:0}),Object.freeze({r:2})]);
 const steps=openingSteps(pulls);
 assert.ok(PACK_RIP_MS<PACK_REVEAL_MS&&steps.at(-1).at<1250);
 assert.deepEqual(steps.map(({sound,shown,tier})=>[sound,shown,tier]),[['rip',0,undefined],['reveal',1,4],['reveal',2,0],['reveal',3,2]]);
 assert.equal(openingSteps([pulls[0]]).length,2);
});
function harness(){
 let nodesStarted=0,created=0,ctx; const store=new Map();
 const param=()=>({value:0,setValueAtTime(){},setTargetAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
 const node=()=>({gain:param(),frequency:param(),Q:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(), connect(){},disconnect(){},start(){nodesStarted++},stop(){}});
 class AudioContext{
  sampleRate=44100;state='suspended';currentTime=1;destination={};
  constructor(){created++;ctx=this;}
  createGain=node;createDynamicsCompressor=node;createOscillator=node;createBufferSource=node;createBiquadFilter=node;
  createBuffer(_,n){return {getChannelData:()=>new Float32Array(n)}}
  async resume(){this.state='running';}
 }
 const host={AudioContext,document:{hidden:false},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}};
 return {host,started:()=>nodesStarted,created:()=>created,advance:()=>{ctx.currentTime+=1;}};
}
test('audio unlocks on a cue only and mute persists across reloads',async ()=>{
 const h=harness(),s=createSound(h.host);s.play('rip');assert.equal(h.created(),0);
 s.cue('seal');await Promise.resolve();assert.ok(h.started()>0);
 const n=h.started();s.set(false);s.play('rip');assert.equal(h.started(),n);
 assert.equal(createSound(h.host).enabled,false);
 s.set(true);h.host.document.hidden=true;s.play('rip');assert.equal(h.started(),n);
 h.host.document.hidden=false;s.play('rip');assert.ok(h.started()>n);
 assert.doesNotThrow(()=>createSound({}).cue('seal'));
});
test('the five rarity sounds increase in layers; battle effects throttle at fast speeds',async ()=>{
 const h=harness(),s=createSound(h.host);s.cue('menu');await Promise.resolve();
 let previous=0;
 for(const tier of [0,1,2,3,4]){
  const n=h.started();s.play('reveal',tier);assert.ok(h.started()-n>previous);previous=h.started()-n;
 }
 for(const event of ['claim','upgrade','merge','deploy','remove','start','win','loss','hit','heal','guard','ability','knockout','tick']){
  h.advance();const n=h.started();s.play(event);assert.ok(h.started()>n,event);
 }
 h.advance();s.play('hit');const n=h.started();s.play('hit');assert.equal(h.started(),n);
});
