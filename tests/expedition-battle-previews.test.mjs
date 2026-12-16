import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
const slice=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)+a.length));
const settings=slice('const SKIP_BATTLE_PREVIEWS_PREF=', 'try{autoSideQuests=');
const switchMarkup=slice('const charterSwitch=', 'function battleSpeedControls(');
const options=slice('function expeditionOptionsButton(){', 'function setBattleSpeed(');
const view=slice('function showStarChart(){', 'function cancelWarp(');
const action=slice(" if(action==='expedition-skip-battle-previews')", " if(action==='expedition-reward-popups')");
function setup(value){
 const store=new Map(value===undefined?[]:[['pack-charter-skip-battle-previews',value]]);
 const localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 const btn={setAttribute(k,v){this[k]=v;},querySelector(){return this.small;},small:{}};
 const expeditionOptionsDialog={open:false,innerHTML:'',showModal(){this.open=true;}};
 const o={localStorage,btn,expeditionOptionsDialog,tab:'charter',fleetOpen:false,carrierOpen:false,colonyOpen:false,ignoresDerelicts:()=>false,s:{fleet:{}},fleetReady:()=>true,activeStarship:()=>({hull:{name:'Ship'}}),
  charterLocation:()=>({galaxy:'origin',meta:{name:'Origin'},v:{},node:{name:'Target'},leg:0,miles:0,detour:null}),
  pastDetours:()=>[],starMap:()=>'<div>MAP</div>',routeMarkers:()=>'<div>PREVIEW</div>',
  facesGods:()=>false,galaxyChoices:()=>'',number:String,fleetExplored:()=>0,totalGalaxyExplored:()=>0,
  galaxyDifficulty:()=>1,wholePercent:String,button:(label,action,val)=>'<button data-action="'+action+'" data-val="'+val+'">'+label+'</button>',planetDiscoveryNote:()=>'',
  battleSpeedControls:()=>'',sound:{cue(){}},autoSideQuests:true,expeditionMode:'',warp:null,b:null,autoExpedition:false,navNotice:'',expeditionPlaybackResult:''};
 runInNewContext(settings+switchMarkup+options+view+
  "function toggle(action='expedition-skip-battle-previews',tab='charter',fleetOpen=false,carrierOpen=false,colonyOpen=false){"+action+"}",o);
 return {o,store};
}
test('skip battle playback leaves route map and objectives visible',()=>{
 const {o,store}=setup();
 assert.match(o.showStarChart(),/Expedition Options/);
 assert.doesNotMatch(o.showStarChart(),/Skip battle playback/);
 o.openExpeditionOptions();
 assert.equal(o.expeditionOptionsDialog.open,true);
 assert.match(o.expeditionOptionsDialog.innerHTML,/Skip battle playback/);
 assert.match(o.expeditionOptionsDialog.innerHTML,/Always complete side quests/);
 assert.match(o.expeditionOptionsDialog.innerHTML,/Ignore bandit surrenders/);
 assert.match(o.expeditionOptionsDialog.innerHTML,/Reward popups/);
 o.expeditionMode='manual';
 assert.match(o.showStarChart(),/PREVIEW/);
 o.expeditionMode='';
 o.toggle();
 assert.equal(o.btn['aria-checked'],'true');
 assert.equal(o.btn.small.textContent,'On');
 const {o:loaded}=setup(store.get('pack-charter-skip-battle-previews'));
 assert.match(loaded.showStarChart(),/PREVIEW/);
 loaded.expeditionMode='manual';
 const result=loaded.showStarChart();
 assert.match(result,/PREVIEW/);
 assert.match(result,/MAP/);
 assert.match(result,/Proceed to Main Objective/);
 loaded.expeditionMode='auto';loaded.autoExpedition=true;
 assert.match(loaded.showStarChart(),/Auto expedition underway/);
 assert.match(loaded.showStarChart(),/PREVIEW/);
});
test('skip playback retains every manual side choice, including a bonus derelict trial',()=>{
 const {o}=setup('1'),base=o.charterLocation();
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
