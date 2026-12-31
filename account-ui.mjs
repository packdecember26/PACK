import * as api from './online-client.mjs?v=0.1.222';
import {manualSaveGate} from './manual-save.mjs?v=0.1.33';
import {validCommanderName,accountSaveKey,decodeAccountSave,startupSave,cloudError,compactPackSave,isPackSaveSizeError} from './cloud-state.mjs?v=0.1.222';

export function accountController({guestKey,snapshot,fresh,onState,onReady,onProfile,onBoard,isBusy,portraitSlug=()=>null,boardVisible=()=>true}){
 const dialog=document.querySelector('#pack-account-dialog'),form=dialog.querySelector('form');
 const conflictDialog=document.querySelector('#pack-conflict-dialog');
 const node=s=>form.querySelector(s);
 let mode='create',user=null,active=null,conflict=null,writeBusy=false,booted=false,authBusy=false,guest=null;
 let profile=null,board=null,boardPage=0,boardFlight=null,boardAgain=false,boardLoading=false,boardError=false,notice='',emailAction=null,portraitDirty=false,portraitBusy=false,portraitSavePending=false,lastSaveError=null;
 const canOffline=()=>booted||!!guest||location.hostname!=='packdecember26.github.io';
 const signedIn=()=>Boolean(active&&profile&&user);
 function get(key){try{return localStorage.getItem(key);}catch{return null;}}
 function set(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
 const store=()=>!active?set(guestKey,snapshot()):set(accountSaveKey(guestKey,user.id),{
  state:snapshot(),revision:active.revision,dirty:active.dirty
 });
 const manualKey=()=>guestKey+':manual-save:'+(user?.id??'guest');
 const manualGate=manualSaveGate({read:()=>get(manualKey()),write:ts=>set(manualKey(),ts)});
 async function manualSave(){
  if(writeBusy)return false;
  if(conflict)return sync(true);
  if(!manualGate.use()){
   announce('Manual save available in '+Math.ceil(manualGate.remaining()/1000)+'s. Auto-save is still on.');
   return false;
  }
  return sync(true);
 }
 async function commitGemPurchase(draft,cost,apply,{charterTest=false}={}){
  if(!signedIn()||writeBusy||conflict)return {ok:false,reason:'busy'};
  const session=active;
  if(charterTest)session.dirty=true; // Canonicalize this account's base before the one-time transactional draft.
  if(session.dirty&&!(await sync(false)))return {ok:false,reason:'sync'};
  if(active!==session||writeBusy||conflict)return {ok:false,reason:'busy'};
  const revision=session.revision,request=crypto.randomUUID(),state=compactPackSave(draft);writeBusy=true;
  try{
   let reply;
   for(let attempt=0;attempt<2;attempt++){
    try{reply=await (charterTest?api.charterTestOpen(revision,state,request,cost):cost>0?api.writeProgressWithGems(revision,state,request,cost):api.writeProgress(revision,state));break;}
    catch{if(attempt)return {ok:false,reason:'uncertain'};}
   }
   if(active!==session||!reply?.ok){
    if(cost===0&&!charterTest&&reply?.ok===false&&!reply.reason)reply={...reply,reason:'conflict'};
    if(reply?.reason==='conflict'){
     try{const remote=await api.readProgress();if(active===session)conflict={state:remote.state,revision:remote.revision};}catch{}
    }
    return reply??{ok:false,reason:'uncertain'};
   }
   if(charterTest&&(!Number.isSafeInteger(reply.card?.id)||reply.card.key!=='railvow'))return {ok:false,reason:'uncertain'};
   session.revision=reply.revision;session.dirty=false;apply(reply);store();refreshPublishedBoard();return reply;
  }finally{finishWrite(session);}
 }
 function announce(message){
  notice=message;
  const label=document.querySelector('#pack-save-notice');if(label)label.textContent=message;
 }
 function authMode(next,info=''){
  mode=next;const create=next==='create',setup=next==='profile',reset=next==='reset',change=next==='change',confirm=next==='emailAction',code=next==='signupCode'||next==='recoveryCode',cred=!setup&&!confirm;
  node('#pack-account-title').textContent=confirm?(emailAction?.type==='recovery'?'Reset your PACK password':'Confirm your PACK email'):code?'Enter your PACK email code':setup?'Choose a commander name':create?'Create your PACK account':reset?'Reset your password':change?'Choose a new password':'Sign in to PACK';
  node('#pack-account-description').textContent=confirm?'Tap below to continue securely.':code?'Enter the code from your email. You can also use the email link.':setup?'Choose the name other players will see on the leaderboard.':'Save your progress and compete on the shared leaderboard.';
  node('[data-auth-creds]').hidden=!cred;
  for(const field of [form.elements.email,form.elements.password])field.disabled=!cred;
  form.elements.email.disabled=!cred||change;
  form.elements.email.hidden=change;node('[for="pack-email"]').hidden=change;
  form.elements.password.disabled=!cred||reset||code;
  form.elements.password.hidden=reset||code;node('[for="pack-password"]').hidden=reset||code;
  node('[data-auth-code]').hidden=!code;
  form.elements.emailCode.disabled=!code;form.elements.emailCode.required=code;
  if(!code)form.elements.emailCode.value='';
  form.elements.password.minLength=create||change?10:1;
  form.elements.password.autocomplete=create||change?'new-password':'current-password';
  node('[data-auth-name]').hidden=!create&&!setup;
  form.elements.commander.disabled=!create&&!setup;
  form.elements.commander.required=create||setup;
  node('#pack-import-option').hidden=!guest||(!create&&!setup)||Boolean(active);
  form.elements.importGuest.checked=false;
  node('[data-auth-submit]').textContent=confirm?(emailAction?.type==='recovery'?'Continue to Password Reset':'Confirm Email'):code?'Verify Code':setup?'Join PACK':create?'Create Account':reset?'Send Reset Email':change?'Save New Password':'Sign In';
  node('[data-auth-switch]').textContent=create?'Already have an account? Sign in':(reset||code||confirm)?'Back to sign in':'New to PACK? Create an account';
  node('[data-auth-switch]').hidden=setup||change;
  node('[data-auth-recovery]').hidden=next!=='login';
  node('[data-auth-offline]').hidden=change||!canOffline();
  authStatus(info);
  if(!dialog.open)dialog.showModal();
 }
 function authStatus(value){node('[data-auth-status]').textContent=value;}
 async function activate(record,importGuest=false){
  const local=decodeAccountSave(get(accountSaveKey(guestKey,user.id)));
  const remote=await api.readProgress();
  const row=startupSave(remote,local,importGuest?guest:null,fresh());
  profile=record;active={revision:row.revision,dirty:row.dirty};conflict=row.conflict;
  onState(row.state,record,{firstLaunch:!remote?.state&&!local?.state,guideKey:accountSaveKey(guestKey,user.id)+':tome-guide'});store();
  dialog.close();form.reset();
  onReady(true);booted=true;
  portraitDirty=(record.portrait??null)!==portraitSlug();
  if(conflict)announce('Another device saved progress. Tap Save Progress to review.');
  else if(active.dirty)await sync(false);
  else if(portraitDirty)void syncPortrait();
  void loadBoard(0);
 }
 async function acceptIdentity(identity,importGuest=false){
  user=identity;
  let record=await api.commanderProfile();
  if(!record){
   const name=identity.user_metadata?.commander_name;
   if(validCommanderName(name)){
    try{record=await api.commanderProfile(name);}catch(error){if(error?.code!=='23505')throw error;}
   }
   if(!record){
    authMode('profile');
    if(validCommanderName(name))form.elements.commander.value=name;
    if(!node('#pack-import-option').hidden)form.elements.importGuest.checked=importGuest;
    return;
   }
  }
  await activate(record,importGuest);
 }
 async function boot(guestState){
  guest=guestState;
  emailAction=api.takeEmailAction();
  if(emailAction){authMode('emailAction');return;}
  let timer;
  try{
   const identity=await Promise.race([api.browserSession(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),7500);})]);
   if(identity&&api.inRecovery()){user=identity;authMode('change');return;}
   if(identity){
    let importGuest=false;try{importGuest=sessionStorage.getItem('pack-import-email')===identity.email?.toLowerCase();sessionStorage.removeItem('pack-import-email');}catch{}
    await acceptIdentity(identity,importGuest);return;
   }
   const localPreview=['127.0.0.1','localhost'].includes(location.hostname);
   if(localPreview&&guest){onReady(false);booted=true;return;}
   authMode(guest?'login':'create');
  }catch{authMode('login','Couldn’t load your online session. Try signing in again.');}
  finally{clearTimeout(timer);}
 }
 function offline(){
  if(authBusy||mode==='change'||!canOffline())return;
  user=null;active=null;profile=null;board=null;
  dialog.close();form.reset();if(!booted){onReady(false);booted=true;}
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();offline();});
 node('[data-auth-offline]').addEventListener('click',offline);
 node('[data-auth-switch]').addEventListener('click',()=>{if(!authBusy)authMode(['create','reset','emailAction','signupCode','recoveryCode'].includes(mode)?'login':'create');});
 node('[data-auth-recovery]').addEventListener('click',()=>{if(!authBusy)authMode('reset');});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(authBusy)return;
  const nowMode=mode,name=form.elements.commander.value.trim(),email=form.elements.email.value.trim(),passwd=form.elements.password.value;
  const importing=form.elements.importGuest.checked&&!node('#pack-import-option').hidden;
  if(['create','profile'].includes(nowMode)&&!validCommanderName(name)){authStatus('Choose 3–20 letters, numbers, underscores, or hyphens. Start with a letter.');return;}
  if(['create','change'].includes(nowMode)&&new TextEncoder().encode(passwd).length>72){authStatus('Use a password up to 72 bytes long.');return;}
  authBusy=true;node('[data-auth-submit]').disabled=true;authStatus(nowMode==='create'?'Creating your account…':'Checking your account…');
  try{
   if(nowMode==='emailAction'){
    if(!emailAction){authMode('login','This email link was already used. Try signing in.');return;}
    const action=emailAction;
    await api.verifyEmailAction(action);
    emailAction=null;
    const identity=await api.browserSession();
    if(!identity){authMode('login','Email verified. Sign in to continue.');return;}
    if(action.type==='recovery'){user=identity;authMode('change');return;}
    let importGuest=false;try{importGuest=sessionStorage.getItem('pack-import-email')===identity.email?.toLowerCase();sessionStorage.removeItem('pack-import-email');}catch{}
    await acceptIdentity(identity,importGuest);
    return;
   }
   if(nowMode==='signupCode'||nowMode==='recoveryCode'){
    const recovery=nowMode==='recoveryCode';
    await api.verifyEmailCode(email,form.elements.emailCode.value.trim(),recovery?'recovery':'signup');
    const identity=await api.browserSession();if(!identity){authMode('login','Sign in to continue.');return;}
    if(recovery){user=identity;authMode('change');return;}
    let importGuest=false;try{importGuest=sessionStorage.getItem('pack-import-email')===identity.email?.toLowerCase();sessionStorage.removeItem('pack-import-email');}catch{}
    await acceptIdentity(identity,importGuest);return;
   }
   if(nowMode==='reset'){await api.sendPasswordReset(email);authMode('recoveryCode','If an account exists, check your email.');return;}
   if(nowMode==='change'){const identity=await api.replacePassword(passwd);await acceptIdentity(identity);return;}
   if(nowMode==='profile'){if(!user)throw Error('Sign in again');await activate(await api.commanderProfile(name),importing);return;}
   if(nowMode==='create'){
    const result=await api.createAccount(email,passwd,name);
    try{if(importing)sessionStorage.setItem('pack-import-email',email.toLowerCase());else sessionStorage.removeItem('pack-import-email');}catch{}
    if(!result.session){form.elements.password.value='';authMode('signupCode','Check your inbox for your confirmation code.');return;}
   }else await api.signIn(email,passwd);
   const identity=await api.browserSession();if(!identity){authStatus('Confirm your email before signing in.');return;}
   let importGuest=importing;
   try{importGuest ||= sessionStorage.getItem('pack-import-email')===identity.email?.toLowerCase();sessionStorage.removeItem('pack-import-email');}catch{}
   await acceptIdentity(identity,importGuest);
  }catch(error){
   if(nowMode==='emailAction'&&(error?.code==='otp_expired'||error?.code==='invalid_token')){
    emailAction=null;authMode('login','This link has expired or was already used. Try signing in, or request a new reset email.');
   }else authStatus(cloudError(error));
  }
  finally{form.elements.password.value='';authBusy=false;node('[data-auth-submit]').disabled=false;}
 });
 function finishWrite(session){
  writeBusy=false;
  const requested=portraitSavePending;
  portraitSavePending=false;
  if(requested&&active===session&&!conflict)queueMicrotask(()=>void savePortraitChoice());
 }
 function savePortraitChoice(){
  if(!signedIn()||conflict)return;
  portraitDirty=(profile.portrait??null)!==portraitSlug();
  if(writeBusy){portraitSavePending=true;return;}
  return active.dirty?sync(false):syncPortrait();
 }
 function save(){
  if(!active)return store();
  active.dirty=true;return store();
 }
 async function syncPortrait(){
  if(!signedIn()||conflict||active.dirty||!portraitDirty||portraitBusy)return;
  const session=active,desired=portraitSlug(),before=profile.portrait??null;
  if(desired===before){portraitDirty=false;return;}
  portraitBusy=true;let written=false;
  try{
   const updated=await api.setPortrait(desired);
   if(active!==session)return;
   profile={...profile,portrait:updated.portrait??null};
   written=true;portraitDirty=portraitSlug()!==desired;
   refreshPublishedBoard();
  }catch{if(active===session)portraitDirty=true;}
  finally{
   portraitBusy=false;
   if(written&&active===session&&!active.dirty&&portraitDirty)queueMicrotask(()=>void syncPortrait());
  }
 }
 async function sync(manual=true){
  if(!signedIn()){
   if(manual){const ok=store();announce(ok?'Saved on this device. Sign in to save online.':'Couldn’t save on this device.');}
   return false;
  }
  if(writeBusy)return false;
  if(conflict){
   if(manual&&!conflictDialog.open){
    const title=state=>'Level '+(Number(state?.level)||1)+' · '+(Array.isArray(state?.owned)?state.owned.length:0)+' Fates';
    conflictDialog.querySelector('[data-conflict-detail]').textContent='This device: '+title(snapshot())+' | Cloud: '+title(conflict.state);
    conflictDialog.returnValue='cancel';conflictDialog.showModal();
   }
   return false;
  }
  if(!manual&&!active.dirty){if(portraitDirty)void syncPortrait();return true;}
  const data=snapshot(),serialized=JSON.stringify(data),session=active;writeBusy=true;lastSaveError=null;
  if(manual)announce('Saving progress…');
  try{
   const reply=await api.writeProgress(session.revision,data);
   if(active!==session)return false;
   if(!reply.ok){
    const remote=await api.readProgress();if(active!==session)return false;
    conflict={state:remote.state,revision:remote.revision};
    announce('Another device saved progress. Tap Save Progress to review.');
    if(manual)queueMicrotask(()=>void sync(true));
    return false;
   }
   session.revision=reply.revision;session.dirty=JSON.stringify(snapshot())!==serialized;store();
   if(!session.dirty){
    portraitDirty=(profile.portrait??null)!==portraitSlug();
    if(portraitDirty)void syncPortrait();
   }
   refreshPublishedBoard();
   if(manual||!notice)announce('Progress saved online.');
   return true;
  }catch(error){
   if(active===session)lastSaveError=error;
   if(manual)announce(isPackSaveSizeError(error)?'This save is too large to sync. Your progress is still on this device.':'Cloud save failed. This browser still has your progress.');
   return false;
  }
  finally{finishWrite(session);}
 }
 conflictDialog.addEventListener('close',async()=>{
  if(!conflict||!active||isBusy())return;
  const choice=conflictDialog.returnValue;if(!['cloud','local'].includes(choice))return;
  if(choice==='cloud'){
   // Persist the offline copy first, and only switch after that succeeds.
   if(!set(accountSaveKey(guestKey,user.id)+':backup',snapshot())){announce('Could not back up this device. Nothing was replaced.');return;}
   const latest=conflict;active.revision=latest.revision;active.dirty=false;conflict=null;
   onState(latest.state,profile,{guideKey:accountSaveKey(guestKey,user.id)+':tome-guide'});store();onReady(true);void savePortraitChoice();announce('Cloud progress loaded. A local backup was kept.');
  }else{
   active.revision=conflict.revision;active.dirty=true;conflict=null;store();await sync(true);
  }
 });
 async function logout(){
  if(isBusy()||writeBusy)return false;
  if(signedIn()&&active.dirty&&!conflict)await sync(false);
  try{await api.signOut();location.reload();return true;}catch{announce('Could not sign out. Try again.');return false;}
 }
 async function rename(name,apply){
  if(!signedIn()||writeBusy||conflict)return {ok:false,reason:'sync'};
  const session=active;
  if((session.dirty||!session.revision)&&!(await sync(true)))return {ok:false,reason:'sync'};
  if(active!==session||writeBusy||conflict||session.dirty)return {ok:false,reason:'sync'};
  const revision=session.revision,request=crypto.randomUUID(),before=JSON.stringify(snapshot());
  writeBusy=true;
  try{
   let reply;
   for(let attempt=0;attempt<2;attempt++){
    try{reply=await api.renameCommander(name,revision,request);break;}
    catch(error){
     if(['23505','22023','42501'].includes(error?.code))throw error;
     if(attempt)return {ok:false,reason:'uncertain'};
    }
   }
   if(active!==session)return {ok:false,reason:'uncertain'};
   if(reply?.reason==='conflict'){
    try{const remote=await api.readProgress();if(active===session)conflict={state:remote.state,revision:remote.revision};}catch{}
   }
   if(!reply?.ok)return reply??{ok:false,reason:'uncertain'};
   if(reply.profile?.name!==name||!Number.isSafeInteger(reply.gems)||!Number.isSafeInteger(reply.balance)
      ||![revision,revision+1].includes(reply.revision))return {ok:false,reason:'uncertain'};
   session.revision=reply.revision;session.dirty=JSON.stringify(snapshot())!==before;
   profile=reply.profile;apply(reply);onProfile(profile);store();refreshPublishedBoard();return reply;
  }finally{finishWrite(session);}
 }
 // Keep exactly one request in flight. A page change or committed write wins
 // over an older response, while periodic refreshes may share that request.
 function refreshPublishedBoard(){if(boardVisible())void loadBoard(boardPage,{afterWrite:true});}
 function loadBoard(page=0,{afterWrite=false}={}){
  if(!signedIn())return Promise.resolve();
  boardPage=Math.max(0,Math.trunc(page)||0);
  if(boardFlight){
   if(afterWrite||boardPage!==boardFlight.page)boardAgain=true;
   return boardFlight.promise;
  }
  const current={session:active,page:boardPage,promise:null};
  const showingLoading=!board||board.page!==boardPage;
  boardFlight=current;boardLoading=showingLoading;
  if(showingLoading&&boardVisible())onBoard();
  current.promise=(async()=>{
   let changed=false;
   try{
    const result=await api.leaderboard(current.page);
    if(active===current.session&&current.page===boardPage){
     changed=boardError||JSON.stringify(board)!==JSON.stringify(result);
     board=result;boardPage=result.page??current.page;boardError=false;
    }
   }catch{
    if(active===current.session&&current.page===boardPage){changed=!boardError;boardError=true;}
   }finally{
    if(boardFlight===current){
     boardFlight=null;boardLoading=false;
     const again=boardAgain;boardAgain=false;
     if(active===current.session&&(changed||showingLoading))onBoard();
     if(again&&signedIn()&&boardVisible())void loadBoard(boardPage);
    }
   }
  })();
  return current.promise;
 }
 let rankRefresh=null;
 function refreshRank(){
  if(!signedIn())return Promise.resolve(false);
  const session=active,previous=profile;
  if(rankRefresh?.session===session)return rankRefresh.promise;
  const pending={session,promise:null};
  rankRefresh=pending;
  pending.promise=(async()=>{
   try{
    const fresh=await api.commanderProfile();
    if(session!==active||profile!==previous||!fresh)return false;
    const changed=fresh.elo!==previous.elo||fresh.wins!==previous.wins||fresh.losses!==previous.losses||
     fresh.placement?.played!==previous.placement?.played;
    profile=fresh;
    if(changed)onProfile(profile);
    return changed;
   }catch{return false;}
   finally{if(rankRefresh===pending)rankRefresh=null;}
  })();
  return pending.promise;
 }
 async function playRanked(request,lineup){
  // A background save can be in flight or dirty again when it returns.
  // Wait for it and flush newer changes before requesting the server snapshot.
  const session=active,blocked=message=>Object.assign(Error(message),{status:412});
  const deadline=Date.now()+10000;
  for(let attempt=0;attempt<3;attempt++){
   while(writeBusy&&Date.now()<deadline)await new Promise(resolve=>setTimeout(resolve,100));
   if(active!==session||!signedIn())throw blocked('Sign in again to play Ranked.');
   if(conflict)throw blocked('Two devices have different saves. Tap Save Progress to choose which one to keep.');
   if(writeBusy)throw blocked('Cloud save is still running. Try Ranked again in a moment.');
   if(!(await sync(false))){
    if(conflict)throw blocked('Two devices have different saves. Tap Save Progress to choose which one to keep.');
    if(isPackSaveSizeError(lastSaveError))throw blocked('Your collection is too large to sync. Your progress is still on this device.');
    if(attempt===2)throw blocked('Cloud save didn’t finish. Try Ranked again in a moment.');
    await new Promise(resolve=>setTimeout(resolve,200*(attempt+1)));continue;
   }
   if(!session.dirty)break;
   if(attempt===2)throw blocked('Your loadout is still changing. Try Ranked again in a moment.');
  }
  const result=await api.requestRanked(request,lineup);
  if(active===session){
   // A replayed receipt might predate decay or newer results from another device.
   if(result.receiptOnly)await refreshRank();
   else{profile={...profile,...result.record,...(result.placement?{placement:result.placement}:{})};onProfile(profile);}
   refreshPublishedBoard();
  }
  return result;
 }
 async function deleteSelf(password){
  if(!signedIn()||isBusy()||writeBusy)throw Error('Finish the current action before deleting your account.');
  const key=accountSaveKey(guestKey,user.id);
  await api.deleteAccount(password);
  active=null;user=null;profile=null;board=null;conflict=null;
  try{localStorage.removeItem(key);localStorage.removeItem(key+':backup');localStorage.removeItem(key+':tome-guide');}catch{}
  try{await api.signOut();}catch{try{localStorage.removeItem('pack-online-auth-v1');}catch{}}
  location.reload();
 }
 return {boot,save,sync,savePortraitChoice,manualSave,manualRemaining:manualGate.remaining,commitGemPurchase,logout,deleteSelf,rename,loadBoard,playRanked,refreshRank,signedIn,announce,notice:()=>notice,
  conflict:()=>conflict!==null,profile:()=>profile,board:()=>board,boardPage:()=>boardPage,boardLoading:()=>boardLoading,boardError:()=>boardError,
  open:()=>{if(!signedIn()&&!isBusy()){if(!active)guest=snapshot();authMode('login');}}};
}
