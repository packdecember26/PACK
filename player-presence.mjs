const PING_INTERVAL=120_000, RECENT_ACTIVITY=180_000;
export const PRESENCE_REFRESH=90_000;
const BUCKET_LABELS=Object.freeze({
 just_now:'within 5 minutes',hour:'within the last hour',today:'within the last day',
 yesterday:'1–2 days ago',week:'within the last week',older:'over a week ago'
});
export const presenceBucketLabel=bucket=>typeof bucket==='string'&&Object.hasOwn(BUCKET_LABELS,bucket)?BUCKET_LABELS[bucket]:null;
export function formatPlayerPresence(value){
 if(!value||typeof value.online!=='boolean')return '';
 if(value.online)return '<p class="commander-presence"><strong class="presence-online">Online</strong></p>';
 const seen=presenceBucketLabel(value.last_seen);
 return seen?'<p class="commander-presence"><span>Last online: '+seen+'</span></p>':'';
}
export function presenceController({ping,signedIn,visible,playing=()=>false,now=Date.now}){
 let pending=null,lastPing=-Infinity,recent=now();
 function disconnect(){pending=null;lastPing=-Infinity;recent=now();}
 function activity(){recent=now();}
 async function tick(){
  if(!signedIn()||!visible()||pending)return;
  const at=now();
  if((at-recent>RECENT_ACTIVITY&&!playing())||at-lastPing<PING_INTERVAL)return;
  lastPing=at;
  const claim={};pending=claim;
  try{await ping();}catch{}finally{if(pending===claim)pending=null;}
 }
 return {activity,tick,disconnect};
}
