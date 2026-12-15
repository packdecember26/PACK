import Stripe from 'npm:stripe@23.2.0';
import {createClient} from 'npm:@supabase/supabase-js@2.98.0';

const env=(key:string)=>Deno.env.get(key)||'';
const prices=new Map([[100,99],[600,499],[1300,999],[3750,2499],[8500,4999],[20000,9999]]);
const destinations=new Map([
 ['https://packdecember26.github.io','https://packdecember26.github.io/PACK/'],
 ['https://pack-first-voyage.qj6tfr8n94.chatgpt.site','https://pack-first-voyage.qj6tfr8n94.chatgpt.site/']
]);
const key=env('PACK_STRIPE_KEY'),secret=env('PACK_STRIPE_WEBHOOK_SECRET'),requested=env('PACK_STRIPE_MODE');
const mode=key.match(/^[rs]k_(test|live)_/)?.[1]===requested&&secret.startsWith('whsec_')?requested:'disabled';
const stripe=mode==='disabled'?null:new Stripe(key,{apiVersion:'2026-11-18.endive',httpClient:Stripe.createFetchHttpClient()});
const supa=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'),{auth:{autoRefreshToken:false,persistSession:false}});
const scope='pack-clean-v1';
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

async function fulfill(s:Stripe.Checkout.Session,expected?:string){
 const uid=s.metadata?.pack_uid,bundle=Number(s.metadata?.pack_bundle);
 if(s.metadata?.pack_scope!==scope||!uid||!uuid.test(uid)||s.client_reference_id!==uid||(expected&&uid!==expected)||
    s.livemode!==(mode==='live')||s.mode!=='payment'||s.currency!=='usd'||!prices.has(bundle)||s.amount_total!==prices.get(bundle))return null;
 if(s.status!=='complete'||s.payment_status!=='paid')return {paid:false,credited:false,pending:true};
 // Sandbox Checkout must not mint real paid Gems.
 if(mode!=='live')return {paid:true,credited:false,bundle};
 const {data,error}=await supa.rpc('pack_gem_credit',{p_uid:uid,p_session_id:s.id,p_bundle:bundle});
 if(error)throw Error('Gem credit failed');
 return {paid:true,credited:true,bundle,balance:data};
}

Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'';
 const cors:Record<string,string>={'Vary':'Origin','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS'};
 if(destinations.has(origin))cors['Access-Control-Allow-Origin']=origin;
 const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json','Cache-Control':'no-store'}});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method!=='POST')return reply({error:'Method unavailable'},405);
 const signature=req.headers.get('stripe-signature');
 if(signature){
  if(!stripe)return reply({error:'Checkout unavailable'},503);
  let event:Stripe.Event;
  try{event=await stripe.webhooks.constructEventAsync(await req.text(),signature,secret,undefined,Stripe.createSubtleCryptoProvider());}
  catch{return reply({error:'Invalid signature'},400);}
  if(!['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type))return reply({received:true});
  const session=event.data.object as Stripe.Checkout.Session;
  if(session.metadata?.pack_scope!==scope)return reply({received:true});
  try{return await fulfill(session)?reply({received:true}):reply({error:'Invalid PACK session'},400);}
  catch{return reply({error:'Temporary credit failure'},503);}
 }
 const target=destinations.get(origin);
 if(!target)return reply({error:'Origin unavailable'},403);
 const bearer=req.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1];
 if(!bearer)return reply({error:'Sign in to PACK'},401);
 const {data:{user},error}=await supa.auth.getUser(bearer);
 if(error||!user)return reply({error:'Sign in to PACK'},401);
 if(!user.email_confirmed_at||user.is_anonymous)return reply({error:'Verify your email first'},403);
 let body;
 try{body=await req.json();}catch{return reply({error:'Invalid request'},400);}
 if(!body||typeof body!=='object')return reply({error:'Invalid request'},400);
 if(body.action==='status')return reply({mode});
 if(!stripe)return reply({error:'Gem checkout is not enabled'},503);
 try{
  if(body.action==='checkout'){
   const bundle=Number(body.bundle),cents=prices.get(bundle);
   if(!cents)return reply({error:'Unknown Gem bundle'},400);
   const session=await stripe.checkout.sessions.create({
    mode:'payment',integration_identifier:'pack-gems-qwrtpsdn',
    client_reference_id:user.id,customer_email:user.email,
    success_url:target+'?pack_gem_session={CHECKOUT_SESSION_ID}',cancel_url:target+'?pack_gems=cancel',
    adaptive_pricing:{enabled:false},
    line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:cents,product_data:{name:bundle.toLocaleString('en-US')+' PACK Gems'}}}],
    metadata:{pack_scope:scope,pack_uid:user.id,pack_bundle:String(bundle)}
   });
   if(!session.url)return reply({error:'Checkout unavailable'},503);
   return reply({url:session.url,mode});
  }
  if(body.action==='refresh'){
   const id=body.sessionId;
   if(typeof id!=='string'||id.length>255||!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id))return reply({error:'Invalid checkout'},400);
   const result=await fulfill(await stripe.checkout.sessions.retrieve(id),user.id);
   return result?reply(result):reply({error:'Checkout not found'},404);
  }
  return reply({error:'Unknown checkout action'},400);
 }catch{return reply({error:'Checkout is temporarily unavailable'},503);}
});
