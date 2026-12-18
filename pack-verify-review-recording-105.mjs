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
 if(!['REJECTED','PREPARE_FOR_SUBMISSION','METADATA_REJECTED','DEVELOPER_REJECTED'].includes(status))throw Error('Unexpected version state: '+status);
 const d=(await request('/v1/appStoreVersions/'+encodeURIComponent(v.id)+'/appStoreReviewDetail')).data;
 if(d?.type!=='appStoreReviewDetails'||!d.id)throw Error('Review details not found');

 const name='PACK-build-105-App-Review.mp4';
 const listPath='/v1/appStoreReviewDetails/'+encodeURIComponent(d.id)+'/appStoreReviewAttachments';
 const all=await list(listPath);
 const id='f4bb01a7-bfcd-4a42-b0bd-58b72904f809', sum='eac2b81b2dad84233d69cecda753a1b9';
 const found=all.filter(a=>a.id===id&&a.attributes?.fileName===name&&a.attributes?.fileSize===2642898);
 if(found.length!==1)throw Error('Did not find the exact uploaded recording on this draft');
 const path='/v1/appStoreReviewAttachments/'+id;
 let a=found[0], st=a.attributes?.assetDeliveryState?.state;
 if(st==='AWAITING_UPLOAD'||!a.attributes?.sourceFileChecksum){
  a=(await request(path,{data:{type:'appStoreReviewAttachments',id,attributes:{uploaded:true,sourceFileChecksum:sum}}},'PATCH')).data;
 }
 for(let i=0;i<14;i++){
  a=(await request(path)).data;
  st=a.attributes?.assetDeliveryState?.state;
  if(['COMPLETE','FAILED'].includes(st))break;
  if(i<13)await new Promise(r=>setTimeout(r,5000));
 }
 const pa=d.attributes??{};
 let demo='absent';
 const re=/^(?:[a-z0-9.-]*[+._-])?(?:(?:pack|apple|asc|app)[._-]?)?(?:review(?:er)?|demo|test)(?:[-._+]?\d+)?@/i;
 if(pa.demoAccountName&&pa.demoAccountPassword){
  if(!re.test(pa.demoAccountName))demo='stored account not recognized as a dedicated reviewer';
  else{
   const response=await fetch('https://pxywxgvmuxbbpztgdotk.supabase.co/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:'sb_publishable_JSWzWhDURdJj9nOieym8lA_zBEJf59y','Content-Type':'application/json'},body:JSON.stringify({email:pa.demoAccountName,password:pa.demoAccountPassword}),redirect:'error',signal:AbortSignal.timeout(12000)});
   demo=response.ok?'working':'not accepted by current PACK';
  }
 }
 const pathV='/v1/appStoreVersions/'+encodeURIComponent(v.id);
 const locales=await list(pathV+'/appStoreVersionLocalizations');
 const subs=await list('/v1/apps/'+record.id+'/reviewSubmissions?filter%5Bplatform%5D=IOS&limit=10');
 console.log('PACK REVIEW VIDEO '+JSON.stringify({state:st,checksumMatches:a.attributes?.sourceFileChecksum===sum,bytes:a.attributes?.fileSize,demo,reviewContact:!!(pa.contactEmail&&pa.contactPhone),notes:!!pa.notes,locales:locales.map(l=>({locale:l.attributes?.locale,supportUrl:l.attributes?.supportUrl,mentionsNativePurchases:/\bin-app purchases?\b|\bbuy gems\b|\bStripe\b/i.test((l.attributes?.description??'')+' '+(l.attributes?.promotionalText??''))})),submissions:subs.slice(0,5).map(s=>s.attributes?.state),submitted:false}));
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
