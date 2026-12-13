import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openingSteps,PACK_RIP_MS,LIFT_MS,FLIP_MS,REVEAL_GAP_MS,FACE_AT_MS} from '../opening.mjs';
import {createSound,MIX} from '../sound.mjs';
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
 for(let i=1;i<reveals.length;i++)assert.equal(reveals[i].at-reveals[i-1].at,REVEAL_GAP_MS);
 assert.deepEqual(openingSteps([]),[]);
});
test('wordless galaxy raster and all fast original voice clips are bundled',()=>{
 const raw=readFileSync(new URL('../assets/packs/galaxy-back.webp',import.meta.url));
 assert.equal(raw.toString('ascii',8,12),'WEBP');
 assert.deepEqual(Object.keys(VOICE_CUES),ROSTER.map(([name])=>name));
 assert.ok(Object.values(VOICE_CUES).every(([at,len])=>at>=0&&len>0&&len<2));
 const sprite=readFileSync(new URL('../assets/audio/bells-original-fast.mp3',import.meta.url));
 assert.equal(sprite.toString('ascii',0,3),'ID3');
 assert.ok(Object.values(VOICE_CUES).every(([,duration])=>duration*1000+20<REVEAL_GAP_MS));
 assert.ok(FACE_AT_MS<FLIP_MS/2);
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

test('voice preloads, starts with the reveal, and does not pile up late clips',async ()=>{
 const h=harness(),s=createSound(h.host);
 s.setBackup(true);s.cue('seal');await s.warmVoice();
 assert.equal(h.gains[0].gain.value,MIX.master);assert.equal(h.gains[1].gain.value,MIX.effects);
 assert.ok(20*Math.log10(MIX.master*MIX.effects/.62)>8);
 await s.announce('Ivory',{sync:true});
 await s.announce('Chapel',{sync:true});
 assert.equal(h.lines.length,1);
 assert.deepEqual(h.lines[0].args,[1.008,...VOICE_CUES.Ivory]);
 h.advance();await s.announce('Chapel',{sync:true});assert.deepEqual(h.lines[1].args,[2.008,...VOICE_CUES.Chapel]);
 s.set(false);await s.announce('Faith');assert.equal(h.lines.length,2);
});
test('the reduced-motion batch reads names in sequence without overlap', async ()=>{
 const h=harness(),s=createSound(h.host);s.setBackup(true);s.cue('seal');await s.warmVoice();
 await Promise.all(['Greyblade','Chapel','Faith'].map(name=>s.announce(name)));
 const [a,b,c]=h.lines.map(x=>x.args);
 assert.ok(b[0]>a[0]+a[2]&&c[0]>b[0]+b[2]);
});
test('exact local BELLS takes precedence; words stay fast at full native volume',async()=>{
 const {findBells}=await import('../sound.mjs'),exact={name:' Bells ',localService:true};
 assert.equal(findBells([{name:'Bell'},{name:'BELLS',localService:false},exact]),exact);
 const events=[],h=harness();
 h.host.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 h.host.speechSynthesis={getVoices:()=>[exact],speak:u=>events.push(u),cancel:()=>events.push('cancel')};
 const s=createSound(h.host);s.cue('seal');s.primeVoice();await s.warmVoice();
 await s.announce('Faith',{sync:true});await s.announce('Chapel',{sync:true});
 assert.deepEqual(events.map(e=>e?.text??e),['Bells','cancel','Faith','cancel','Chapel']);
 assert.equal(events[2].voice,exact);assert.equal(events[2].volume,1);
 assert.equal(events[2].rate,1.95);assert.equal(h.lines.length,0);
 assert.ok(MIX.voice>=1.8&&MIX.duck<MIX.effects*.5);
});
test('recognizes the dedicated Apple voice ID, not unrelated similarly named voices',async()=>{
 const {findBells}=await import('../sound.mjs');
 const apple={name:'Cloche',voiceURI:'com.apple.speech.synthesis.voice.Bells',localService:true};
 const alias={name:'Bells',voiceURI:'another.app.bells',localService:true};
 assert.equal(findBells([alias,apple]),apple);
 assert.equal(findBells([{name:'Bells and whistles',voiceURI:'com.apple.other.Bells'}]),null);
 assert.equal(findBells([{...apple,localService:false}]),null);
});
test('no substitute plays or downloads unless the player opts in',async()=>{
 const h=harness();let requests=0;
 const fetch=h.host.fetch;h.host.fetch=(...args)=>{requests++;return fetch(...args)};
 const s=createSound(h.host);s.cue('seal');await s.warmVoice();
 await s.announce('Faith',{sync:true});assert.equal(h.lines.length,0);assert.equal(requests,0);
 s.setBackup(true);await s.testVoice();assert.equal(requests,1);assert.equal(h.lines.length,1);
 assert.equal(createSound(h.host).backupEnabled,true);
 s.setBackup(false);await s.announce('Chapel',{sync:true});assert.equal(h.lines.length,1);
});
test('a native speech failure is reported without silently substituting the backup',async()=>{
 const h=harness(),voice={name:'Bells',localService:true};let line,updates=0;
 h.host.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 h.host.speechSynthesis={getVoices:()=>[voice],speak:u=>{line=u;},cancel(){}};
 const s=createSound(h.host,()=>{updates++;});s.cue('seal');
 s.announce('Faith',{sync:true});assert.equal(s.hasBells,true);
 line.onerror({error:'synthesis-failed'});await new Promise(r=>setImmediate(r));
 assert.equal(updates,1);assert.equal(s.hasBells,false);assert.equal(h.lines.length,0);
 s.testVoice();assert.equal(s.hasBells,true);assert.equal(line.text,'Eclipse');
});
