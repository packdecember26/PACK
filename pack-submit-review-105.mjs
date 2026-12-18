import { createPrivateKey, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const origin='https://api.appstoreconnect.apple.com';
const bundle='com.verrevalox.pack', number='105', marketingVersion='1.0';
const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url');

// Codemagic API credentials may be supplied as @file: references.
function resolveCredential(raw){
 if(!raw)return '';
 const value=raw.trim();
 if(value.startsWith('@file:'))return readFileSync(resolve(value.slice(6)),'utf8').trim();
 if(value.startsWith('/')&&value.endsWith('.p8'))return readFileSync(value,'utf8').trim();
 return value;
}
export function appleSigningKey(raw){
 try{
  const key=resolveCredential(raw).replaceAll('\\n','\n');
  const pem=key.includes('-----BEGIN')?key:Buffer.from(key,'base64');
  const parsed=typeof pem==='string'?createPrivateKey(pem):
     (pem.toString('utf8').startsWith('-----BEGIN')?createPrivateKey(pem):createPrivateKey({key:pem,format:'der',type:'pkcs8'}));
  if(parsed.asymmetricKeyType!=='ec'||parsed.asymmetricKeyDetails?.namedCurve!=='prime256v1')throw Error();
  return parsed;
 }catch{throw new Error('Could not read the Apple integration signing key as a P-256 key');}
}
function token(){
 const kid=resolveCredential(process.env.APP_STORE_CONNECT_KEY_IDENTIFIER);
 const iss=resolveCredential(process.env.APP_STORE_CONNECT_ISSUER_ID);
 const raw=process.env.APP_STORE_CONNECT_PRIVATE_KEY;
 if(!kid||!iss||!raw) throw new Error('Apple publishing integration credentials unavailable');
 const now=Math.floor(Date.now()/1000);
 const input=encode({alg:'ES256',kid,typ:'JWT'})+'.'+encode({iss,iat:now,exp:now+300,aud:'appstoreconnect-v1'});
 return input+'.'+sign('sha256',Buffer.from(input),{key:appleSigningKey(raw),dsaEncoding:'ieee-p1363'}).toString('base64url');
}

async function main(){
 const authorization='Bearer '+token();
 async function request(path,payload,method=payload?'POST':'GET'){
  const url=new URL(path,origin);
  if(url.origin!==origin||!url.pathname.startsWith('/v1/'))throw new Error('Refused unexpected API destination');
  const response=await fetch(url,{method,headers:{Authorization:authorization,...(payload?{'Content-Type':'application/json'}:{})},body:payload?JSON.stringify(payload):undefined,signal:AbortSignal.timeout(18000),redirect:'error'});
  if(!response.ok){
   const err=await response.json().catch(()=>null);
   const code=err?.errors?.[0]?.code;
   throw new Error('Apple API '+response.status+(/^[A-Z0-9_.-]+$/.test(code??'')?' '+code:'')+' at '+url.pathname.replace(/\b[\da-f]{8}-[\da-f-]{27}\b/gi,'[id]'));
  }
  return response.status===204?{}:await response.json();
 }
 async function list(path){
  const all=[];
  for(let page=0;path&&page<35;page++){
   const response=await request(path);
   if(!Array.isArray(response.data))throw new Error('Unexpected Apple list response');
   all.push(...response.data);
   path=response.links?.next;
  }
  if(path)throw new Error('Apple response exceeded the expected page limit');
  return all;
 }
 const records=await list('/v1/apps?filter%5BbundleId%5D='+encodeURIComponent(bundle));
 const record=records.find(a=>a.id==='6845878617'&&a.attributes?.bundleId===bundle);
 if(records.length!==1||!record)throw new Error('Could not verify exactly one PACK app record');

 const versions=await list('/v1/apps/'+record.id+'/appStoreVersions?filter%5Bplatform%5D=IOS&filter%5BversionString%5D=1.0');
 if(versions.length!==1)throw Error('PACK iOS 1.0 is not unique');
 const v=versions[0], status=v.attributes?.appVersionState??v.attributes?.appStoreState;
 const b=(await request('/v1/appStoreVersions/'+encodeURIComponent(v.id)+'/build')).data;
 if(b?.attributes?.version!=='105'||b.attributes.expired||b.attributes.processingState!=='VALID')throw Error('Refused unexpected selected build');
 if(!['REJECTED','PREPARE_FOR_SUBMISSION','METADATA_REJECTED','DEVELOPER_REJECTED','READY_FOR_REVIEW'].includes(status))throw Error('Unexpected version state: '+status);
 const d=(await request('/v1/appStoreVersions/'+encodeURIComponent(v.id)+'/appStoreReviewDetail')).data;
 if(d?.type!=='appStoreReviewDetails'||!d.id)throw Error('Review details not found');

 const uid='fda5e83e-012e-4b9c-8204-249c37cbe33e';
 const demo='pack.december26+appreview105@gmail.com';
 const password=process.env.PACK_APP_REVIEW_PASSWORD;
 if(!password||password.length<24)throw Error('Missing dedicated reviewer secret');
 const name='PACK-build-105-App-Review.mp4', aid='f4bb01a7-bfcd-4a42-b0bd-58b72904f809';
 const asset=(await request('/v1/appStoreReviewAttachments/'+aid)).data;
 if(asset?.attributes?.fileName!==name||asset.attributes.fileSize!==2642898||asset.attributes.sourceFileChecksum!=='eac2b81b2dad84233d69cecda753a1b9'||asset.attributes.assetDeliveryState?.state!=='COMPLETE')throw Error('Review video not verified');
 const video=(await list('/v1/appStoreReviewDetails/'+encodeURIComponent(d.id)+'/appStoreReviewAttachments')).some(a=>a.id===aid);
 if(!video)throw Error('Review recording does not belong to selected draft');
 const auth=await fetch('https://pxywxgvmuxbbpztgdotk.supabase.co/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:'sb_publishable_JSWzWhDURdJj9nOieym8lA_zBEJf59y','Content-Type':'application/json'},body:JSON.stringify({email:demo,password}),signal:AbortSignal.timeout(12000),redirect:'error'});
 if(!auth.ok||(await auth.json()).user?.id!==uid)throw Error('Dedicated game demo account failed to sign in');
 if(!d.attributes?.contactEmail||!d.attributes?.contactPhone)throw Error('Missing App Review contact');
 const notes=[
  'PACK 1.0 (105) is a free science-fiction card collection and auto-battle game. A game account is used for cloud saves, online Ranked play, and the leaderboard. The app uses Supabase for authentication and online game services.',
  'The attached PACK-build-105-App-Review.mp4 was recorded on a physical iPhone. It shows account creation and email verification, opening a pack, Ranked gameplay, signing in, and permanent account deletion. Private details and unrelated wait time were edited out.',
  'To play: use the dedicated demo login in App Review Information. Open Packs to claim the free starter squad or open a Standard Pack with earned Units, then choose Battle. For a deletion test, please use a separate disposable account rather than the demo login. Network > Delete Account requires the game password and permanently removes the game account.',
  'Build 105 does not offer real-money purchases or external payment checkout in the iOS app. The leaderboard can display a public commander name, squad, and guild; you can use Anonymous Commander. PACK’s game features do not change by region in this build. Generative AI assisted development, including artwork, code, and some text; the creator leads the design and art direction.'
 ].join('\n\n');
 const dp='/v1/appStoreReviewDetails/'+encodeURIComponent(d.id);
 const changes={data:{type:'appStoreReviewDetails',id:d.id,attributes:{demoAccountRequired:true,demoAccountName:demo,demoAccountPassword:password,notes}}};
 await request(dp,changes,'PATCH');
 const confirm=(await request(dp)).data?.attributes;
 if(confirm?.demoAccountName!==demo||!confirm.demoAccountPassword||confirm.notes!==notes)throw Error('Apple did not verify the updated reviewer access and notes');
 console.log('PACK REVIEW MATERIALS '+JSON.stringify({recording:'COMPLETE',demo:'working',notes:'verified',selectedBuild:105}));
 const root='/v1/apps/'+record.id;
 const history=await list(root+'/reviewSubmissions?filter%5Bplatform%5D=IOS&limit=20');
 const candidates=history.filter(s=>['UNRESOLVED_ISSUES','READY_FOR_REVIEW','WAITING_FOR_REVIEW','IN_REVIEW'].includes(s.attributes?.state));
 if(candidates.length!==1)throw Error('Could not safely identify one active iOS submission: '+candidates.length);
 const sub=candidates[0], sr='/v1/reviewSubmissions/'+encodeURIComponent(sub.id), items=await list(sr+'/items?include=appStoreVersion');
 if(items.length!==1)throw Error('Refused to submit a review with additional items: '+items.length);
 const item=items[0], itemState=item.attributes?.state, target=item.relationships?.appStoreVersion?.data?.id;
 if(target!==v.id)throw Error('The existing submission does not resolve to PACK version 1.0');
 if(['WAITING_FOR_REVIEW','IN_REVIEW'].includes(sub.attributes?.state)){
  console.log('PACK APP REVIEW '+JSON.stringify({state:sub.attributes.state,verifiedBuild:105}));return;
 }
 console.log('PACK REVIEW ITEM '+JSON.stringify({submission:sub.attributes?.state,item:itemState,verifiedBuild:105}));

 if(itemState==='REJECTED'){
  if(sub.attributes?.state!=='UNRESOLVED_ISSUES'||!item.id)throw Error('Unexpected rejected-item state');
  const fixed=(await request('/v1/reviewSubmissionItems/'+encodeURIComponent(item.id),{data:{type:'reviewSubmissionItems',id:item.id,attributes:{resolved:true}}},'PATCH')).data;
  if(fixed?.id!==item.id||fixed?.attributes?.state!=='READY_FOR_REVIEW')throw Error('Apple item did not become ready for review: '+fixed?.attributes?.state);
  console.log('PACK PRIOR ITEM RESOLVED '+JSON.stringify({state:fixed.attributes.state,verifiedBuild:105}));
 }else if(itemState!=='READY_FOR_REVIEW')throw Error('Item is not in an editable or ready state');
 await request(sr,{data:{type:'reviewSubmissions',id:sub.id,attributes:{submitted:true}}},'PATCH');
 for(let i=0;i<10;i++){
  const current=(await request(sr)).data?.attributes?.state;
  if(['WAITING_FOR_REVIEW','IN_REVIEW','COMPLETE'].includes(current)){
   console.log('PACK APP REVIEW '+JSON.stringify({state:current,verifiedBuild:105}));return;
  }
  if(i<9)await new Promise(r=>setTimeout(r,4000));
 }
 throw Error('Apple did not yet report a verified submitted review state');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
