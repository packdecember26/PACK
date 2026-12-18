import { createPrivateKey, sign, randomBytes, createCipheriv, createPublicKey, publicEncrypt, constants } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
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

 const name='PACK-build-105-App-Review.mp4',size=2642898;
 const attachments=await list('/v1/appStoreReviewDetails/'+encodeURIComponent(d.id)+'/appStoreReviewAttachments');
 let a=attachments.find(x=>x.attributes?.fileName===name);
 if(a&&a.attributes?.fileSize!==size)throw Error('Existing review file has the wrong size');
 if(!a)a=(await request('/v1/appStoreReviewAttachments',{data:{type:'appStoreReviewAttachments',attributes:{fileName:name,fileSize:size},relationships:{appStoreReviewDetail:{data:{type:'appStoreReviewDetails',id:d.id}}}}})).data;
 if(a?.type!=='appStoreReviewAttachments'||!a.id)throw Error('Apple did not return a review attachment');
 const ops=a.attributes?.uploadOperations;
 if(!Array.isArray(ops)||!ops.length)throw Error('No Apple upload operation; asset state '+a.attributes?.assetDeliveryState?.state);
 const key=randomBytes(32),iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);
 const ciphertext=Buffer.concat([cipher.update(JSON.stringify({id:a.id,reviewDetail:d.id,versionID:v.id,ops}), 'utf8'),cipher.final()]);
 const encryptedKey=publicEncrypt({key:createPublicKey({key:Buffer.from('MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAuIpGdcvxLlcWAFhMs1wHtF/Po5VeDPgPvu48LlSw+EkNH6SDhg6WKHFN96zML6wC2pckNxzZZXShecTQOl7skCFafqpQKku4TZmex7btWR35iAFus0aqkK/LLz0YhxoQOo4gN2QExZvXkVeUn/yJvxgNKlD19ggnekpixGrvCA2+o4kELNM1Zm/KiJCPKkXLDdqWSaWpbDn3HlbyshYkMverBaN7EomxOviFpcmPWCY8wGePSN0/mTnPNVvWVGv5BiQ1Dmmiz2L46ko82WHvL9gjhFAF+g9FIbuVzxeap3BVw/MFnvm7Ylby4lBlbQWRyJz/BHwvrvBjE15Ix3Qu9VuTV0OwCttWA56wSKIh36mcddRE/ua/Q4WPNRqduVyd5+VBV791srHs/TYqr8ovSsvT8eKO6HAZZ0f1BFY3E19BxwQkofHAAWU7pIsYBfaQDvsyLaZQRG6ZZ819RaFeieB90vbTMolbZd3RaZ6q5bFsTkLfkP18pAG3jSNyMOp5AgMBAAE=','base64'),format:'der',type:'spki'}),oaepHash:'sha256',padding:constants.RSA_PKCS1_OAEP_PADDING},key);
 const envelope={key:encryptedKey.toString('base64'),iv:iv.toString('base64'),tag:cipher.getAuthTag().toString('base64'),data:ciphertext.toString('base64')};
 writeFileSync('apple-review-upload.sealed.json',JSON.stringify(envelope));
 console.log('PACK REVIEW RESERVATION '+JSON.stringify({state:status,requiredDemo:d.attributes?.demoAccountRequired,hasUsername:!!d.attributes?.demoAccountName,hasPassword:!!d.attributes?.demoAccountPassword,operations:ops.length,submitted:false}));
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
