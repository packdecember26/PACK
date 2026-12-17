import { createPrivateKey, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const origin='https://api.appstoreconnect.apple.com';
const bundle='com.verrevalox.pack', number='104', marketingVersion='1.0';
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

export async function distribute(api,owner){
 const app=await api.list('/v1/apps?filter%5BbundleId%5D='+encodeURIComponent(bundle));
 if(app.length!==1||app[0].attributes.bundleId!==bundle) throw new Error('PACK Apple record was not unique');
 const appId=encodeURIComponent(app[0].id);
 const builds=await api.list('/v1/builds?filter%5Bapp%5D='+appId+'&filter%5Bversion%5D='+number);
 const result={appId:app[0].id,buildNumber:number};
 if(builds.length!==1)return {...result,outcome:'build_not_yet_unique',matches:builds.length};
 const build=builds[0], buildId=encodeURIComponent(build.id);
 const prerelease=(await api.request('/v1/builds/'+buildId+'/preReleaseVersion')).data?.attributes;
 if(prerelease?.version!==marketingVersion||prerelease.platform!=='IOS')throw new Error('PACK version or platform did not match');
 const details=(await api.request('/v1/builds/'+buildId+'/buildBetaDetail')).data?.attributes;
 Object.assign(result,{processing:build.attributes.processingState,internalState:details?.internalBuildState});
 if(build.attributes.processingState!=='VALID'||build.attributes.expired||!['READY_FOR_BETA_TESTING','IN_BETA_TESTING'].includes(details?.internalBuildState))return {...result,outcome:'apple_not_ready'};
 const groups=(await api.list('/v1/apps/'+appId+'/betaGroups')).filter(g=>g.attributes?.isInternalGroup===true);
 if(!owner){
  let accounts;
  try{accounts=await api.list('/v1/users?filter%5Broles%5D=ACCOUNT_HOLDER&fields%5Busers%5D=username%2Croles');}
  catch(e){if(/^Apple API (401|403) /.test(e.message))return {...result,outcome:'owner_lookup_not_permitted',internalGroups:groups.length};throw e;}
  const owners=accounts.filter(a=>a.attributes?.roles?.includes('ACCOUNT_HOLDER'));
  if(owners.length!==1||!owners[0].attributes.username?.includes('@'))return {...result,outcome:'apple_owner_not_unique'};
  owner=owners[0].attributes.username.trim().toLowerCase();
 }
 const enrolled=[], ownerOnly=[];
 for(const group of groups){
  const id=encodeURIComponent(group.id);
  const testers=await api.list('/v1/betaGroups/'+id+'/betaTesters');
  if(!testers.some(t=>t.attributes?.email?.toLowerCase()===owner))continue;
  const relation='/v1/betaGroups/'+id+'/relationships/builds';
  if((await api.list(relation)).some(b=>b.id===build.id))enrolled.push(group);
  if(testers.length===1)ownerOnly.push(group);
 }
 if(enrolled.length)return {...result,outcome:'already_assigned_to_owner'};
 if(ownerOnly.length!==1)return {...result,outcome:'no_unique_owner_only_group',internalGroups:groups.length};
 const relation='/v1/betaGroups/'+encodeURIComponent(ownerOnly[0].id)+'/relationships/builds';
 await api.request(relation,{data:[{type:'builds',id:build.id}]});
 if(!(await api.list(relation)).some(b=>b.id===build.id))throw new Error('Apple did not verify the build assignment');
 return {...result,outcome:'assigned_to_owner'};
}
async function main(){
 const owner=String(process.env.PACK_INTERNAL_TESTER_EMAIL??'').trim().toLowerCase();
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
 const versionPath='/v1/apps/'+record.id+'/appStoreVersions?filter%5Bplatform%5D=IOS&filter%5BversionString%5D='+marketingVersion;
 const versions=await list(versionPath);
 console.log('PACK VERSION '+JSON.stringify(versions.map(v=>({version:v.attributes?.versionString,state:v.attributes?.appVersionState??v.attributes?.appStoreState,release:v.attributes?.releaseType}))));
 for(const version of versions){
  if(!version.id)continue;
  const path='/v1/appStoreVersions/'+encodeURIComponent(version.id);
  const optional=async(task,fallback)=>{try{return await task()}catch{return fallback}};
  const [locales,attached,review]=await Promise.all([
   optional(()=>list(path+'/appStoreVersionLocalizations'),null),
   optional(async()=>(await request(path+'/build')).data?.attributes?.version,null),
   optional(async()=>(await request(path+'/appStoreReviewDetail')).data?.attributes,null)
  ]);
  const assets=await Promise.all((locales??[]).map(async l=>{
   const sets=await optional(()=>list('/v1/appStoreVersionLocalizations/'+encodeURIComponent(l.id)+'/appScreenshotSets?include=appScreenshots'),null);
   return {locale:l.attributes?.locale,description:Boolean(l.attributes?.description),keywords:Boolean(l.attributes?.keywords),supportUrl:Boolean(l.attributes?.supportUrl),screenshotSets:sets?.map(g=>({size:g.attributes?.screenshotDisplayType,count:g.relationships?.appScreenshots?.data?.length??null}))??null};
  }));
  console.log('PACK LISTING '+JSON.stringify({version:version.attributes?.versionString,attachedBuild:attached,localizations:assets,reviewContact:review?Boolean(review.contactEmail&&review.contactPhone):null,demoReady:review?(!review.demoAccountRequired||Boolean(review.demoAccountName&&review.demoAccountPassword)):null,reviewNotes:review?Boolean(review.notes):null}));
 }
 const builds=await list('/v1/builds?filter%5Bapp%5D='+record.id+'&filter%5Bversion%5D='+number);
 console.log('PACK BUILD '+JSON.stringify(builds.map(b=>({number:b.attributes?.version,state:b.attributes?.processingState,expired:b.attributes?.expired,usesNonExemptEncryption:b.attributes?.usesNonExemptEncryption}))));
 if(builds.length!==1||builds[0].attributes?.version!==number||builds[0].attributes?.processingState!=='VALID'||builds[0].attributes?.expired)throw new Error('Unexpected or unready build; no compliance edit');
 const build=builds[0],path='/v1/builds/'+encodeURIComponent(build.id);
 const beta=(await request(path+'/buildBetaDetail')).data?.attributes?.internalBuildState;
 if(build.attributes.usesNonExemptEncryption==null&&beta==='MISSING_EXPORT_COMPLIANCE'){
  // Build 104 audited: operating-system TLS and native WebCrypto only.
  const patch={data:{type:'builds',id:build.id,attributes:{usesNonExemptEncryption:false}}};
  const changed=(await request(path,patch,'PATCH')).data?.attributes?.usesNonExemptEncryption;
  if(changed!==false)throw new Error('Apple did not confirm the compliance flag');
  console.log('PACK COMPLIANCE '+JSON.stringify({build:number,usesNonExemptEncryption:changed}));
 }else if(build.attributes.usesNonExemptEncryption!==false){
  throw new Error('Unexpected compliance status; no changes made');
 }
 let flight;
 for(let attempt=0;attempt<4;attempt++){
  flight=await distribute({request,list},owner);
  if(flight.internalState==='MISSING_EXPORT_COMPLIANCE'&&attempt<3){await new Promise(resolve=>setTimeout(resolve,5000));continue;}
  break;
 }
 console.log('PACK TESTFLIGHT '+JSON.stringify(flight));
}
if (process.argv[1]?.endsWith('/complete-pack-build104-compliance.mjs')||process.argv[1]==='complete-pack-build104-compliance.mjs')
 main().catch(e=>{console.error(e.message);process.exitCode=1;});
