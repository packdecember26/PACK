import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openingSteps,PACK_RIP_MS,LIFT_MS,FLIP_MS,REVEAL_GAP_MS,FACE_AT_MS} from '../opening.mjs';
import {createSound,MIX} from '../sound.mjs';
test('a single vertical lift precedes face-down appearances and sequential reveals',()=>{
 const pulls=Object.freeze([Object.freeze({r:4}),Object.freeze({r:0}),Object.freeze({r:2})]);
 const steps=openingSteps(pulls),lift=steps.filter(s=>s.kind==='lift'),spawns=steps.filter(s=>s.kind==='spawn');
 const flips=steps.filter(s=>s.kind==='flip'),reveals=steps.filter(s=>s.kind==='reveal');
 assert.equal(steps[0].at,PACK_RIP_MS);
 assert.equal(lift.length,1);assert.ok(lift[0].at>PACK_RIP_MS);
 assert.ok(spawns[0].at>=lift[0].at+LIFT_MS-35&&spawns.at(-1).at<flips[0].at);
 assert.equal(steps.at(-1).kind,'done');assert.ok(steps.at(-1).at<3800);assert.ok(flips[0].at-spawns.at(-1).at>=550);
 for(let i=0;i<pulls.length;i++){
  assert.equal(reveals[i].index,i);assert.equal(reveals[i].tier,pulls[i].r);
  assert.ok(reveals[i].at>flips[i].at&&reveals[i].at<flips[i].at+FLIP_MS);
  if(i)assert.ok(flips[i].at>flips[i-1].at+FLIP_MS);
 }
 assert.deepEqual(openingSteps([pulls[0]]).map(x=>x.kind),['rip','lift','spawn','flip','reveal','done']);
 for(let i=1;i<reveals.length;i++)assert.equal(reveals[i].at-reveals[i-1].at,REVEAL_GAP_MS);
 assert.deepEqual(openingSteps([]),[]);
});
test('worn card back remains bundled',()=>{
 const raw=readFileSync(new URL('../assets/fate-card-back.webp',import.meta.url));
 assert.equal(raw.toString('ascii',8,12),'WEBP');
 assert.ok(FACE_AT_MS<FLIP_MS/2);
});
function harness(){
 let nodesStarted=0,created=0,ctx; const store=new Map(),gains=[],lines=[];
 const param=()=>({value:0,setValueAtTime(){},targets:[],setTargetAtTime(n){this.targets.push(n);},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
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

test('exact local BELLS takes precedence; words stay fast at full native volume',async()=>{
 const {findBells}=await import('../sound.mjs'),exact={name:' Bells ',localService:true};
 assert.equal(findBells([{name:'Bell'},{name:'BELLS',localService:false},exact]),exact);
 const events=[],h=harness();
 h.host.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 h.host.speechSynthesis={getVoices:()=>[exact],speak:u=>events.push(u),cancel:()=>events.push('cancel')};
 const s=createSound(h.host);s.setVoice(true);s.cue('seal');s.primeVoice();
 await s.announce('Faith',{sync:true});await s.announce('Chapel',{sync:true});
 assert.deepEqual(events.map(e=>e?.text??e),['Bells','cancel','Faith','cancel','Chapel']);
 assert.equal(events[2].voice,exact);assert.equal(events[2].volume,1);
 assert.equal(events[2].rate,1.95);assert.equal(h.lines.length,0);
 assert.equal(h.gains[1].gain.value,MIX.effects);
 assert.deepEqual(h.gains[1].gain.targets,[]); // Bells never turns down the reveal effect bus.
});
test('recognizes the dedicated Apple voice ID, not unrelated similarly named voices',async()=>{
 const {findBells}=await import('../sound.mjs');
 const apple={name:'Cloche',voiceURI:'com.apple.speech.synthesis.voice.Bells',localService:true};
 const alias={name:'Bells',voiceURI:'another.app.bells',localService:true};
 assert.equal(findBells([alias,apple]),apple);
 assert.equal(findBells([{name:'Bells and whistles',voiceURI:'com.apple.other.Bells'}]),null);
 assert.equal(findBells([{...apple,localService:false}]),null);
});
test('no substitute plays or downloads, even with the old backup setting saved',()=>{
 const h=harness();let requests=0;h.host.fetch=()=>requests++;
 h.host.localStorage.setItem('pack-announcer-backup','1');
 const s=createSound(h.host);s.cue('seal');s.primeVoice();s.announce('Faith',{sync:true});
 assert.equal(h.lines.length,0);assert.equal(requests,0);
});
test('a native speech failure is reported without silently substituting the backup',async()=>{
 const h=harness(),voice={name:'Bells',localService:true};let line,updates=0;
 h.host.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 h.host.speechSynthesis={getVoices:()=>[voice],speak:u=>{line=u;},cancel(){}};
 const s=createSound(h.host,()=>{updates++;});s.setVoice(true);s.cue('seal');
 s.announce('Faith',{sync:true});assert.equal(s.hasBells,true);
 line.onerror({error:'synthesis-failed'});await new Promise(r=>setImmediate(r));
 assert.equal(updates,1);assert.equal(s.hasBells,false);assert.equal(h.lines.length,0);
 s.announce('Eclipse');assert.equal(line.text,'Faith');
});

test('Therian roar uses the effects bus and respects mute and background tabs',async()=>{
 const h=harness(),s=createSound(h.host);
 s.cue('seal');await Promise.resolve();
 const before=h.started();s.play('therian-roar');assert.ok(h.started()>before+3);
 const after=h.started();s.set(false);s.play('therian-roar');assert.equal(h.started(),after);
 s.set(true);h.host.document.hidden=true;s.play('therian-roar');assert.equal(h.started(),after);
});

test('Bells defaults off and stays opt-in without muting effects',()=>{
 const h=harness(),said=[];
 h.host.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 h.host.speechSynthesis={getVoices:()=>[{name:'Bells',localService:true}],speak:u=>said.push(u.text),cancel(){}};
 const first=createSound(h.host);assert.equal(first.voiceEnabled,false);assert.equal(first.enabled,true);
 first.primeVoice();first.announce('Faith');assert.deepEqual(said,[]);
 first.setVoice(true);const next=createSound(h.host);assert.equal(next.voiceEnabled,true);
 next.announce('Faith');assert.deepEqual(said,['Faith']);next.setVoice(false);
 assert.equal(createSound(h.host).voiceEnabled,false);
});
