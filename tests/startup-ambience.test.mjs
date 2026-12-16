import test from 'node:test';
import assert from 'node:assert/strict';
import {createStartupAmbience} from '../dist/startup-ambience.mjs';

function fixture(block=false, ios=false, mixing=true){
 const document=new EventTarget(), clips=[];
 document.hidden=false;
 const host={document,navigator:{userAgent:ios?'iPhone':'Chromium',audioSession:mixing?{}:undefined},Audio:class extends EventTarget{
  constructor(src){super();this.src=src;this.paused=true;this.plays=0;clips.push(this);}
  play(){this.plays++;if(block)return Promise.reject(new Error('Autoplay blocked'));this.paused=false;return Promise.resolve();}
  pause(){this.paused=true;}
 }};
 function gesture(trusted=true){
  const event=new Event('pointerup');
  if(trusted)Object.defineProperty(event,'isTrusted',{value:true});
  document.dispatchEvent(event);
 }
 return {host,clips,gesture,allow(){block=false;},hide(hidden){document.hidden=hidden;document.dispatchEvent(new Event('visibilitychange'));}};
}
test('starts immediately in ambient mode, never loops or restarts after finishing',()=>{
 const f=fixture(false,true);
 createStartupAmbience(f.host);
 const [clip]=f.clips;
 assert.equal(f.host.navigator.audioSession.type,'ambient');
 assert.match(clip.src,/pack-startup\.mp3$/);
 assert.equal(clip.plays,1);
 assert.equal(clip.loop,false);
 f.gesture();assert.equal(clip.plays,1);
 clip.pause();clip.dispatchEvent(new Event('ended'));
 f.gesture();f.hide(true);f.hide(false);
 assert.equal(clip.plays,1);
});
test('when autoplay is blocked, retries on the first trusted interaction',async()=>{
 const f=fixture(true);
 createStartupAmbience(f.host);
 await Promise.resolve();
 const [clip]=f.clips;
 f.allow();f.gesture(false);
 assert.equal(clip.plays,1);
 f.gesture();
 assert.equal(clip.plays,2);
 assert.equal(clip.paused,false);
});
test('follows mute and background visibility without creating another clip',()=>{
 const f=fixture(), hook=createStartupAmbience(f.host,false);
 assert.equal(f.clips.length,0);
 hook.set(true);
 const [clip]=f.clips;
 f.hide(true);assert.equal(clip.paused,true);
 f.hide(false);assert.equal(clip.paused,false);
 hook.set(false);f.gesture();assert.equal(clip.paused,true);
 assert.equal(f.clips.length,1);
});
test('does not risk interrupting music on iOS without an ambient session',()=>{
 const f=fixture(false,true,false);
 createStartupAmbience(f.host);f.gesture();
 assert.equal(f.clips.length,0);
});
