import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openingSteps,PACK_RIP_MS,FLIGHT_MS,FLIP_MS} from '../opening.mjs';
import {createSound} from '../sound.mjs';
test('cards fly out and land face down before the original pulls flip one by one',()=>{
 const pulls=Object.freeze([Object.freeze({r:4}),Object.freeze({r:0}),Object.freeze({r:2})]);
 const steps=openingSteps(pulls),flight=steps.filter(s=>s.kind==='fly'),lands=steps.filter(s=>s.kind==='land');
 const flips=steps.filter(s=>s.kind==='flip'),reveals=steps.filter(s=>s.kind==='reveal');
 assert.equal(steps[0].at,PACK_RIP_MS);
 assert.ok(flight[0].at>PACK_RIP_MS&&lands.at(-1).at<flips[0].at);
 assert.equal(steps.at(-1).kind,'done');assert.ok(steps.at(-1).at<2450);
 for(let i=0;i<pulls.length;i++){
  assert.equal(lands[i].at-flight[i].at,FLIGHT_MS);
  assert.equal(reveals[i].index,i);assert.equal(reveals[i].tier,pulls[i].r);
  assert.ok(reveals[i].at>flips[i].at&&reveals[i].at<flips[i].at+FLIP_MS);
  if(i)assert.ok(flips[i].at>flips[i-1].at+FLIP_MS);
 }
 assert.deepEqual(openingSteps([pulls[0]]).map(x=>x.kind),['rip','fly','land','flip','reveal','done']);
 assert.deepEqual(openingSteps([]),[]);
});
test('the chrome card-back asset has the existing Fate aspect ratio',()=>{
 const raw=readFileSync(new URL('../assets/packs/card-back.svg',import.meta.url),'utf8');
 assert.match(raw,/width="240" height="360" viewBox="0 0 240 360"/);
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
 for(const event of ['card-fly','card-land','card-flip','claim','upgrade','merge','deploy','remove','start','win','loss','hit','heal','guard','ability','knockout','tick']){
  h.advance();const n=h.started();s.play(event);assert.ok(h.started()>n,event);
 }
 h.advance();s.play('hit');const n=h.started();s.play('hit');assert.equal(h.started(),n);
});
