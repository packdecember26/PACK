export const GUEST_KEY="pack-guest-v002", LEGACY_KEY="pack-v001";
export const RARITIES=[
 {name:"Common",odds:65,m:1},{name:"Uncommon",odds:23,m:1.4},{name:"Rare",odds:9,m:2},
 {name:"Epic",odds:2.5,m:3},{name:"Legendary",odds:.5,m:5}
];
export const FATES=[
 ["Sister","Cleric","✟","The candles never go out."],["Mercenary","Warrior","⚔","No banner, no masters."],
 ["Crimson","Assassin","♠","The scarlet flash comes last."],["Chapel","Guardian","♜","An altar that learned to move."],
 ["Eclipse","Assassin","☾","Goes where the lights don't."],["Ivory","Guardian","♛","Holds the line without a word."],
 ["Rosary","Cleric","✥","Each bead remembers a name."],["Greyblade","Warrior","†","The blade is older than its bearer."],
 ["Faith","Cleric","✧","Her halo still catches a signal."]
].map(([name,role,symbol,flavor])=>({name,role,symbol,flavor}));
const BY_NAME=new Map(FATES.map(x=>[x.name,x]));
export const STAGES=[
 {name:"Rust Gate",line:"Opening trial",hint:"Your lead takes most hits. Open a pack to get your first Fates.",enemies:[[3,0,1],[1,0,1]],scale:.66,units:150},
 {name:"Glass Yard",line:"Fast flankers",hint:"Assassins strike the back line. Put a tougher Fate behind your Cleric.",enemies:[[4,0,2],[1,0,1],[2,0,2]],scale:.74,units:225},
 {name:"Ash Basilica",line:"Sustained healing",hint:"Clerics heal injured allies. An Assassin can take theirs out early.",enemies:[[5,1,2],[0,1,1],[4,0,2]],units:325},
 {name:"Hollow Engine",line:"Armored frontline",hint:"Warriors ignore part of enemy Defense.",enemies:[[3,1,3],[8,1,3],[7,1,3]],units:470},
 {name:"Silent Orbit",line:"Elite formation",hint:"Fight to fund upgrades. Fuse duplicates without spending Units.",enemies:[[5,2,3],[6,2,3],[2,2,4]],units:650},
 {name:"Black Meridian",line:"Final trial",hint:"Build around a tough lead, strong damage, and steady healing.",enemies:[[3,3,4],[8,2,5],[4,3,4]],units:930}
];
const INT_MAX=Number.MAX_SAFE_INTEGER;
const nonneg=(n,max=INT_MAX)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const unitText=n=>n.toLocaleString("en-US");
const canonical=(name,r)=>name.toLowerCase()+"-"+r;
const validR=x=>Number.isInteger(x)&&x>=0&&x<RARITIES.length;
const uniq=a=>[...new Set(a)];
export const newSave=()=>({version:2,units:1500,xp:0,level:1,owned:[],team:[],opened:0,wins:0,losses:0,cleared:[]});
const meta=(name,r,lv=1,copies=0)=>({id:canonical(name,r),name,role:BY_NAME.get(name).role,r,lv,copies});
export function normalizeSave(d){
 if(!d||d.version!==2||!nonneg(d.units)||!nonneg(d.xp,99)||!nonneg(d.level)||d.level<1||!nonneg(d.opened)||!nonneg(d.wins)||!nonneg(d.losses)||!Array.isArray(d.owned)||!Array.isArray(d.team)||!Array.isArray(d.cleared))return null;
 const owned=[], ids=new Set();
 for(const f of d.owned){
  if(!f||!BY_NAME.has(f.name)||!validR(f.r)||f.id!==canonical(f.name,f.r)||!nonneg(f.lv,100000)||f.lv<1||!nonneg(f.copies)||ids.has(f.id))return null;
  owned.push(meta(f.name,f.r,f.lv,f.copies));ids.add(f.id);
 }
 if(d.team.length>3||new Set(d.team).size!==d.team.length||!d.team.every(id=>ids.has(id)))return null;
 const cleared=uniq(d.cleared);
 if(cleared.length!==d.cleared.length||!cleared.every((i,k)=>i===k&&i<STAGES.length))return null;
 return {version:2,units:d.units,xp:d.xp,level:d.level,owned,team:[...d.team],opened:d.opened,wins:d.wins,losses:d.losses,cleared};
}
export function migrateLegacy(d){
 if(!d||!Array.isArray(d.owned)||!Array.isArray(d.team)||!nonneg(d.units))return null;
 const s=newSave(), seen=new Map(), ids=new Map();
 for(const key of ["units","xp","level","opened","wins","losses"])if(nonneg(d[key]))s[key]=d[key];
 s.level=Math.min(INT_MAX,Math.max(1,s.level)+Math.floor(s.xp/100));s.xp%=100;
 for(const f of d.owned){
  if(!f||!BY_NAME.has(f.name)||!validR(f.r)||!nonneg(f.id))continue;
  const lv=nonneg(f.lv,100000)&&f.lv>0?f.lv:1,newF=meta(f.name,f.r,lv),old=seen.get(newF.id);
  if(old){old.copies+=Math.max(1,Math.min(old.lv,lv));old.lv=Math.max(old.lv,lv);}
  else seen.set(newF.id,newF);
  ids.set(f.id,newF.id);
 }
 s.owned=[...seen.values()];s.team=uniq(d.team.map(x=>ids.get(x)).filter(Boolean)).slice(0,3);
 return normalizeSave(s);
}
function roll(rng){let p=rng()*100;for(let i=0;i<RARITIES.length;i++){p-=RARITIES[i].odds;if(p<0)return i;}return 4;}
export function openPacks(s,n,rng=Math.random){
 if(![1,3].includes(n)||s.units<200*n)return null;
 const opened=Array.from({length:n},()=>meta(FATES[Math.floor(rng()*FATES.length)].name,roll(rng)));
 s.units-=200*n;s.opened=Math.min(INT_MAX,s.opened+n);
 const out=opened.map(f=>{
  const prior=s.owned.find(x=>x.id===f.id);
  if(prior)prior.copies=Math.min(INT_MAX,prior.copies+1);
  else{s.owned.push(f);if(s.team.length<3)s.team.push(f.id);}
  return {...f,duplicate:!!prior};
 });
 return out.sort((a,b)=>b.r-a.r);
}
export const trainingCost=f=>50*f.lv;
export function upgrade(s,id,mode){
 const f=s.owned.find(x=>x.id===id);
 if(!f||f.lv>=100000||!["units","copy"].includes(mode))return false;
 if(mode==="copy"){if(!f.copies)return false;f.copies--;}
 else{const fee=trainingCost(f);if(s.units<fee)return false;s.units-=fee;}
 f.lv++;return true;
}
export function stats(f){
 const m=RARITIES[f.r].m, g=Math.pow(1.12,Math.min(f.lv-1,45));
 const [hp,atk,def,heal]=({Guardian:[180,21,20,0],Warrior:[130,34,9,0],Assassin:[94,45,7,0],Cleric:[112,21,8,30]})[f.role];
 return {hp:Math.ceil(hp*m*g),atk:Math.ceil(atk*m*g),def:Math.ceil(def*m*g),heal:Math.ceil(heal*m*g)};
}
export function teamMove(s,id,offset){
 const i=s.team.indexOf(id),j=i+offset;
 if(i<0||Math.abs(offset)!==1||j<0||j>=s.team.length)return false;
 [s.team[i],s.team[j]]=[s.team[j],s.team[i]];return true;
}
export function stageEnemy(i){
 const st=STAGES[i];if(!st)return [];
 return st.enemies.map(([k,r,lv],n)=>{
  const f=meta(FATES[k].name,r,lv), scale=st.scale??1;
  return {...f,id:"enemy-"+n,...Object.fromEntries(Object.entries(stats(f)).map(([k,v])=>[k,Math.round(v*scale)]))};
 });
}
export function simulate(s,index){
 if(!Number.isInteger(index)||!STAGES[index]||index>s.cleared.length||!s.team.length)return null;
 const allies=s.team.map(id=>s.owned.find(x=>x.id===id)).filter(Boolean).map(x=>({...x,...stats(x)}));
 const enemies=stageEnemy(index);
 if(!allies.length)return null;
 const a=allies.map(x=>({...x,hull:x.hp})),b=enemies.map(x=>({...x,hull:x.hp}));
 const history=[];
 for(let round=1;round<=28&&a.some(x=>x.hull)&&b.some(x=>x.hull);round++){
  const events=[];
  for(const [side,other] of [[a,b],[b,a]])for(const f of side){
   if(f.hull<=0)continue;
   const living=other.filter(x=>x.hull>0);if(!living.length)break;
   const wounded=side.filter(x=>x.hull>0&&x.hull<.72*x.hp).sort((x,y)=>x.hull/x.hp-y.hull/y.hp);
   if(f.heal&&wounded.length&&round<17){const t=wounded[0],amount=Math.min(t.hp-t.hull,f.heal);t.hull+=amount;events.push(f.name+" heals "+t.name+" +"+amount);continue;}
   const t=f.role==="Assassin"?living.at(-1):living[0];
   const block=f.role==="Warrior"?.3:.62;
   const d=Math.max(3,Math.ceil((f.atk-t.def*block)*(round>=17?1.6:1)));
   t.hull=Math.max(0,t.hull-d);events.push(f.name+" hits "+t.name+" −"+d);
  }
  history.push({round,allies:a.map(x=>x.hull),enemies:b.map(x=>x.hull),events});
 }
 return {allies,enemies,history,won:!b.some(x=>x.hull)&&a.some(x=>x.hull)};
}
export function reward(s,index,won){
 const first=won&&!s.cleared.includes(index), xp=won?(first?40:20):5;
 const units=won?(first?STAGES[index].units:Math.floor(STAGES[index].units*.43)):Math.floor(35+index*5);
 if(first)s.cleared.push(index);
 if(won)s.wins=Math.min(INT_MAX,s.wins+1);else s.losses=Math.min(INT_MAX,s.losses+1);
 s.units=Math.min(INT_MAX,s.units+units);s.xp+=xp;
 if(s.xp>=100){s.xp-=100;s.level=Math.min(INT_MAX,s.level+1);}
 return {first,xp,units};
}
if(typeof document!=="undefined"){
 const root=document.querySelector("#game"),nav=document.querySelector("#nav");
 let guest=newSave(),s=guest,scope="guest",locked=false,saveError=false,migrated=false,tab="summon",filter="all",sort="rarity",opened=null,detail=null,battle=null,notice="",stage=0,timer=0,epoch=0,speed=1;
 try{
  const local=normalizeSave(JSON.parse(localStorage.getItem(GUEST_KEY)));
  const legacy=local?null:migrateLegacy(JSON.parse(localStorage.getItem(LEGACY_KEY)));
  guest=local??legacy??guest;s=guest;migrated=!!legacy;
  if(legacy)localStorage.setItem(GUEST_KEY,JSON.stringify(legacy));
 }catch{saveError=true;}
 const snapshot=()=>JSON.parse(JSON.stringify(s));
 function closeBattle(){clearTimeout(timer);battle=null;epoch++;}
 function resetView(){closeBattle();opened=null;detail=null;stage=Math.min(s.cleared.length,STAGES.length-1);tab="summon";notice="";}
 function loadSave(state,options={scope:"account"}){
  const next=normalizeSave(state);
  if(!next||!["guest","account"].includes(options.scope))return false;
  scope=options.scope;s=next;if(scope==="guest")guest=next;resetView();render();return true;
 }
 function useGuest(){scope="guest";s=guest;resetView();render();}
 function setLocked(on){locked=!!on;render();}
 window.PACK_GAME={snapshot,loadSave,useGuest,newSave,setLocked,revision:2};
 function write(){
  if(scope==="guest"){
   guest=s;
   try{localStorage.setItem(GUEST_KEY,JSON.stringify(s));saveError=false;}catch{saveError=true;}
  }
  window.dispatchEvent(new CustomEvent("pack:change",{detail:{state:snapshot(),scope}}));
 }
 const b=(text,action,id="",type="ghost",disabled=false)=>'<button type="button" data-action="'+action+'"'+(id!==""?' data-id="'+id+'"':"")+' class="'+type+'"'+(locked||disabled?" disabled":"")+'>'+text+'</button>';
 const header=(k,t,d="")=>'<section class="heading"><p>'+k+'</p><h1>'+t+'</h1>'+(d?'<div>'+d+'</div>':"")+'</section>';
 const badge=r=>'<span class="badge">'+RARITIES[r].name+'</span>';
 const classes=["Cleric","Warrior","Assassin","Guardian"];
 const roles={Cleric:"Heals injured allies",Warrior:"Partially ignores Defense",Assassin:"Targets the backline",Guardian:"Absorbs hits from the lead slot"};
 function sigil(f,mini=false){
  const p={
   Guardian:'<path d="M50 18 78 30v24c-4 12-14 24-28 31C36 77 25 66 22 54V30Z"/><path d="M50 24v54M31 41h38"/>',
   Cleric:'<circle cx="50" cy="38" r="17"/><path d="M50 17v68M27 64h46m-38 12 15-24 15 24z"/>',
   Assassin:'<path d="M70 20A34 34 0 1 0 80 68C57 80 31 58 52 32z"/><circle cx="72" cy="40" r="4"/><path d="m60 64 15-9 11 5"/>',
   Warrior:'<path d="m21 20 16 5 43 49-7 7-48-43zM79 20l-16 5-43 49 7 7 48-43zM30 62l12 12m30-12L60 74"/>'
  }[f.role];
  return '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="'+(mini?2.2:1.65)+'" aria-hidden="true"><circle cx="50" cy="50" r="45" opacity=".26"/><path d="M50 2 98 50 50 98 2 50Z" opacity=".22"/>'+p+'</svg>';
 }
 function portrait(f){
  const fate=BY_NAME.get(f.name);
  if(!fate)return sigil(f);
  return sigil(f)+'<img class="fate-art" src="./assets/fates/'+fate.name.toLowerCase()+'.webp" alt="" width="1024" height="1536" decoding="async">';
 }
 function card(f,mode="collection"){
  const tag=mode==="collection"?"button":"div", wired=tag==="button"?' type="button" data-action="inspect" data-id="'+f.id+'"':"";
  return '<'+tag+wired+' class="card t'+f.r+'"><div class="sigil fate-portrait">'+portrait(f)+'</div>'+badge(f.r)+'<strong>'+f.name+'</strong><small>'+f.role+' · Lv '+f.lv+'</small>'+
   '<span class="card-note">'+(mode==="reveal"?(f.duplicate?"+1 DUPLICATE":"NEW FATE"):(s.team.includes(f.id)?"IN SQUAD":f.copies?f.copies+" DUPLICATE"+(f.copies===1?"":"S"):"RESERVE"))+'</span></'+tag+'>';
 }
 function summonView(){
  const hero=opened?'<div class="reveal" data-count="'+opened.length+'" aria-live="polite">'+opened.map(f=>card(f,"reveal")).join("")+'</div>':
   '<div class="vault" aria-hidden="true"><i></i><i></i><div class="foil"><span>STANDARD SERIES</span>'+sigil(BY_NAME.get("Sister"))+'<strong>PACK</strong><span>FATE RECRUITMENT</span></div></div>';
  return header("STANDARD BANNER","Summon Fates",opened?"Added to your collection.":s.opened?"":"Open your first pack. Your first three unique Fates deploy automatically.")+hero+
   '<div class="dual">'+b('Summon 1<small>200 Units</small>',"summon",1,"bright",s.units<200)+b('Summon 3<small>600 Units</small>',"summon",3,"ghost",s.units<600)+'</div>'+
   (opened?'<div class="dual">'+b("Open collection","tab","fates")+b("Take the arena","tab","battle","ghost",!s.team.length)+'</div>':"")+
   '<div class="rates" aria-label="Odds per pull">'+RARITIES.map((r,i)=>'<div class="t'+i+'"><strong>'+r.odds+'%</strong><small>'+r.name+'</small></div>').join("")+'</div>'+
   '<p class="fine">Odds are per pull. All nine Fates are equally likely within each rarity. '+unitText(s.opened)+' opened.</p>';
 }
 function collectionView(){
  const f=s.owned.find(x=>x.id===detail);
  if(f){
   const st=stats(f),slot=s.team.indexOf(f.id);
   return header(f.role.toUpperCase(),f.name,roles[f.role])+'<div class="detail">'+card(f,"detail")+'<dl>'+Object.entries(st).map(([k,v])=>'<div><dt>'+k.toUpperCase()+'</dt><dd>'+v+'</dd></div>').join("")+'<div><dt>COPIES</dt><dd>'+f.copies+'</dd></div></dl></div>'+
    '<p class="fine">'+BY_NAME.get(f.name).flavor+'</p><div class="dual">'+b("Fuse 1 duplicate","upgrade","copy","bright",!f.copies||f.lv>=100000)+b("Train · "+unitText(trainingCost(f))+" Units","upgrade","units","ghost",s.units<trainingCost(f)||f.lv>=100000)+'</div>'+
    '<div class="dual">'+b(slot>=0?"Remove from squad":"Deploy to squad","deploy",f.id,"ghost",slot<0&&s.team.length>=3)+b("Back to Fates","back")+'</div>'+
    (slot<0&&s.team.length>=3?'<p class="fine">Squad full. Remove a Fate in Squad to make room.</p>':"");
  }
  const list=s.owned.filter(x=>filter==="all"||x.role===filter).sort((a,c)=>sort==="name"?a.name.localeCompare(c.name)||c.r-a.r:sort==="level"?c.lv-a.lv||c.r-a.r:c.r-a.r||c.lv-a.lv||a.name.localeCompare(c.name));
  return header("COLLECTION",unitText(s.owned.length)+" / 45 Fates","Deploy, train with Units, or fuse duplicates for free.")+
   '<div class="filters"><label>Role<select id="role-filter">'+["all",...classes].map(x=>'<option value="'+x+'"'+(filter===x?" selected":"")+'>'+(x==="all"?"All roles":x)+'</option>').join("")+'</select></label>'+
   '<label>Sort<select id="collection-sort">'+[["rarity","Rarity"],["level","Level"],["name","Name"]].map(([x,n])=>'<option value="'+x+'"'+(sort===x?" selected":"")+'>'+n+'</option>').join("")+'</select></label></div>'+
   (list.length?'<div class="cards">'+list.map(x=>card(x)).join("")+'</div>':'<div class="empty">'+(s.owned.length?'No Fates in this role.':'No Fates yet. Summon your first pack.')+'</div>')+
   (!s.owned.length?b("Go to Summon","tab","summon","bright"):"");
 }
 function squadView(){
  return header("FORMATION",s.team.length+" / 3 deployed","Guardians protect the lead. Assassins attack the rear. Put a Cleric where they can keep healing.")+
   '<div class="slots">'+[0,1,2].map(i=>{
    const f=s.owned.find(x=>x.id===s.team[i]);const position=i===0?"LEAD":i===1?"CENTER":"REAR";
    if(!f)return '<div class="slot"><span class="slot-index">'+position+'</span><span>Empty</span>'+b("Recruit","tab","fates")+'</div>';
    return '<div class="slot t'+f.r+'"><span class="slot-index">'+position+'</span><span class="slot-fate"><strong>'+f.name+'</strong><small>'+f.role+' · Lv '+f.lv+'</small></span>'+
     '<div class="slot-buttons">'+(i?b("Move up","move",f.id):"")+b("Remove","deploy",f.id)+'</div></div>';
   }).join("")+'</div><div class="dual">'+b("Open collection","tab","fates")+b("Enter arena","tab","battle","bright",!s.team.length)+'</div>';
 }
 function battleFates(rows,hulls){return '<div class="battle-squad">'+rows.map((f,i)=>'<div class="fighter t'+f.r+(hulls[i]===0?' ko':'')+'"><div class="fighter-name"><strong>'+f.name+'</strong><small>'+f.role+'</small></div><progress max="'+f.hp+'" value="'+hulls[i]+'" aria-label="'+f.name+' HP"></progress><small>'+hulls[i]+' / '+f.hp+' HP</small></div>').join("")+'</div>';}
 function battleView(){
  const st=STAGES[stage];
  if(battle){
   const r=battle.result,h=battle.frame>=0?r.history[battle.frame]:null;
   const over=battle.over,summary=battle.reward;
   return header("ARENA "+(stage+1),over?(r.won?"Victory":"Defeat"):st.name,over?("+"+summary.units+" Units · +"+summary.xp+" XP"+(summary.first?" · FIRST CLEAR":"")):('<span id="round-counter">Round '+(h?.round??0)+'</span>'))+
    '<div class="battleboard"><strong>OPPOSITION</strong>'+battleFates(r.enemies,h?.enemies??r.enemies.map(f=>f.hp))+
    '<div class="versus">VS</div><strong>YOUR SQUAD</strong>'+battleFates(r.allies,h?.allies??r.allies.map(f=>f.hp))+'</div>'+
    '<div class="log" aria-label="Last round events">'+(h?h.events.slice(-4).map(x=>'<span>'+x+'</span>').join(""):'<span>Formations locked.</span>')+'</div>'+
    (over?'<div class="dual">'+b("Back to arenas","close-battle","","bright")+b(r.won?"Summon more":"Strengthen squad","tab",r.won?"summon":"fates")+'</div>':'<div class="dual">'+b("Speed ×"+speed,"speed")+b("Finish now","skip","","bright")+'</div>');
  }
  return header("SECTOR 01","Arena",unitText(s.wins)+" wins · "+unitText(s.losses)+" losses")+
   '<div class="stages">'+STAGES.map((x,i)=>b('<b>'+String(i+1).padStart(2,"0")+'</b><span><strong>'+x.name+'</strong><small>'+x.line+'</small></span><small>'+(i<s.cleared.length?"CLEARED":i===s.cleared.length?"READY":"LOCKED")+'</small>',"stage",i,"stage"+(i===stage?" chosen":""),i>s.cleared.length)).join("")+'</div>'+
   '<details class="intel" open><summary>'+st.name+' · opposition</summary><div>'+stageEnemy(stage).map(f=>'<span class="t'+f.r+'">'+f.name+' · '+f.role+' · Lv '+f.lv+'</span>').join("")+'</div><p>'+st.hint+'</p><p>First clear '+st.units+' Units · Replay '+Math.floor(st.units*.43)+' Units</p></details>'+
   b(s.team.length?"Start auto-battle":"Summon a Fate first",s.team.length?"fight":"tab",s.team.length?"":"summon","bright");
 }
 function render(focus=false){
  document.querySelector("#level").textContent=unitText(s.level);document.querySelector("#units").textContent=unitText(s.units);
  document.querySelector("#xp").value=s.xp;document.querySelector("#xp-text").textContent=s.xp+" / 100 XP";
  document.querySelector("#save-label").textContent=scope==="account"?"ACCOUNT SESSION":saveError?"SAVE UNAVAILABLE":"GUEST · SAVED ON THIS DEVICE";
  nav.innerHTML=[["summon","Summon"],["fates","Fates"],["squad","Squad"],["battle","Battle"]].map(([id,t])=>'<button type="button" data-action="tab" data-id="'+id+'"'+(id===tab?' aria-current="page"':"")+(locked||battle&&!battle.over?" disabled":"")+'>'+t+'</button>').join("");
  root.innerHTML=(locked?'<div class="empty" role="status">Opening account save…</div>':(tab==="summon"?summonView():tab==="fates"?collectionView():tab==="squad"?squadView():battleView())+
   (notice?'<p class="notice" role="status">'+notice+'</p>':"")+(migrated&&scope==="guest"&&tab==="summon"?'<p class="fine">Your prior guest progress was imported on this device. The original save is unchanged.</p>':""));
  if(focus)root.focus({preventScroll:true});
 }
 function start(){
  const r=simulate(s,stage);if(!r||battle)return;
  battle={result:r,stage,frame:-1,over:false,reward:null,epoch:++epoch};speed=1;render(true);schedule();
 }
 function finish(){
  if(!battle||battle.over)return;
  clearTimeout(timer);battle.frame=battle.result.history.length-1;battle.over=true;
  battle.reward=reward(s,battle.stage,battle.result.won);write();render(true);
 }
 function paintBattle(){
  const h=battle.result.history[battle.frame];
  const counter=root.querySelector("#round-counter");if(counter)counter.textContent="Round "+h.round;
  const groups=root.querySelectorAll(".battle-squad");
  for(const [i,hulls,rows] of [[0,h.enemies,battle.result.enemies],[1,h.allies,battle.result.allies]]){
   groups[i]?.querySelectorAll(".fighter").forEach((f,j)=>{
    const current=hulls[j];
    f.classList.toggle("ko",current===0);f.querySelector("progress").value=current;
    f.lastElementChild.textContent=current+" / "+rows[j].hp+" HP";
   });
  }
  const log=root.querySelector(".log");
  if(log)log.innerHTML=h.events.slice(-4).map(x=>'<span>'+x+'</span>').join("");
 }
 function schedule(){
  clearTimeout(timer);const k=epoch, pace=matchMedia("(prefers-reduced-motion: reduce)").matches?120:525;
  timer=setTimeout(()=>{
   if(k!==epoch||!battle||battle.over)return;
   battle.frame++;
   if(battle.frame>=battle.result.history.length-1)finish();else{paintBattle();schedule();}
  },pace/speed);
 }
 function act(e){
  const button=e.target.closest("button[data-action]");if(!button||button.disabled||locked)return;
  const {action,id}=button.dataset;
  if(battle&&!battle.over){if(action==="skip")finish();if(action==="speed"){speed=speed===1?2:speed===2?4:1;button.textContent="Speed ×"+speed;schedule();}return;}
  notice="";
  if(action==="tab"&&["summon","fates","squad","battle"].includes(id)){tab=id;detail=null;closeBattle();}
  else if(action==="summon"){const result=openPacks(s,Number(id));if(!result)return;opened=result;write();}
  else if(action==="inspect"&&s.owned.some(x=>x.id===id))detail=id;
  else if(action==="back")detail=null;
  else if(action==="upgrade"&&upgrade(s,detail,id)){notice=id==="copy"?"Duplicate fused. Level increased.":"Training complete. Level increased.";write();}
  else if(action==="deploy"&&s.owned.some(x=>x.id===id)){
   if(s.team.includes(id)){s.team=s.team.filter(x=>x!==id);notice="Removed from squad.";}
   else if(s.team.length<3){s.team.push(id);notice="Added to squad.";}
   else return;write();
  }
  else if(action==="move"&&teamMove(s,id,-1))write();
  else if(action==="stage"&&Number(id)<=s.cleared.length&&STAGES[Number(id)])stage=Number(id);
  else if(action==="fight")return start();
  else if(action==="close-battle"){closeBattle();stage=Math.min(s.cleared.length,STAGES.length-1);}
  render(true);
 }
 root.addEventListener("click",act);nav.addEventListener("click",act);
 root.addEventListener("change",e=>{if(e.target.id==="role-filter"&&["all",...classes].includes(e.target.value))filter=e.target.value;else if(e.target.id==="collection-sort"&&["rarity","level","name"].includes(e.target.value))sort=e.target.value;else return;render();root.querySelector("#"+e.target.id)?.focus({preventScroll:true});});
 render();window.dispatchEvent(new CustomEvent("pack:ready",{detail:{revision:2}}));
}
