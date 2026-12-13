import {byFateName} from './roster.mjs?v=0.0.13';
import {CLASS,classOf} from './classes.mjs?v=0.0.13';
import {SAVE_KEY,PACK_COST,R,CHARTER,newSave,normalizeSave,team,fighterRole,starterAvailable,openPacks,catalogFates,train,trainingCost,createBattle,advanceBattle} from './engine.mjs?v=0.0.13';
import {arenaMarkup,paintArena} from './arena.mjs?v=0.0.13';
import {fateArt} from './fate-art.mjs?v=0.0.13';
const app=document.querySelector('#app'),menu=document.querySelector('#menu-toggle'),sections=document.querySelector('#sections');
const tabNames=['packs','fates','charter','battle'];
let finishingTimer, lastTick=0, s=newSave(),tab='packs',pulls=[],b=null,speed=1,timer,saveOk=true;
try {const raw=localStorage.getItem(SAVE_KEY);if(raw)s=normalizeSave(JSON.parse(raw));} catch {saveOk=false;}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(s));saveOk=true;}catch{saveOk=false;}}
const money=n=>n.toLocaleString('en-US')+' ◈';
const button=(label,action,val='',cls='',disabled=false)=>'<button type="button" class="'+cls+'" data-action="'+action+'" data-val="'+val+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
function menuState(isOpen,focus=false){
 if(isOpen===!sections.hidden)return;
 sections.hidden=!isOpen;menu.setAttribute('aria-expanded',String(isOpen));
 if(focus)(isOpen?sections.querySelector('[aria-current]'):menu)?.focus();
}
menu.addEventListener('click',()=>menuState(sections.hidden,true));
sections.addEventListener('click',e=>{const t=e.target.closest('button[data-nav]')?.dataset.nav;if(t){go(t);menu.focus();}});
document.addEventListener('click',e=>{if(!sections.hidden&&!e.target.closest('.corner'))menuState(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sections.hidden){e.preventDefault();menuState(false,true);}});
function go(t){if(!tabNames.includes(t))return;tab=t;menuState(false);render();window.scrollTo(0,0);}
function card(f,mode=''){
 const r=R[f.r],deployed=s.team.includes(f.id);
 const portrait=byFateName.get(f.name);
 const art=portrait?'<img class="fate-portrait" src="./assets/fates/'+portrait.slug+'.webp" alt="" loading="lazy" decoding="async">':fateArt(f.name);
 const stats='<div class="stats" title="'+CLASS[classOf(f)][2]+'">HP '+f.hp+' · ATK '+f.atk+(f.heal?' · HEAL '+f.heal:'')+'</div>';

 return '<article class="card-wrap '+(mode==='pull'?'reveal':'')+'" style="--c:'+r[2]+'"><div class="fate-face"><div class="grade">'+r[0]+'</div>'+art+'<div class="fate-caption"><strong class="name">'+f.name+'</strong><small>'+classOf(f)+' · Lv '+f.lv+'</small></div></div>'+stats+
 (mode==='collection'?button(deployed?'Remove':'Deploy','equip',f.id,'',!deployed&&s.team.length>=3)+button(f.lv>=5?'Max level':'Train · '+money(trainingCost(f)),'train',f.id,'',f.lv>=5||s.units<trainingCost(f)):'')+
 (mode==='team'?(s.team[0]===f.id?'<small class="lead-tag">Lead</small>':button('Make lead','lead',f.id)):'')+'</article>';
}
const grid=(party,mode)=>'<div class="grid">'+party.map(f=>card(f,mode)).join('')+'</div>';
function reward(f){return 'First clear · '+money(f.reward)+' · '+f.xp+' XP';}
function nextCharter(){
 const c=CHARTER[s.cleared];
 return c?'<section class="box"><small class="eyebrow">Next charter · '+(s.cleared+1)+' / '+CHARTER.length+'</small><h3>'+c.name+'</h3><small>'+c.hint+'</small>'+button('Fight '+c.name,'stage',s.cleared,'primary wide',!team(s).length)+'</section>':'<section class="box"><strong>Opening charter complete</strong>'+button('Quick Match','tab','battle','wide')+'</section>';
}
function showPacks(){
 const starter=starterAvailable(s);
 return '<h2>Packs</h2>'+(pulls.length?'<p>Added to your collection.</p>'+grid(pulls,'pull')+button('Claim &amp; continue','claim','','primary wide'):
  '<div class="pack" aria-hidden="true"><b>✧</b><strong>PACK</strong><small>STANDARD</small></div>'+
  (starter?'<p class="center">Your first pack fields a Tank, Damage, and Support Fate.</p>'+button('Rip free starter pack','starter','','primary wide'):
   '<div class="pair">'+button('Rip 1 · '+money(PACK_COST),'open',1,'primary',s.units<PACK_COST)+button('Rip 3 · '+money(3*PACK_COST),'open',3,'',s.units<3*PACK_COST)+'</div>'))+
  (!starter&&!pulls.length?nextCharter():'')+
  '<details class="odds"><summary>Pack odds</summary><dl>'+R.map(x=>'<dt>'+x[0]+'</dt><dd>'+x[1]+'%</dd>').join('')+'</dl><small>Odds apply per pull. Common to Epic have their own rosters. Legendary pulls use alternate grades of the original nine until Legendary art is added.</small></details>';
}
function showCatalog(){
 const catalog=catalogFates();
 return '<details class="box"><summary>Fate catalog · '+catalog.length+'</summary>'+R.slice(0,4).map(([name],i)=>{
  const pool=catalog.filter(f=>f.r===i);
  return '<h3>'+name+' · '+pool.length+'</h3>'+grid(pool,'catalog');
 }).join('')+'</details>';
}
function showFates(){
 const a=team(s);
 return '<h2>Fates</h2><p class="muted">Squad '+a.length+'/3. Healers stay back. Damage hunts openings, often after enemy healers. Tanks duel and protect their squad.</p>'+
  (a.length?grid(a,'team'):button('Open packs','tab','packs','wide'))+
  '<h3>Collection · '+s.owned.length+'</h3>'+
  (s.owned.length?grid([...s.owned].sort((x,y)=>y.r-x.r||y.lv-x.lv||x.id-y.id),'collection'):'<p class="muted">Pulled Fates are kept here.</p>')+
  showCatalog()+'<details class="box"><summary>Class abilities</summary><dl class="class-list">'+Object.entries(CLASS).map(([name,meta])=>'<dt>'+name+'</dt><dd>'+meta[2]+'</dd>').join('')+'</dl></details>';
}
function showCharter(){
 return '<h2>Charter</h2><p class="muted">'+s.cleared+' / '+CHARTER.length+' contracts cleared. No timers, just battles.</p>'+CHARTER.map((c,i)=>{
  const cleared=i<s.cleared,locked=i>s.cleared;
  return '<article class="contract '+(locked?'locked':'')+'"><div class="contract-head"><h3>'+c.name+'</h3><small>'+(cleared?'Cleared':locked?'Locked':'Ready')+'</small></div><small>'+c.hint+'</small>'+
   (cleared?'<small>Replay win · 85 ◈</small>':'<small class="reward">'+reward(c)+'</small>')+
   button(cleared?'Replay':locked?'Clear previous contract':'Launch battle','stage',i,i===s.cleared?'primary':'',locked||!team(s).length)+'</article>';
 }).join('')+(!team(s).length?button('Get your first squad','tab','packs','wide'):'');
}
function showBattle(){
 if(!b)return '<h2>Battle</h2>'+ (team(s).length?nextCharter()+'<section class="box"><h3>Quick Match</h3><small>Replayable fights · 150 ◈ per win</small>'+button('Find match','quick','','wide')+'</section>':'<p>Open a pack to field your squad.</p>'+button('Go to Packs','tab','packs','primary wide'));
 return '<h2>'+b.name+'</h2><section class="screen" id="fight-board">'+arenaMarkup(b)+'</section>'+
 (b.done?'<section class="box" role="status"><h3>'+(b.won?'Victory':'Defeat')+'</h3><p>+'+money(b.reward)+' · +'+b.xp+' XP</p>'+
 (b.won&&b.stage!==null&&s.cleared<CHARTER.length?button('Next: '+CHARTER[s.cleared].name,'stage',s.cleared,'primary wide'):button(b.won?'Battle again':'Retry fight',b.stage===null?'quick':'stage',b.stage??'','primary wide'))+
 '<div class="pair">'+button('Open Packs','tab','packs')+button('Tune Squad','tab','fates')+'</div>'+button('Back to battle menu','battle-menu','','wide')+'</section>':button('Speed ×'+speed,'speed','','wide'));
}
function render(){
 const screen=tab==='packs'?showPacks():tab==='fates'?showFates():tab==='charter'?showCharter():showBattle();
 app.innerHTML='<header><div><h1>PACK</h1><small class="eyebrow">Level '+s.level+'</small></div><div class="money"><strong>'+money(s.units)+'</strong><br><small class="eyebrow">Units</small></div></header>'+
 '<progress class="xp" max="100" value="'+s.xp+'" aria-label="Level progress"></progress><div class="screen" id="screen">'+screen+'</div><footer>PACK · Playtest 0.0.13 · '+(saveOk?'Local save':'Save unavailable')+'</footer>';
 for(const btn of sections.querySelectorAll('button[data-nav]')){
  if(btn.dataset.nav===tab)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');
 }
}
function schedule(){clearTimeout(timer);if(b&&!b.done)timer=setTimeout(tick,16);}
function tick(){
 const now=performance.now(),delta=Math.min(100,Math.max(0,now-lastTick));lastTick=now;
 const current=b, finished=advanceBattle(s,current,delta*speed);
 if(tab==='battle'){
  const panel=app.querySelector('#fight-board');
  if(panel)paintArena(panel,current,speed);
 }
 if(finished){
  save();
  if(tab==='battle'){
   clearTimeout(finishingTimer);
   finishingTimer=setTimeout(()=>{if(b===current&&tab==='battle')render();},Math.max(160,600/speed));
  }else{
   const moneyTag=app.querySelector('.money strong');if(moneyTag)moneyTag.textContent=money(s.units);
   const xp=app.querySelector('.xp');if(xp)xp.value=s.xp;
   const level=app.querySelector('header .eyebrow');if(level)level.textContent='Level '+s.level;
  }
 }
 schedule();
}
function begin(stage){
 if(b&&!b.done){go('battle');return;}
 const next=createBattle(s,stage);if(!next)return;
 b=next;go('battle');lastTick=performance.now();schedule();
}
app.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-action]');if(!btn||btn.disabled)return;
 const {action,val}=btn.dataset,id=Number(val);
 if(action==='tab')return go(val);
 if(action==='stage')return begin(id);
 if(action==='quick')return begin(null);
 if(action==='battle-menu'){b=null;render();return;}
 if(action==='speed'){lastTick=performance.now();speed=speed===1?2:speed===2?5:1;btn.textContent='Speed ×'+speed;schedule();return;}
 if(action==='starter'||action==='open'){
  if(pulls.length)return;
  pulls=openPacks(s,action==='starter'?3:id,action==='starter')??[];
 }else if(action==='claim'){pulls=[];}
 else if(action==='train'){if(!train(s,id))return;}
 else if(action==='lead'){if(!s.team.includes(id))return;s.team=[id,...s.team.filter(x=>x!==id)];}
 else if(action==='equip'){
  if(s.team.includes(id))s.team=s.team.filter(x=>x!==id);
  else if(s.team.length<3&&s.owned.some(f=>f.id===id))s.team.push(id);else return;
 }else return;
 save();render();
});
render();
