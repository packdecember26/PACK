import test from 'node:test';
import assert from 'node:assert/strict';
import {createSound} from '../sound.mjs';

function harness(){
 const notes=[],filters=[],starts=[];
 const param=(writes=[])=>({value:0,setValueAtTime:(...args)=>writes.push(args),exponentialRampToValueAtTime:(...args)=>writes.push(args),linearRampToValueAtTime(){},setTargetAtTime(){}});
 const node=()=>({connect(){},disconnect(){},stop(){},start:(t)=>starts.push(t)});
 class AudioContext{
  state='running';currentTime=1;sampleRate=48000;destination={};
  createGain(){return {...node(),gain:param()};}
  createDynamicsCompressor(){return {...node(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()};}
  createBuffer(){return {getChannelData:()=>new Float32Array(128)};}
  createOscillator(){const writes=[];notes.push(writes);return {...node(),frequency:param(writes)};}
  createBiquadFilter(){const writes=[];filters.push(writes);return {...node(),frequency:param(writes),Q:param()};}
  createBufferSource(){return node();}
 }
 const host={AudioContext,document:{hidden:false},localStorage:{getItem:()=>null,setItem(){}}};
 return {host,notes,filters,starts};
}
test('console menu cues use distinct pitch sweeps and stay under 200ms',()=>{
 for(const [event,up,layers] of [['menu-open',true,4],['menu-close',false,2],['menu-select',true,3]]){
  const h=harness(),a=createSound(h.host);a.cue(event);
  assert.equal(h.notes.length,layers);
  assert.equal(h.notes[0][1][0]>h.notes[0][0][0],up);
  assert.ok(h.notes.flat().every(([,t])=>t<1.20));
  assert.equal(h.filters.length,event==='menu-select'?0:1);
  const count=h.starts.length;a.cue(event);assert.equal(h.starts.length,count);
 }
});
test('menu cues honor mute and visibility',()=>{
 const h=harness(),a=createSound(h.host);a.set(false);a.cue('menu-open');
 h.host.document.hidden=true;a.set(true);a.cue('menu-close');assert.equal(h.starts.length,0);
 h.host.document.hidden=false;a.cue('menu-select');assert.equal(h.notes.length,3);
});
test('game terminal uses varied sounds and throttles only rapid wire steps',()=>{
 const h=harness(),a=createSound(h.host);
 for(const event of ['hack-open','hack-pin','hack-zip','hack-powered','hack-solved','hack-cache','hack-reset','hack-blocked','hack-close']){
  const count=h.starts.length;a.cue(event,2);assert.ok(h.starts.length>count,event);
  if(event==='hack-zip'){const n=h.starts.length;a.cue('hack-retract',2);assert.equal(h.starts.length,n);}
 }
 const count=h.starts.length;a.set(false);a.cue('hack-powered');assert.equal(h.starts.length,count);
});
