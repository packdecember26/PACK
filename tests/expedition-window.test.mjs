import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {rematchClock} from '../rematch.mjs';
const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
const logic=app.slice(app.indexOf('function stopExpedition('),app.indexOf('function openBanditDecision('));
const leave=app.slice(app.indexOf('function leaveExpeditionBattle()'),app.indexOf('const battleModeTitle'));
function setup(mode,b){
 const count={reward:0,cancel:0,save:0,run:0,closeTerminal:0,closeBandit:0};
 const ctx={expeditionMode:mode,autoExpedition:mode==='auto',expeditionBattle:b?{match:b}:null,b,tab:b?'battle':'charter',
  rewardDialog:{open:true},closeExpeditionOptions(){},syncExpeditionDecision(){},expeditionOptionsButton:()=>'<button data-action="expedition-options">Expedition Options</button>',closeExpeditionReward:()=>count.reward++,cancelWarp:()=>count.cancel++,
  save:()=>count.save++, terminalDialog:{open:true,close:()=>count.closeTerminal++},
  banditDialog:{open:true,close:()=>count.closeBandit++},vowrailDialog:{open:false},hidesAutoPopups:()=>false,go:(where,follow)=>{ctx.tab=where;ctx.follow=follow},
  app:{querySelector:()=>null},fleetReady:()=>true,runExpedition:()=>count.run++,navNotice:'',
  button:(label,action)=>'<button data-action="'+action+'">'+label+'</button>'};
 runInNewContext(logic+leave,ctx);
 return {ctx,count};
}
test('both expedition modes use one panel and a permanent bottom dock outside the redrawn app',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/<main id="app".*?<\/main>\s*<div id="expedition-controls"[^>]*hidden>[\s\S]*data-action="expedition-options"[\s\S]*data-action="stop-expedition"/);
 assert.match(app,/expeditionControls.addEventListener\('click'/);
 for(const mode of ['auto','manual']){
  const {ctx}=setup(mode);
  const panel=ctx.expeditionWindow('<div id="fight-board">Arena</div>');
  assert.match(panel,/active-play-window.*fight-board/s);
  assert.doesNotMatch(panel,/stop-expedition/);
  assert.equal(ctx.expeditionStopLabel(),mode==='auto'?'Stop Auto Expedition':'Stop Manual Expedition');
 }
});
test('auto reward panels leave the stop dock interactive; manual rewards remain modal',()=>{
 const logic=app.slice(app.indexOf('function openExpeditionReward('),app.indexOf("rewardDialog?.addEventListener('click'"));
 const opened=[];
 const dock={hidden:false,contains:()=>true},prior={focus:()=>opened.push('focus restored')};
 const dialog={innerHTML:'',classList:{toggle:()=>{}},show:()=>opened.push('modeless'),showModal:()=>opened.push('modal')};
 const ctx={rewardDialog:dialog,expeditionControls:dock,document:{activeElement:prior},hidesAutoPopups:()=>false,
  closeExpeditionOptions(){},battleMvpMarkup:()=>'',EXPEDITION_REWARD_SECONDS:1,expeditionMode:'auto',autoExpedition:true,
  expeditionClock:{start:()=>true},expeditionStopLabel:()=> 'Stop expedition'};
 runInNewContext(logic,ctx);
 ctx.openExpeditionReward({kind:'reward',title:'Surveyed'},'');
 assert.deepEqual(opened,['modeless','focus restored']);
 assert.doesNotMatch(dialog.innerHTML,/data-reward-action="stop"/);
 ctx.expeditionMode='manual';ctx.autoExpedition=false;
 ctx.openExpeditionReward({kind:'battle',title:'Victory',match:{won:true}},'<p>Won 50 Units</p>');
 assert.equal(opened.at(-1),'modal');
 assert.match(dialog.innerHTML,/Won 50 Units/);
 assert.match(dialog.innerHTML,/data-reward-action="stop"/);
});
test('stopping during a fight closes immediately but preserves the current match until it settles',()=>{
 const battle={done:false,won:false};
 const {ctx,count}=setup('auto',battle);
 ctx.closeExpeditionWindow();
 assert.equal(ctx.tab,'charter');
 assert.equal(ctx.expeditionMode,'');
 assert.equal(ctx.autoExpedition,false);
 assert.equal(ctx.b,battle);
 assert.equal(battle.expeditionWindowStopped,true);
 assert.deepEqual(count,{reward:1,cancel:1,save:1,run:0,closeTerminal:1,closeBandit:1});
 assert.match(app,/if\(current\.expeditionWindowStopped\)\{[\s\S]*?b=null/);
});
test('manual victory returns to the expedition chart without departing and auto victory continues',()=>{
 const battle={done:true,won:true};
 for(const mode of ['manual','auto']){
  const {ctx,count}=setup(mode,battle);
  ctx.leaveExpeditionBattle();
  assert.equal(ctx.tab,'charter');
  assert.equal(ctx.expeditionMode,mode);
  assert.equal(ctx.b,null);
  assert.equal(count.run,mode==='auto'?1:0);
 }
});
test('the chart offers distinct main and side controls and does not show normal Charter tabs while active',()=>{
 assert.match(app,/Proceed to Main Objective/);
 assert.match(app,/Proceed to Side Objective/);
 assert.match(app,/return \(expeditionMode\?'':nav\)/);
});
test('a Stop press cancels at pointerdown before a transition can swallow click',()=>{
 const block=app.slice(app.indexOf('const expeditionStopTarget='),app.indexOf('function closeExpeditionOptions'));
 const handlers={},dock={hidden:false},stop={disabled:false},modal={disabled:false};let calls=0;
 const ctx={expeditionControls:dock,expeditionStop:stop,expeditionMode:'auto',document:{addEventListener(type,fn,capture){assert.equal(capture,true);handlers[type]=fn;}},
  closeExpeditionWindow(){calls++;ctx.expeditionMode='';}};
 runInNewContext(block,ctx);
 let prevented=0,stopped=0;
 const event=(button,type='pointerdown',primary=true,btn=0)=>({type,button:btn,isPrimary:primary,target:{closest:()=>button},
  preventDefault:()=>prevented++,stopImmediatePropagation:()=>stopped++});
 handlers.pointerdown(event(stop,'pointerdown',false));
 handlers.pointerdown(event(stop,'pointerdown',true,2));
 assert.equal(calls,0);
 handlers.pointerdown(event(stop));
 handlers.click(event(stop,'click'));
 assert.deepEqual([calls,prevented,stopped],[1,1,1]);
 // A keyboard or accessibility click still works, including in an explicit modal.
 ctx.expeditionMode='auto';dock.hidden=true;
 handlers.click(event(modal,'click'));assert.equal(calls,2);
});
test('automatic encounters do not block the permanent Stop dock',()=>{
 const block=app.slice(app.indexOf('function syncExpeditionDecision(){'),app.indexOf('for(const dialog of [terminalDialog,banditDialog])'));
 const options={disabled:false},dock={hidden:false,querySelector:()=>options},underlying={},opened=[];
 const make=()=>{let inline=false;return {open:false,classList:{toggle(name,on){inline=on},contains(){return inline}},show(){this.open=true;opened.push('modeless')},showModal(){this.open=true;opened.push('modal')}}};
 const terminal=make(),bandit=make(),ctx={terminalDialog:terminal,banditDialog:bandit,expeditionControls:dock,app:underlying,expeditionMode:'auto'};
 runInNewContext(block,ctx);
 ctx.showExpeditionDecision(terminal);
 assert.deepEqual(opened,['modeless']);assert.equal(underlying.inert,true);assert.equal(options.disabled,false);
 terminal.open=false;ctx.syncExpeditionDecision();assert.equal(underlying.inert,false);assert.equal(options.disabled,false);
 ctx.expeditionMode='manual';ctx.showExpeditionDecision(bandit);
 assert.deepEqual(opened,['modeless','modal']);assert.equal(underlying.inert,false);
});
test('Expedition reward timer dismisses after 1,000 ms, not before',()=>{
 const m=app.match(/const EXPEDITION_REWARD_SECONDS=(\d+);/);
 assert(m);let now=0,next,done=[];
 const clock=rematchClock({durationSeconds:Number(m[1]),now:()=>now,later:fn=>(next=fn,1),cancel:()=>{},allowed:()=>true,paint:()=>{},onReady:item=>done.push(item)});
 const reward={kind:'reward'};
 assert(clock.start(reward));
 assert.equal(clock.totalSeconds(),1);
 now=999;next();assert.equal(done.length,0);
 now=1000;next();assert.deepEqual(done,[reward]);
});
