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
 let valid=[];
 for(let attempt=0;attempt<8;attempt++){
  const found=await list('/v1/builds?filter%5Bapp%5D='+record.id+'&filter%5Bversion%5D='+number);
  valid=found.filter(b=>b.attributes?.processingState==='VALID'&&!b.attributes?.expired);
  if(valid.length===1)break;
  if(found.length>1||found.some(b=>['FAILED','INVALID'].includes(b.attributes?.processingState)))throw Error('Apple build is invalid or not unique');
  if(attempt<7)await new Promise(resolve=>setTimeout(resolve,8000));
 }
 if(valid.length!==1)throw Error('Apple build is not yet valid; no attachment made');
 const build=valid[0], buildPath='/v1/builds/'+encodeURIComponent(build.id);
 const prerelease=(await request(buildPath+'/preReleaseVersion')).data?.attributes;
 if(prerelease?.version!==marketingVersion||prerelease.platform!=='IOS')throw Error('Unexpected app version');
 if(build.attributes.usesNonExemptEncryption===true)throw Error('Build has an unexpected non-exempt encryption declaration');
 let beta;
 for(let attempt=0;attempt<8;attempt++){
  beta=(await request(buildPath+'/buildBetaDetail')).data?.attributes?.internalBuildState;
  if(['READY_FOR_BETA_TESTING','IN_BETA_TESTING'].includes(beta))break;
  if(beta==='MISSING_EXPORT_COMPLIANCE'&&attempt===0){
   // The signed 105 IPA's plist was verified to declare only platform encryption.
   const patch={data:{type:'builds',id:build.id,attributes:{usesNonExemptEncryption:false}}};
   const changed=(await request(buildPath,patch,'PATCH')).data?.attributes?.usesNonExemptEncryption;
   if(changed!==false)throw Error('Apple did not confirm build 105 compliance');
  }
  if(attempt<7)await new Promise(resolve=>setTimeout(resolve,7500));
 }
 console.log('PACK BUILD '+JSON.stringify({number,processing:build.attributes.processingState,internalState:beta}));
 if(!['READY_FOR_BETA_TESTING','IN_BETA_TESTING'].includes(beta))throw Error('Build not ready for internal testing: '+beta);
 const versions=await list('/v1/apps/'+record.id+'/appStoreVersions?filter%5Bplatform%5D=IOS&filter%5BversionString%5D='+marketingVersion);
 if(versions.length!==1)throw Error('App Store 1.0 record is not unique');
 const v=versions[0],status=v.attributes?.appVersionState??v.attributes?.appStoreState;
 if(!['REJECTED','DEVELOPER_REJECTED','PREPARE_FOR_SUBMISSION','METADATA_REJECTED'].includes(status))throw Error('App Store version is not in an editable review state: '+status);
 const draftPath='/v1/appStoreVersions/'+encodeURIComponent(v.id);
 const attached=(await request(draftPath+'/build')).data;
 if(attached?.id!==build.id){
  if(attached&&!['8','104'].includes(attached.attributes?.version))throw Error('Refused to replace an unexpected build on the listing');
  await request(draftPath+'/relationships/build',{data:{type:'builds',id:build.id}},'PATCH');
 }
 const verification=(await request(draftPath+'/build')).data;
 if(verification?.id!==build.id)throw Error('Apple did not verify the selected draft build');
 console.log('PACK APP STORE DRAFT '+JSON.stringify({version:marketingVersion,selectedBuild:number,reviewStatus:status,submitted:false}));
 const owners=(await list('/v1/users?filter%5Broles%5D=ACCOUNT_HOLDER&fields%5Busers%5D=username%2Croles')).filter(a=>a.attributes?.roles?.includes('ACCOUNT_HOLDER'));
 if(owners.length!==1||!owners[0].attributes.username?.includes('@'))throw Error('Apple account holder not unique');
 const email=owners[0].attributes.username.trim().toLowerCase();
 const root='/v1/apps/'+record.id,all=(await list(root+'/betaGroups'));
 const named=all.filter(g=>g.attributes?.name==='PACK Owner Only');
 if(named.length>1)throw Error('Owner group name not unique');
 const refs=t=>({type:'betaTesters',id:t.id});
 const isOwner=t=>t.attributes?.email?.trim().toLowerCase()===email;
 const testers=async g=>list('/v1/betaGroups/'+encodeURIComponent(g.id)+'/betaTesters');
 let group=named[0],existing=group?await testers(group):[];
 if(group&&(group.attributes?.isInternalGroup!==true||existing.some(t=>!isOwner(t))||existing.length>1))throw Error('Existing group has an unexpected access scope');
 if(!existing.length){
  const internal=all.filter(g=>g.attributes?.isInternalGroup===true);
  const inGroups=(await Promise.all(internal.map(testers))).flat().filter(isOwner);
  const candidates=new Map(inGroups.map(t=>[t.id,t]));
  if(!candidates.size){
   const exact=(await list('/v1/betaTesters?filter%5Bemail%5D='+encodeURIComponent(email))).filter(isOwner);
   for(const x of exact)candidates.set(x.id,x);
  }
  if(candidates.size!==1){
   console.log('PACK PRIVATE TESTFLIGHT '+JSON.stringify({outcome:'owner_not_enrolled_or_not_unique',build:number,internalGroups:internal.length}));
   return;
  }
  const me=[...candidates.values()][0];
  if(!group)group=(await request('/v1/betaGroups',{data:{type:'betaGroups',attributes:{name:'PACK Owner Only',isInternalGroup:true,hasAccessToAllBuilds:false},relationships:{app:{data:{type:'apps',id:record.id}}}}})).data;
  if(!group?.id||group.attributes?.isInternalGroup!==true)throw Error('Apple did not return an internal group');
  const current=await testers(group);
  if(current.some(t=>!isOwner(t))||current.length>1)throw Error('Refused an internal group with unexpected members');
  if(!current.length){
   const memberPath='/v1/betaGroups/'+encodeURIComponent(group.id)+'/relationships/betaTesters';
   await request(memberPath,{data:[refs(me)]});
  }
 }
 const verified=await testers(group);
 if(verified.length!==1||!isOwner(verified[0]))throw Error('Apple did not verify the Account Holder as the only member');
 const rel='/v1/betaGroups/'+encodeURIComponent(group.id)+'/relationships/builds';
 if(!(await list(rel)).some(b=>b.id===build.id))await request(rel,{data:[{type:'builds',id:build.id}]});
 if(!(await list(rel)).some(b=>b.id===build.id))throw Error('Apple did not verify the build assignment');
 console.log('PACK PRIVATE TESTFLIGHT '+JSON.stringify({outcome:'assigned_to_verified_owner',build:number,internalState:beta}));
}
if (process.argv[1]?.endsWith('/stage-pack-ios105.mjs')||process.argv[1]==='stage-pack-ios105.mjs')
 main().catch(e=>{console.error(e.message);process.exitCode=1;});

