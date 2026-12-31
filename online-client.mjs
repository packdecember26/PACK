import {PACK_RELEASE} from './release.mjs?v=0.1.224';
import {RANKED_CURRENT_VERSION} from './online-ranked.mjs?v=0.1.224';
import {createClient} from './vendor/supabase.mjs?v=2.98.0';
import {PACK_BACKEND_URL,PACK_PUBLISHABLE_KEY} from './online-config.mjs?v=0.1.22';
const pkceReturn=new URL('./',location.href).href;
export function takeEmailAction(){
 const url=new URL(location.href);
 const token=url.searchParams.get('pack_email_action'),type=url.searchParams.get('type');
 if(token===null)return null;
 url.searchParams.delete('pack_email_action');url.searchParams.delete('type');
 history.replaceState(history.state,'',url);
 return /^(?:signup|recovery)$/.test(type??'')&&/^[a-zA-Z0-9_-]{24,160}$/.test(token)?{token,type}:null;
}
export const verifyEmailAction=({token,type})=>unwrap(api.auth.verifyOtp({token_hash:token,type}));
export const verifyEmailCode=(email,token,type)=>unwrap(api.auth.verifyOtp({email,token,type}));
export const api=createClient(PACK_BACKEND_URL,PACK_PUBLISHABLE_KEY,{global:{headers:{'X-Client-Info':'pack-web/'+PACK_RELEASE}},auth:{
 storageKey:'pack-online-auth-v1',flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true
}});
const unwrap=async(p)=>{const {data,error}=await p;if(error)throw error;return data;};
export async function browserSession(){
 const {session}=await unwrap(api.auth.getSession());
 if(!session)return null;
 const {user}=await unwrap(api.auth.getUser());
 return user?.email_confirmed_at&&!user.is_anonymous?user:null;
}
export const createAccount=(email,password,name)=>unwrap(api.auth.signUp({email,password,
 options:{emailRedirectTo:pkceReturn,data:{commander_name:name}}}));
export const signIn=(email,password)=>unwrap(api.auth.signInWithPassword({email,password}));
export const signOut=()=>unwrap(api.auth.signOut({scope:'local'}));
export const commanderProfile=(name=null)=>unwrap(api.rpc('pack_ladder_profile',{p_name:name}));
export const renameCommander=(name,revision,request)=>unwrap(api.rpc('pack_rename_commander',{
 p_name:name,p_expected_revision:revision,p_request_id:request
}));
export const setPortrait=portrait=>unwrap(api.rpc('pack_ladder_set_portrait',{p_portrait:portrait}));
export const leaderboard=(page=0)=>unwrap(api.rpc('pack_ladder_board',{p_page:page}).abortSignal(AbortSignal.timeout(8000)));
export const publicCommander=name=>unwrap(api.rpc('pack_public_commander',{p_name:name}));
export const pingPresence=()=>unwrap(api.rpc('pack_presence_ping'));
export const readPresence=name=>unwrap(api.rpc('pack_presence_read',{p_name:name}));

export const readProgress=()=>unwrap(api.rpc('pack_read_save'));
export const writeProgress=(revision,state)=>unwrap(api.rpc('pack_write_save',{p_expected_revision:revision,p_state:state}));
export async function requestRanked(request,lineup){
 const {session}=await unwrap(api.auth.getSession());if(!session)throw Error('Sign in again to play.');
 const response=await fetch(PACK_BACKEND_URL+'/functions/v1/pack-ranked',{method:'POST',headers:{
  apikey:PACK_PUBLISHABLE_KEY,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'
 },body:JSON.stringify({request,lineup,loadoutVersion:RANKED_CURRENT_VERSION}),signal:AbortSignal.timeout(15000)});
 const body=await response.json();if(!response.ok)throw Object.assign(Error(body.error??'Online Ranked is unavailable.'),{status:response.status});
 if(!body.record||!body.ranked||typeof body.won!=='boolean'||body.loadoutVersion!==RANKED_CURRENT_VERSION||(body.receiptOnly!==true&&(!Number.isSafeInteger(body.seed)||!Array.isArray(body.lineup))))throw Error('Invalid ranked reply');
 return body;
}
let recovery=false;
api.auth.onAuthStateChange((event)=>{if(event==='PASSWORD_RECOVERY')recovery=true;});
export const inRecovery=()=>recovery;
export const sendPasswordReset=email=>unwrap(api.auth.resetPasswordForEmail(email,{redirectTo:pkceReturn}));
export async function replacePassword(password){
 const result=await unwrap(api.auth.updateUser({password}));recovery=false;return result.user;
}
export async function deleteAccount(password){
 const {session}=await unwrap(api.auth.getSession());if(!session)throw Error('Sign in again.');
 const response=await fetch(PACK_BACKEND_URL+'/functions/v1/pack-delete-account',{method:'POST',headers:{
  apikey:PACK_PUBLISHABLE_KEY,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'
 },body:JSON.stringify({confirm:'DELETE',password}),signal:AbortSignal.timeout(15000)});
 const data=await response.json();if(!response.ok||!data.deleted)throw Error(data.error??'Could not delete the account.');
}

export const gemWalletBalance=()=>unwrap(api.rpc('pack_gem_balance'));
export const takeDeveloperGemReward=()=>unwrap(api.rpc('pack_take_developer_gem_reward').abortSignal(AbortSignal.timeout(8000)));
export const redeemGemCode=code=>unwrap(api.rpc('pack_redeem_gem_code',{p_code:code}).abortSignal(AbortSignal.timeout(12000)));
export const instantConstructionStatus=()=>unwrap(api.rpc('pack_instant_construction_status').abortSignal(AbortSignal.timeout(8000)));
export const writeProgressWithGems=(revision,state,request,cost)=>unwrap(api.rpc('pack_gem_write_save',{
 p_expected_revision:revision,p_state:state,p_request_id:request,p_cost:cost
}));
export async function requestGemCheckout(payload){
 const {session}=await unwrap(api.auth.getSession());
 if(!session)throw Error('Sign in to use the Gem Merchant.');
 const r=await fetch(PACK_BACKEND_URL+'/functions/v1/pack-gems',{method:'POST',headers:{
  apikey:PACK_PUBLISHABLE_KEY,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'
 },body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
 const data=await r.json();
 if(!r.ok)throw Error('Stripe checkout is unavailable right now.');
 return data;
}

export const charterTestPending=()=>unwrap(api.rpc('pack_charter_test_pending').abortSignal(AbortSignal.timeout(8000)));
export const charterTestOpen=(revision,state,request,cost)=>unwrap(api.rpc('pack_charter_test_open',{
 p_expected_revision:revision,p_state:state,p_request_id:request,p_cost:cost
}).abortSignal(AbortSignal.timeout(12000)));

export const readGlobalMarket=()=>unwrap(api.rpc('pack_global_item_market').abortSignal(AbortSignal.timeout(8000)));
