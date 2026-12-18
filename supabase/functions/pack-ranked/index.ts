// Deployment bundles the same deterministic combat modules used by the browser.
import {DEPLOYED_RANKED_VERSION,RANKED_CURRENT_VERSION,RANKED_HIGH_SIGNATURES_VERSION,exactRankedGods,exactDeployedRankedLineup,sameDeployedRankedLineup,onlineLoadoutFromSave,onlineGearSnapshot,scoreOnlineBattle} from '../../../online-ranked.mjs';
const url=Deno.env.get('SUPABASE_URL')!;
const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const publicKey=Deno.env.get('SUPABASE_ANON_KEY')!;
const origins=new Set(['https://packdecember26.github.io','https://pack-first-voyage.qj6tfr8n94.chatgpt.site']);
const uid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const rpc=async(name:string,body:unknown)=>{
 const r=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!r.ok)throw Error('Ranked database call failed: '+name+' '+r.status);
 return r.json();
};
Deno.serve(async req=>{
 const origin=req.headers.get('origin');
 const cors={
  ...(origin&&origins.has(origin)?{'Access-Control-Allow-Origin':origin}:{}),
  'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store',Vary:'Origin'
 };
 const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:cors});
 if(origin&&!origins.has(origin))return reply({error:'This origin is not a PACK playtest'},403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method!=='POST')return reply({error:'POST required'},405);
 const auth=req.headers.get('authorization');
 if(!auth?.startsWith('Bearer '))return reply({error:'Sign in to play'},401);
 try{
  const who=await fetch(url+'/auth/v1/user',{headers:{apikey:publicKey,Authorization:auth}});
  if(!who.ok)return reply({error:'Sign in again to play'},401);
  const user=await who.json();
  if(!uid.test(user.id)||!user.email_confirmed_at||user.is_anonymous)return reply({error:'Verify your email first'},403);
  if(Number(req.headers.get('content-length')??0)>1024)return reply({error:'Request too large'},413);
  const raw=await req.text();if(raw.length>1024)return reply({error:'Request too large'},413);
  let input;try{input=JSON.parse(raw);}catch{return reply({error:'Invalid match request'},400);}
  const version=input?.loadoutVersion??0;
  if(!Number.isInteger(version)||version<0||version>RANKED_CURRENT_VERSION)return reply({error:'Refresh PACK before starting Ranked.'},400);
  const exact=version>=DEPLOYED_RANKED_VERSION;
  if(!uid.test(input?.request)||(exact?!exactDeployedRankedLineup(input?.lineup,version):!exactRankedGods(input?.gods)))return reply({error:'Choose one to three eligible Gods'},400);
  const ids={p_user:user.id,p_request:input.request}, p_seed=crypto.getRandomValues(new Uint32Array(1))[0];
  let gods=input.gods,gear=null,lineup=null;
  if(version){
   const save=await fetch(url+'/rest/v1/rpc/pack_read_save',{method:'POST',headers:{apikey:publicKey,Authorization:auth,'Content-Type':'application/json'},body:'{}'});
   if(!save.ok)throw Error('Could not read own Ranked loadout');
   const saved=onlineLoadoutFromSave((await save.json()).state,version);
   if(exact?!sameDeployedRankedLineup(saved.lineup,input.lineup,version):!exactRankedGods(saved.gods)||JSON.stringify(saved.gods)!==JSON.stringify(input.gods))return reply({error:'Save your deployed squad before starting Ranked.'},412);
   gods=saved.gods;lineup=saved.lineup??null;
   gear=onlineGearSnapshot(gods,saved.gear,version).map(list=>list.map(({slug,lv,r})=>({slug,lv,r})));
  }
  const job=await rpc('pack_ladder_begin_snapshot_match',{...ids,p_seed,p_gods:gods,p_gear:gear,p_lineup:lineup,p_version:version});
  if(job.upgradeRequired)return reply({error:'Refresh PACK to play the updated Ranked ladder.'},409);
  if(job.wait)return reply({error:'Wait a few seconds before the next ranked match'},429);
  if(job.incompatible||job.result?.stale)return reply({error:'That match is no longer available. Start a new search.'},409);
  if(job.receiptOnly)return reply({...job.result,receiptOnly:true,loadoutVersion:version});
  if(exact&&!sameDeployedRankedLineup(job.lineup,input.lineup,version))return reply({error:'Your squad changed. Start a new search.'},409);
  if(version===1&&Array.isArray(job.gear)&&onlineGearSnapshot(job.gods,job.gear,1).some((list,i)=>list.length!==job.gear[i].length))return reply({error:'This match needs the newer PACK version. Refresh PACK.'},409);
  let result=job.result;
  if(!result){
   const computed=scoreOnlineBattle({...job,loadoutVersion:version});
   if(version>=RANKED_HIGH_SIGNATURES_VERSION){
    const finish=await rpc('pack_ladder_finish_match_once',{...ids,p_result:computed});
    result=finish.result;
    if(!result.stale&&finish.receiptOnly)return reply({...result,receiptOnly:true,loadoutVersion:version});
   }else result=await rpc('pack_ladder_finish_match',{...ids,p_result:computed});
  }
  if(result.stale)return reply({error:'Another device finished a match first. Start a new search.'},409);
  return reply({...result,seed:job.seed,gods:job.gods,gear:job.gear??null,elo:job.elo,lineup:job.lineup??null,loadoutVersion:version});
 }catch(e){console.error(String(e));return reply({error:'Online Ranked is temporarily unavailable'},503);}
});
