// Deployment bundles the same deterministic combat modules used by the browser.
import {exactRankedGods,scoreOnlineBattle} from '../../../dist/online-ranked.mjs';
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
  if(!uid.test(input?.request)||!exactRankedGods(input?.gods))return reply({error:'Choose three eligible Gods'},400);
  const ids={p_user:user.id,p_request:input.request};
  const job=await rpc('pack_ladder_begin_match',{...ids,p_seed:crypto.getRandomValues(new Uint32Array(1))[0],p_gods:input.gods});
  if(job.wait)return reply({error:'Wait a few seconds before the next ranked match'},429);
  const result=job.result??await rpc('pack_ladder_finish_match',{...ids,p_result:scoreOnlineBattle(job)});
  if(result.stale)return reply({error:'Another device finished a match first. Start a new search.'},409);
  return reply({...result,seed:job.seed,gods:job.gods,elo:job.elo});
 }catch(e){console.error(String(e));return reply({error:'Online Ranked is temporarily unavailable'},503);}
});
