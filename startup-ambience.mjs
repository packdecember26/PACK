const source = new URL('./assets/audio/pack-startup.mp3', import.meta.url).href;

// Opt out on older iOS releases if we can't request mixing with other apps.
function canMix(host){
 const nav=host.navigator;
 const ios=/iPhone|iPad|iPod/i.test(nav?.userAgent??'') ||
  (nav?.platform==='MacIntel'&&nav.maxTouchPoints>1);
 try{
  const session=nav?.audioSession;
  if(session){session.type='ambient';return session.type==='ambient'||!ios;}
 }catch{}
 return !ios;
}

export function createStartupAmbience(host=globalThis, enabled=true){
 const doc=host.document;
 let audio, finished=false;
 const events=['pointerup','click','keydown'];
 function unbind(){
  for(const type of events)doc?.removeEventListener(type,gesture,true);
  doc?.removeEventListener('visibilitychange',visibility);
 }
 function finish(){finished=true;unbind();}
 function resume(){
  if(!enabled||finished||doc?.hidden||!host.Audio)return;
  if(!audio){
   if(!canMix(host)){finish();return;}
   audio=new host.Audio(source);
   audio.preload='auto';
   audio.loop=false;
   audio.addEventListener('ended',finish,{once:true});
   audio.addEventListener('error',finish,{once:true});
  }
  if(!audio.paused)return;
  try{audio.play()?.catch(()=>{});}catch{}
 }
 function pause(){if(audio&&!audio.paused)audio.pause();}
 function gesture(e){if(e.isTrusted)resume();}
 function visibility(){if(doc.hidden)pause();else resume();}
 if(doc&&host.Audio){
  for(const type of events)doc.addEventListener(type,gesture,true);
  doc.addEventListener('visibilitychange',visibility);
  resume();
 }
 return {set(value){enabled=!!value;if(enabled)resume();else pause();}};
}
