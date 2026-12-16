const PING_INTERVAL=120_000, RECENT_ACTIVITY=180_000;
export const PRESENCE_REFRESH=90_000;
const BUCKET_LABELS=Object.freeze({
 just_now:'Within 5 minutes',hour:'Within the last hour',today:'Within the last day',
 yesterday:'1–2 days ago',week:'Within the last week',older:'Over a week ago'
});
export const presenceBucketLabel=bucket=>Object.hasOwn(BUCKET_LABELS,bucket)?BUCKET_LABELS[bucket]:null;
export function formatPlayerPresence(value){
 if(!value||typeof value.online!=='boolean')return '';
 const seen=presenceBucketLabel(value.last_seen),login=presenceBucketLabel(value.last_login);
 return '<p class="commander-presence"><strong'+(value.online?' class="presence-online"':'')+'>'+
  (value.online?'Online':'Offline')+'</strong>'+(!value.online&&typeof seen==='string'?'<span>Last seen: '+seen+'</span>':'')+
  (typeof login==='string'?'<span>Last login: '+login+'</span>':'')+'</p>';
}
export function presenceController({preferences,set,ping,signedIn,visible,playing=()=>false,now=Date.now,update=()=>{}}){
 let sharing=null,busy=false,pinging=false,lastPing=-Infinity,recent=now(),generation=0,notice='';
 const state=()=>({sharing,busy,notice});
 function disconnect(){generation++;sharing=null;busy=false;lastPing=-Infinity;notice='';update(state());}
 function activity(){recent=now();}
 async function tick(){
  if(!signedIn()||!visible()||sharing!==true||busy||pinging)return;
  if((now()-recent>RECENT_ACTIVITY&&!playing())||now()-lastPing<PING_INTERVAL)return;
  lastPing=now();pinging=true;
  // A false response can be a server debounce or a change in sharing on another device.
  // The server won't record an opted-out player's activity.
  try{await ping();}catch{}finally{pinging=false;}
 }
 async function request(change){
  if(!signedIn()||busy)return;
  const gen=generation;
  busy=true;notice='';update(state());
  try{
   const result=await (change===undefined?preferences():set(change));
   if(gen!==generation||!signedIn())return;
   if(typeof result?.sharing!=='boolean')throw Error('Invalid activity setting');
   sharing=result.sharing;
  }catch{
   if(gen!==generation)return;
   sharing=null;notice='Could not verify your activity setting. Try again.';
  }finally{
   if(gen===generation){busy=false;update(state());void tick();}
  }
 }
 return {state,connect:()=>request(),toggle:()=>request(sharing===null?undefined:!sharing),activity,tick,disconnect};
}
