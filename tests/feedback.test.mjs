import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openingSteps,PACK_RIP_MS,LIFT_MS,FLIP_MS} from '../opening.mjs';
import {createSound,findBells,MIX} from '../sound.mjs';
import {VOICE_CUES} from '../voice-cues.mjs';
import {ROSTER} from '../roster.mjs';
test('a single vertical lift precedes face-down appearances and sequential reveals',()=>{
 const pulls=Object.freeze([Object.freeze({r:4}),Object.freeze({r:0}),Object.freeze({r:2})]);
 const steps=openingSteps(pulls),lift=steps.filter(s=>s.kind==='lift'),spawns=steps.filter(s=>s.kind==='spawn');
 const flips=steps.filter(s=>s.kind==='flip'),reveals=steps.filter(s=>s.kind==='reveal');
 assert.equal(steps[0].at,PACK_RIP_MS);
 assert.equal(lift.length,1);assert.ok(lift[0].at>PACK_RIP_MS);
 assert.ok(spawns[0].at>=lift[0].at+LIFT_MS-35&&spawns.at(-1).at<flips[0].at);
 assert.equal(steps.at(-1).kind,'done');assert.ok(steps.at(-1).at<3000);
 for(let i=0;i<pulls.length;i++){
  assert.equal(reveals[i].index,i);assert.equal(reveals[i].tier,pulls[i].r);
  assert.ok(reveals[i].at>flips[i].at&&reveals[i].at<flips[i].at+FLIP_MS);
  if(i)assert.ok(flips[i].at>flips[i-1].at+FLIP_MS);
 }
 assert.deepEqual(openingSteps([pulls[0]]).map(x=>x.kind),['rip','lift','spawn','flip','reveal','done']);
 assert.ok(openingSteps(pulls,{spoken:true}).at(-1).at>steps.at(-1).at);
 assert.deepEqual(openingSteps([]),[]);
});
test('wordless galaxy raster is bundled and exact-device BELLS uses a literal match',()=>{
 const raw=readFileSync(new URL('../assets/packs/galaxy-back.webp',import.meta.url));
 assert.equal(raw.toString('ascii',8,12),'WEBP');
 assert.deepEqual(Object.keys(VOICE_CUES),ROSTER.map(([name])=>name));
 assert.ok(Object.values(VOICE_CUES).every(([at,len])=>at>=0&&len>0&&len<2));
 const local={name:' Bells ',localService:true};
 assert.equal(findBells([{name:'Bell'},{name:'Bells',localService:false},local]),local);
 assert.equal(findBells([{name:'Samantha'},{name:'Bell Nice'}]),null);
});
function harness(){
 let nodesStarted=0,created=0,ctx; const store=new Map(),gains=[],lines=[];
 const param=()=>({value:0,setValueAtTime(){},setTargetAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
 const node=()=>({gain:param(),frequency:param(),playbackRate:param(),Q:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(), connect(){},disconnect(){},start(...args){nodesStarted++;if(args.length===3)lines.push({rate:this.playbackRate.value,args});},stop(){}});
 class AudioContext{
  sampleRate=44100;state='suspended';currentTime=1;destination={};
  constructor(){created++;ctx=this;}
  createGain=()=>{const g=node();gains.push(g);return g;};decodeAudioData=async()=>({});createDynamicsCompressor=node;createOscillator=node;createBufferSource=node;createBiquadFilter=node;
  createBuffer(_,n){return {getChannelData:()=>new Float32Array(n)}}
  async resume(){this.state='running';}
 }
 const host={AudioContext,fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}),document:{hidden:false},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}};
 return {host,gains,lines,started:()=>nodesStarted,created:()=>created,advance:()=>{ctx.currentTime+=1;}};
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

test('sound effects have a louder separate bus and names play at the faster rate',async ()=>{
 const h=harness(),s=createSound(h.host);
 s.cue('seal');await new Promise(resolve=>setImmediate(resolve));
 assert.equal(h.gains[0].gain.value,MIX.master);assert.equal(h.gains[1].gain.value,MIX.effects);
 assert.ok(20*Math.log10(MIX.master*MIX.effects/.62)>8);
 s.announce('Ivory');s.announce('Chapel');
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(h.lines.length,2);assert.equal(h.lines[0].rate,1.37);
 const [a,b]=h.lines.map(x=>x.args);
 assert.ok(Math.abs(b[0]-a[0]-(a[2]/1.37+.030))<1e-7);
 s.set(false);s.announce('Faith');await new Promise(resolve=>setImmediate(resolve));
 assert.equal(h.lines.length,2);
});
test('the installed BELLS voice also uses the faster speed and louder level',()=>{
 const utterances=[],voice={name:'BELLS',localService:true};
 const s=createSound({speechSynthesis:{getVoices:()=>[voice],speak:u=>utterances.push(u)},SpeechSynthesisUtterance:class{constructor(text){this.text=text}}});
 s.announce('Ivory');assert.equal(utterances[0].voice,voice);assert.equal(utterances[0].text,'Ivory');
 assert.equal(utterances[0].rate,1.24);assert.equal(utterances[0].volume,.85);
});
