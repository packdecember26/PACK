export const TOME_LESSONS=Object.freeze([
 {id:'welcome',title:'Welcome, Commander',copy:'“I’m Tome. Let’s get you a squad and through your first battle.”',button:'Show me'},
 {id:'packs',title:'Open a pack',copy:'“Standard Packs hold God Fates. Claim your free starter squad here, or open a pack with Units.”',button:'See packs',focus:'[data-action="starter"],[data-action="bulk-open-units"]:not(:disabled)'},
 {id:'squad',title:'Build your squad',copy:'“Tap a Fate to see her stats, deploy her, or spend Units to level her up.”',button:'See my Fates',focus:'[data-action="inspect"]'},
 {id:'battle',title:'Try Unranked',copy:'“Your Fates fight on their own. Start with Unranked: win or lose, your rank stays the same.”',button:'See battle modes',focus:'[data-action="battle-mode"][data-val="unranked"]'},
 {id:'rewards',title:'Read the result',copy:'“Battle results show what you earned. Use your Units to level up Fates before your next fight.”',button:'See results'},
 {id:'items',title:'Equip your Fates',copy:'“Items give bonuses in battle. Tap a Fate’s equipment slot to see what she can wear.”',button:'See items'},
 {id:'ranked',title:'Climb the ranks',copy:'“Ranked changes your Elo. Check who’s deployed and what they’re wearing before you queue.”',button:'See Ranked'},
 {id:'charter',title:'Take a starship out',copy:'“Charter is for expeditions. Your first Charter Pack gives you a starship and a pilot.”',button:'See Charter'},
 {id:'merchant',title:'Visit the Merchant',copy:'“Merchant stock rotates hourly. Check the item and its price before you buy.”',button:'See the Merchant'},
]);
export function nextTomeLesson(progress,view){
 if(!progress||progress.skipped||!view.ready||view.blocked)return null;
 const seen=id=>progress.seen.includes(id);
 let id=null;
 if(['packs','home'].includes(view.tab)&&!view.reveal&&!seen('welcome'))id='welcome';
 else if(view.tab==='packs'&&view.standard&&!view.reveal&&!seen('packs'))id='packs';
 else if(view.tab==='fates'&&view.owned&&!seen('squad'))id='squad';
 else if(view.tab==='items'&&!seen('items'))id='items';
 else if(view.tab==='battle'&&!view.match&&!view.battleMenu&&!seen('battle'))id='battle';
 else if(view.tab==='battle'&&!view.match&&view.battleMenu==='ranked'&&!seen('ranked'))id='ranked';
 else if(view.tab==='battle'&&view.match?.stage==='unranked'&&view.match.done&&!view.autoBattle&&!seen('rewards'))id='rewards';
 else if(view.tab==='charter'&&!view.expedition&&!seen('charter'))id='charter';
 else if(view.tab==='merchant'&&!seen('merchant'))id='merchant';
 return TOME_LESSONS.find(row=>id===row.id)??null;
}
export function createTomeGuide({dialog,readView,goToPacks}){
 const doc=dialog.ownerDocument;
 const ui=Object.fromEntries(['counter','heading','copy','next','skip'].map(key=>[key,dialog.querySelector('[data-tome="'+key+'"]')]));
 let key=null,progress=null,showing=null,preview=-1,opener=null,pending=false;
 const persist=()=>{if(key&&progress)try{localStorage.setItem(key,JSON.stringify(progress));}catch{}};
 function start(accountKey,firstLaunch){
  if(key===accountKey&&progress)return;
  key=accountKey;progress=null;preview=-1;showing=null;opener=null;
  if(dialog.open)dialog.close();
  try{
   const saved=key&&JSON.parse(localStorage.getItem(key));
   if(saved&&Array.isArray(saved.seen))progress={seen:saved.seen.filter(id=>TOME_LESSONS.some(row=>row.id===id)),skipped:saved.skipped===true};
  }catch{}
  if(!progress&&firstLaunch){progress={seen:[],skipped:false};persist();}
 }
 function close(focus=null){
  showing=null;
  if(dialog.open)dialog.close();
  const target=focus?doc.querySelector(focus):opener;
  if(target?.isConnected)target.focus({preventScroll:!focus});
  opener=null;
 }
 function paint(lesson){
  const wasOpen=dialog.open;
  if(!wasOpen)opener=doc.activeElement;
  showing=lesson;
  ui.counter.textContent=(preview>=0?preview+1:progress.seen.length+1)+' / '+TOME_LESSONS.length;
  ui.heading.textContent=lesson.title;
  ui.copy.textContent=lesson.copy;
  ui.next.textContent=preview>=0?(preview===TOME_LESSONS.length-1?'Done':'Next'):lesson.button;
  ui.skip.textContent=preview>=0?'Close guide':'Skip tutorials';
  if(!wasOpen)dialog.showModal();
  ui.heading.focus({preventScroll:true});
 }
 function schedule(){
  if(pending||!progress||progress.skipped||progress.seen.length>=TOME_LESSONS.length)return;
  pending=true;
  requestAnimationFrame(()=>{
   pending=false;
   if(document.hidden||dialog.open||doc.querySelector('dialog[open]'))return;
   const lesson=nextTomeLesson(progress,readView());
   if(lesson)paint(lesson);
  });
 }
 function next(){
  if(!showing)return;
  const lesson=showing;
  if(preview>=0){if(++preview<TOME_LESSONS.length)paint(TOME_LESSONS[preview]);else{preview=-1;close();}return;}
  if(!progress.seen.includes(lesson.id))progress.seen.push(lesson.id);
  persist();close(lesson.focus);
  if(lesson.id==='welcome'&&readView().tab!=='packs')goToPacks();
  schedule();
 }
 function skip(){
  if(preview>=0){preview=-1;close();return;}
  if(progress){progress.skipped=true;persist();}
  close();
 }
 ui.next.addEventListener('click',next);
 ui.skip.addEventListener('click',skip);
 dialog.addEventListener('cancel',event=>{event.preventDefault();if(preview>=0)skip();else next();});
 return {start,schedule,preview(){if(dialog.open)return;preview=0;paint(TOME_LESSONS[0]);}};
}
