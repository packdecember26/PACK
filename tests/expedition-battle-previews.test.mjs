import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
const slice=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)+a.length));
const switchMarkup=slice('const charterSwitch=', 'function battleSpeedControls(');
const options=slice('function expeditionOptionsButton(){', 'function setBattleSpeed(');
const view=slice('function showStarChart(){', 'function cancelWarp(');
function setup(){
 const store=new Map([['pack-charter-skip-battle-previews','1'],['pack-charter-reward-popups','0']]);
 const localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 const btn={setAttribute(k,v){this[k]=v;},querySelector(){return this.small;},small:{}};
 const expeditionOptionsDialog={open:false,innerHTML:'',showModal(){this.open=true;}};
 const o={localStorage,btn,expeditionOptionsDialog,tab:'charter',fleetOpen:false,carrierOpen:false,colonyOpen:false,ignoresDerelicts:()=>false,s:{fleet:{}},fleetReady:()=>true,activeStarship:()=>({hull:{name:'Ship'}}),
  charterLocation:()=>({galaxy:'origin',meta:{name:'Origin'},v:{},node:{name:'Target'},leg:0,miles:0,detour:null}),
  pastDetours:()=>[],starMap:()=>'<div>MAP</div>',routeMarkers:()=>'<div>PREVIEW</div>',
  facesGods:()=>false,galaxyChoices:()=>'',number:String,fleetExplored:()=>0,totalGalaxyExplored:()=>0,
  galaxyDifficulty:()=>1,wholePercent:String,escapeOnline:String,button:(label,action,val)=>'<button data-action="'+action+'" data-val="'+val+'">'+label+'</button>',planetDiscoveryNote:()=>'',
  battleSpeedControls:()=>'',sound:{cue(){}},autoSideQuests:true,expeditionMode:'',warp:null,b:null,autoExpedition:false,navNotice:'',
  skipExpeditionMinigames:false,hideExpeditionPopups:false,
  activeVowrailBounty:()=>null,activeBlueTwentyOne:()=>null,
  skipsAutoMinigames:()=>o.expeditionMode==='auto'&&o.skipExpeditionMinigames,
  hidesAutoPopups:()=>o.expeditionMode==='auto'&&o.hideExpeditionPopups};
 runInNewContext(switchMarkup+options+view,o);
 return {o,store};
}
test('Expedition Options allow disabling minigames and popups but preserve battle playback',()=>{
 const {o}=setup();
 o.battleSpeedControls=()=>'<button>Battle speed</button>';
 assert.match(o.showStarChart(),/Expedition Options/);
 o.openExpeditionOptions();
 assert.equal(o.expeditionOptionsDialog.open,true);
 assert.doesNotMatch(o.expeditionOptionsDialog.innerHTML,/Skip battle playback/);
 assert.match(o.expeditionOptionsDialog.innerHTML,/Skip minigames in Auto Expedition/);
 assert.match(o.expeditionOptionsDialog.innerHTML,/Hide reward and decision popups in Auto Expedition/);
 assert.match(o.expeditionOptionsDialog.innerHTML,/Battle speed/);
 assert.match(o.expeditionOptionsDialog.innerHTML,/Always complete side quests/);
 assert.match(o.expeditionOptionsDialog.innerHTML,/Ignore bandit surrenders/);
 assert.doesNotMatch(app,/pack-charter-skip-battle-previews|pack-charter-reward-popups|skipExpeditionPlayback/);
 assert.match(app,/<section class="screen" id="fight-board">/);
 o.expeditionMode='manual';
 assert.match(o.showStarChart(),/PREVIEW/);
 assert.match(o.showStarChart(),/MAP/);
 assert.match(o.showStarChart(),/Proceed to Main Objective/);
 o.expeditionMode='auto';o.autoExpedition=true;
 assert.match(o.showStarChart(),/Auto expedition underway/);
 assert.match(o.showStarChart(),/PREVIEW/);
});
test('manual side choices, including a bonus derelict trial, are still available',()=>{
 const {o}=setup(),base=o.charterLocation();
 const available=[
  {id:0,kind:'combat',lane:-1,name:'Upper'},
  {id:3,kind:'combat',lane:1,name:'Lower'},
  {id:6,kind:'derelict',trial:2,name:'Trial'}
 ];
 o.expeditionMode='manual';
 o.s.galaxy='origin';
 o.tab='charter';
 Object.assign(o,{fleetOpen:false,carrierOpen:false,colonyOpen:false,terminalDialog:{open:false},
  document:{hidden:false},sections:{hidden:true},closeExpeditionReward(){},stageDerelictTrials:()=>false,
  jump:(mode,id)=>[mode,id]});
 runInNewContext(slice("function runExpedition(choice=''){",'function leaveExpeditionBattle('),o);
 for(const [stage,main] of [['fork','straight'],['mapped','rejoin']]){
  o.charterLocation=()=>({...base,detour:{stage,available}});
  const html=o.showStarChart();
  assert.match(html,/PREVIEW/);
  assert.match(html,/Derelict trial 2/);
  assert.match(html,new RegExp('data-val="'+main+'">Proceed to Main Objective'));
  for(const {id} of available){
   assert.match(html,new RegExp('data-action="expedition-go" data-val="side:'+id+'"'));
   assert.deepEqual(o.runExpedition('side:'+id),['side',id]);
  }
  assert.deepEqual(o.runExpedition(main),[main,undefined]);
 }
});

test('Charter header shows a compact galaxy trigger and keeps the galaxy cards in a dialog',()=>{
 const {o}=setup();
 assert.match(o.showStarChart(),/data-action="open-galaxy-picker" aria-haspopup="dialog"/);
 assert.doesNotMatch(o.showStarChart(),/class="pair galaxy-picker"/);
 const dialog={open:false,showModal(){this.open=true;}};
 Object.assign(o,{expeditionGalaxyDialog:dialog,galaxyChoices:()=>'<button data-action="galaxy">Open Galaxy</button>'});
 runInNewContext(slice('function openGalaxyPicker(){','const galaxyMilestoneNote='),o);
 o.openGalaxyPicker();
 assert.equal(dialog.open,true);
 assert.match(dialog.innerHTML,/Choose Galaxy/);
 assert.match(dialog.innerHTML,/Open Galaxy/);
 assert.match(app,/if\(facesGods\(val\)\)return warnSilver\(opener/);
});

test('Expedition ticks play at the selected speed even if a battle has a legacy skip flag',()=>{
 for(const speed of [1,3]){
  const steps=[],b={galaxy:'origin',skipExpeditionPlayback:true,wave:1,a:[],e:[],actions:[]};
  const ctx={b,s:{},tab:'charter',performance:{now:()=>100},lastTick:0,speed,
   activeBattleSpeed:()=>speed,schedule(){},
   advanceBattle(_s,current,ms){steps.push(ms);current.actions=[{kind:'test'}];return false;}};
  runInNewContext(slice('function tick(){','function begin('),ctx);
  ctx.tick();
  assert.equal(steps.length,Math.floor(100*speed/40));
  assert(steps.every(ms=>ms===40));
  assert.equal(b.expeditionFrameDebt,100*speed%40);
  assert.equal(b.actions.length,steps.length);
 }
});
