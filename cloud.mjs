// Optional cloud profiles for the unpaid PACK beta. No guest save is uploaded.
const URL_BASE="https://pxywxgvmuxbbpztgdotk.supabase.co";
const PUBLIC_KEY="sb_publishable_JSWzWhDURdJj9nOieym8lA_zBEJf59y";
const byId=(id)=>document.getElementById(id);
const cloudKey=(uid)=>"pack-dec26-account-outbox-v2:"+uid;
const goodRevision=(v)=>Number.isSafeInteger(v)&&v>=0;
const same=(a,b)=>{if(Object.is(a,b))return true;if(!a||!b||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(x=>Object.hasOwn(b,x)&&same(a[x],b[x]))};
const readPending=(uid)=>{try {const p=JSON.parse(localStorage.getItem(cloudKey(uid)));return p&&goodRevision(p.base)&&p.state?.version===2?p:null}catch{return null}};
const writePending=(uid,p)=>{try{if(p)localStorage.setItem(cloudKey(uid),JSON.stringify(p));else localStorage.removeItem(cloudKey(uid));return true}catch{return false}};

export function mountAccount({game=window.PACK_GAME, sdk=window.supabase, mount=byId("pack-account")}={}) {
 if(!game||!mount)return;
 if(mount.dataset.cloudMounted)return;
 mount.dataset.cloudMounted="true";
 mount.innerHTML='<button type="button" id="pack-account-open" aria-haspopup="dialog">Account</button><dialog id="pack-account-dialog" aria-labelledby="pack-account-title"><header><h2 id="pack-account-title">Account</h2><button type="button" data-action="close" aria-label="Close account">×</button></header><section id="pack-account-content"></section><p id="pack-sync-message" role="status" aria-live="polite"></p></dialog>';
 const open=byId("pack-account-open"), dialog=byId("pack-account-dialog"), content=byId("pack-account-content"), status=byId("pack-sync-message");
 const db=sdk?.createClient?.(URL_BASE,PUBLIC_KEY,{auth:{storageKey:"pack-dec26-auth-v1",persistSession:true,autoRefreshToken:true,detectSessionInUrl:true},global:{fetch:(input,init)=>fetch(input,{...init,signal:AbortSignal.any?AbortSignal.any([AbortSignal.timeout(12000),...(init?.signal?[init.signal]:[])]):init?.signal})}});
 let ctx=null,generation=0,loading=false,authBusy=false,activation=null,recovery=false;
 const setText=(message)=>{status.textContent=message;open.dataset.saveStatus=message.replace(/[^a-zA-Z ]/g,"").slice(0,65);};
 const show=()=>{if(!dialog.open){if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");}};
 const form=()=>'<form id="pack-auth"><label>Email<input required type="email" name="email" autocomplete="email" maxlength="254"></label><label>Password<input required type="password" name="password" autocomplete="current-password" minlength="8" maxlength="128"></label><div class="account-actions"><button type="submit" name="mode" value="signin">Sign in</button><button type="submit" name="mode" value="signup">Create account</button></div></form><p>Guest progress stays on this device. Cloud profiles start separately. Email sign-up is in beta and may be limited to project testers.</p>';
 function render(){
  open.textContent=ctx?.phase==="ready"?"Cloud profile":"Account";
  if(!db){content.innerHTML="<p>Cloud sign-in is unavailable right now. You can still play as a guest.</p>";return}
  if(recovery){content.innerHTML='<form id="pack-password-change"><label>New password<input name="password" required type="password" autocomplete="new-password" minlength="8" maxlength="128"></label><button type="submit">Set password</button></form>';return}
  if(loading){content.innerHTML='<p>Loading your account save. No changes are being written.</p><button type="button" data-action="guest">Play as guest instead</button>';return}
  if(!ctx){content.innerHTML=form()+'<button type="button" data-action="reset">Send password reset email</button>';return}
  if(ctx.phase==="error"){content.innerHTML='<p>Could not load your cloud progress. Nothing was overwritten.</p><div class="account-actions"><button type="button" data-action="retry-load">Retry cloud load</button><button type="button" data-action="guest">Return to guest</button></div>';return}
  if(ctx.phase==="conflict"){content.innerHTML='<p>This profile changed on another device. Both copies are protected. Save a copy of this device’s pending progress before switching to the cloud version.</p><div class="account-actions"><button type="button" data-action="backup">Download local copy</button><button type="button" data-action="cloud-copy">Use cloud copy</button><button type="button" data-action="guest">Return to guest</button></div>';return}
  content.innerHTML='<p>You’re playing with cloud progress. Guest progress is separate.</p><div class="account-actions"><button type="button" data-action="sync">Sync now</button><button type="button" data-action="guest">Sign out</button></div>';
 }
 function beginGuest(message="Playing as a guest."){
  generation++;ctx=null;activation=null;loading=false;game.useGuest();game.setLocked(false);render();setText(message);
 }
 const active=(job)=>ctx===job&&job.generation===generation;
 async function rpc(name,args={}){
  const {data,error}=await db.rpc(name,args);
  if(error)throw error;
  if(!data||typeof data!=="object"||!goodRevision(data.revision))throw Error("Unexpected cloud reply");
  return data;
 }
 async function sync(job){
  if(!active(job)||job.phase!=="ready"||!job.pending)return;
  if(job.inflight)return job.inflight;
  job.inflight=(async()=>{
   while(active(job)&&job.phase==="ready"&&job.pending){
    const pending=job.pending;
    try{
     setText("Saving to cloud…");
     const out=await rpc("pack_write_save",{p_expected_revision:job.revision,p_state:pending.state});
     if(!active(job))return;
     if(out.ok!==true){
      const remote=await rpc("pack_read_save");
      if(!active(job))return;
      if(remote.found&&same(remote.state,pending.state))job.revision=remote.revision;
      else {job.phase="conflict";job.remote=remote;game.setLocked(true);render();setText("Different progress exists on this account. Nothing was overwritten.");show();return;}
     } else job.revision=out.revision;
     if(job.pending===pending)job.pending=null;
     if(job.pending)job.pending.base=job.revision;
     writePending(job.uid,job.pending);setText("Cloud progress saved.");
    }catch{if(active(job)){const kept=writePending(job.uid,job.pending);setText(kept?"Cloud sync paused. Progress is backed up on this device.":"Cloud sync paused. Keep PACK open to protect unsaved progress.");}return}
   }
  })().finally(()=>{job.inflight=null;});
  return job.inflight;
 }
 async function useAccount(session,{retry=false}={}){
  if(!session?.user?.id){if(ctx||loading)beginGuest();return}
  const uid=session.user.id;
  if(!retry&&ctx?.uid===uid)return activation;
  const job={uid,generation:++generation,phase:"loading",revision:0,pending:null,inflight:null};ctx=job;loading=true;game.setLocked(true);render();setText("Loading cloud progress…");
  activation=(async()=>{
   try{
    const {data,error}=await db.auth.getUser();
    if(error||data?.user?.id!==uid)throw Error("Account changed");
    if(!active(job))return;
    let remote=await rpc("pack_read_save");
    if(!active(job))return;
    if(typeof remote.found!=="boolean"||(remote.found&&(!remote.state||remote.revision===0)))throw Error("Unexpected save");
    job.revision=remote.revision;
    const pending=readPending(uid);
    if(pending&&pending.base!==remote.revision&&(!remote.found||!same(pending.state,remote.state))){
      job.pending=pending;job.remote=remote;job.phase="conflict";loading=false;render();setText("Different progress exists on this account. Nothing was overwritten.");show();return;
    }
    if(pending&&remote.found&&same(pending.state,remote.state))writePending(uid,null);
    else if(pending)job.pending=pending;
    else if(!remote.found){job.pending={base:0,state:game.newSave()};writePending(uid,job.pending);}
    const state=job.pending?.state??remote.state;
    if(game.loadSave(state,{scope:"account"})===false)throw Error("Incompatible save");
    if(!active(job))return;
    job.phase="ready";loading=false;game.setLocked(false);render();
    if(job.pending)await sync(job);else setText("Cloud progress loaded.");
   }catch{if(active(job)){job.phase="error";loading=false;render();setText("Couldn’t load your cloud save. Your guest and cloud saves are unchanged.");show();}}
  })();return activation;
 }
 const leave=async()=>{
  if(authBusy)return;authBusy=true;
  try{
   const current=ctx;
   if(current?.phase==="ready")await sync(current);
   if(current?.pending&&!writePending(current.uid,current.pending)){setText("Can’t back up pending progress. Retry sync before signing out.");return}
   const {error}=await db.auth.signOut({scope:"local"});
   if(error)throw error;
   if(ctx||loading)beginGuest();else setText("Playing as a guest.");
  }catch{setText("Couldn’t sign out. Try again.")}finally{authBusy=false;}
 };
 window.addEventListener("pack:change",event=>{
  if(event.detail?.scope!=="account"||ctx?.phase!=="ready")return;
  const state=event.detail.state;
  if(!state||state.version!==2)return;
  ctx.pending={base:ctx.revision,state:structuredClone(state)};
  writePending(ctx.uid,ctx.pending);void sync(ctx);
 });
 window.addEventListener("online",()=>{if(ctx)void sync(ctx)});
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&ctx)void sync(ctx)});
 open.addEventListener("click",()=>{render();show();});
 dialog.addEventListener("click",async(e)=>{
  const action=e.target.closest?.("[data-action]")?.dataset.action;
  if(!action)return;
  if(action==="close"){if(dialog.close)dialog.close();else dialog.removeAttribute("open");return;}
  if(!db)return;
  if(action==="guest")return leave();
  if(action==="sync"&&ctx){if(!ctx.pending)setText("Cloud progress is up to date.");else void sync(ctx);return;}
  if(action==="retry-load"&&ctx){const r=await db.auth.getSession();return useAccount(r.data?.session,{retry:true});}
  if(action==="backup"&&ctx?.pending){
   const object=globalThis.URL.createObjectURL(new Blob([JSON.stringify(ctx.pending.state,null,2)],{type:"application/json"}));
   const a=document.createElement("a");a.href=object;a.download="pack-device-progress.json";a.click();setTimeout(()=>globalThis.URL.revokeObjectURL(object),1000);return;
  }
  if(action==="cloud-copy"&&ctx?.remote?.found&&window.confirm("Use the cloud copy on this device? Download the device copy first if you want to keep it.")){
   const job=ctx;
   if(game.loadSave(job.remote.state,{scope:"account"})===false){setText("The cloud copy can’t be opened.");return}
   job.revision=job.remote.revision;job.pending=null;writePending(job.uid,null);job.phase="ready";game.setLocked(false);render();setText("Cloud copy loaded.");return
  }
  if(action==="reset"){
   const email=content.querySelector('[name="email"]');
   if(!email?.value||!email.checkValidity()){email?.reportValidity();email?.focus();return}
   if(authBusy)return;authBusy=true;setText("Requesting reset…");
   try{const {error}=await db.auth.resetPasswordForEmail(email.value.trim(),{redirectTo:location.origin+location.pathname});if(error)throw error;setText("If this email has an account, check its inbox.");}
   catch{setText("Couldn’t request a reset. Wait a moment and try again.");}finally{authBusy=false;}
  }
 });
 dialog.addEventListener("submit",async(e)=>{
  e.preventDefault();if(!db||authBusy)return;
  authBusy=true;const fd=new FormData(e.target);const mode=e.submitter?.value||"signin";
  for(const b of e.target.querySelectorAll("button"))b.disabled=true;
  try{
   if(e.target.id==="pack-password-change"){const {error}=await db.auth.updateUser({password:fd.get("password")});if(error)throw error;recovery=false;render();setText("Password updated.");}
   else{
    setText(mode==="signup"?"Creating your profile…":"Signing in…");
    const credentials={email:fd.get("email").trim(),password:fd.get("password")};
    const {data,error}=mode==="signup"?await db.auth.signUp({...credentials,options:{emailRedirectTo:location.origin+location.pathname}}):await db.auth.signInWithPassword(credentials);
    if(error)throw error;
    if(data.session)await useAccount(data.session);
    else setText("Check your inbox to confirm the email, then sign in.");
   }
  }catch(err){const problem=String(err?.message||"");setText(err?.code==="email_address_not_authorized"?"Email sign-up is limited to project testers. You can keep playing as a guest.":/Email not confirmed/i.test(problem)?"Confirm your email before signing in.":/Invalid login credentials/i.test(problem)?"Email or password didn’t match.":/rate limit/i.test(problem)?"Too many attempts. Wait a few minutes and try again.":"Couldn’t finish. Try again in a moment.");}
  finally{authBusy=false;for(const b of e.target.querySelectorAll("button"))b.disabled=false;}
 });
 render();
 if(!db)return;
 db.auth.onAuthStateChange((event,session)=>{setTimeout(()=>{
  if(event==="PASSWORD_RECOVERY"){recovery=true;show();render();}
  if(event==="SIGNED_OUT"){recovery=false;if(ctx||loading)beginGuest();}
  else if(session)void useAccount(session);
 },0);});
 void db.auth.getSession().then(({data})=>{if(data?.session)void useAccount(data.session)}).catch(()=>{});
}
function start(){
 if(window.supabase||document.readyState==="complete")mountAccount();
 else window.addEventListener("load",()=>mountAccount(),{once:true});
}
if(window.PACK_GAME)start();else window.addEventListener("pack:ready",start,{once:true});

