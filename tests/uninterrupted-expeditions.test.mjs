import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {nextSideObjective} from '../route-detours.mjs';
const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
const slice=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)+a.length));
const filter=slice('function automaticSideObjective(', 'const packBuyPreferences=');
const run=slice("function runExpedition(choice=''){",'function leaveExpeditionBattle(');
test('automatic route bypasses manual derelicts, retains eligible surveys and automatic Hack',()=>{
 const detour={available:[{id:0,kind:'derelict',trial:1},{id:1,kind:'survey'},{id:2,kind:'combat'}]};
 const ctx={s:{fleet:{}},skipsAutoMinigames:()=>ctx.skip,skip:true,derelictTerminalMode:()=>ctx.mode,mode:'manual',nextSideObjective,ignoresDerelicts:()=>false};
 runInNewContext(filter,ctx);
 assert.equal(ctx.automaticSideObjective(detour).id,1);
 assert.equal(ctx.automaticSideObjective({available:[detour.available[0]]}),null);
 ctx.mode='automatic';assert.equal(ctx.automaticSideObjective(detour).id,0);
 ctx.mode='manual';ctx.skip=false;assert.equal(ctx.automaticSideObjective(detour).id,0);
});
test('an already-started wager or item bounty stays untouched, and normal manual play offers both',()=>{
 const blue={source:'item',stage:'playing',stake:100},bounty={source:'item',ticket:{hit:false,seed:17}};
 const ctx={s:{units:900,blueTwentyOne:blue,vowrailBounty:bounty},tab:'charter',skip:true,
  autoExpedition:true,autoSideQuests:true,expeditionMode:'auto',
  fleetOpen:false,carrierOpen:false,colonyOpen:false,warp:null,terminalDialog:{open:false},document:{hidden:false},
  sections:{hidden:true},fleetReady:()=>true,b:null,closeExpeditionReward(){},stageDerelictTrials:()=>false,
  activeVowrailBounty:s=>s.vowrailBounty,activeBlueTwentyOne:s=>s.blueTwentyOne,
  skipsAutoMinigames:()=>ctx.skip,openVowrailBounty:()=>['bounty'],openBlueTwentyOne:()=>['blue'],
  charterLocation:()=>({arrived:false,detour:null}),jump:mode=>{ctx.lastJump=mode;return [mode];}};
 runInNewContext(run,ctx);
 ctx.runExpedition();assert.equal(ctx.lastJump,'scan');
 assert.deepEqual(ctx.s,{units:900,blueTwentyOne:blue,vowrailBounty:bounty});
 assert.equal(ctx.s.blueTwentyOne,blue);assert.equal(ctx.s.vowrailBounty,bounty);
 ctx.skip=false;
 assert.deepEqual(ctx.runExpedition(),['bounty']);
 delete ctx.s.vowrailBounty;
 assert.deepEqual(ctx.runExpedition(),['blue']);
});
test('arrivals omit both random mini-game offers, settle the ordinary objective and preserve pending state',()=>{
 const finish=slice('function finishWarp(', 'function jump(');
 const target={galaxy:'origin',leg:1,index:1,kind:'straight',outer:true};
 const existing={stake:60,stage:'playing'};
 const ctx={warp:target,document:{hidden:false},tab:'charter',fleetOpen:false,carrierOpen:false,colonyOpen:false,
  s:{galaxy:'origin',fleet:{},blueTwentyOne:existing},charterLocation:()=>({arrived:false,leg:1}),
  cancelWarp(){ctx.warp=null;},checkMechanicalFailure:()=>null,markArrival:()=>true,recordCharterArrival(){},
  discoverPlanet:()=>null,starshipPerks:()=>({}),vacantDiscovery:null,save(){ctx.saved++;},sound:{play(){}},
  skip:true,skipsAutoMinigames:()=>ctx.skip,offerVowrailBounty(){ctx.offers++;return null;},
  offerBlueTwentyOne(){ctx.offers++;return null;},resolveExpeditionStop(){ctx.stops++;},saved:0,offers:0,stops:0};
 runInNewContext(finish,ctx);
 ctx.finishWarp(target);assert.equal(ctx.offers,0);assert.equal(ctx.stops,1);assert.equal(ctx.saved,1);assert.equal(ctx.s.blueTwentyOne,existing);
 ctx.warp=target;ctx.skip=false;ctx.finishWarp(target);assert.equal(ctx.offers,2);assert.equal(ctx.stops,2);
});
test('a docked manual circuit is abandoned safely but auto Hack rewards still settle',()=>{
 const claim=slice('function claimDetourReward(){','function encounterViewAllowed(');
 const ctx={s:{galaxy:'origin'},currentDetour:()=>({kind:'derelict'}),carrierDetour:()=>({mode:ctx.mode,trial:1}),
  skipsAutoMinigames:()=>ctx.skip,skip:true,autoExpedition:true,ignoresDerelicts:()=>false,
  abandonTerminal:()=>['abandoned'],resolveCarrierCache:()=>({paidUnits:70,xp:5}),sound:{cue(){}},
  showExpeditionReward(title,result){return result.paidUnits;},render(){},openCarrierTerminal:()=>['terminal'],mode:'manual'};
 runInNewContext(claim,ctx);
 assert.deepEqual(ctx.claimDetourReward(),['abandoned']);
 ctx.mode='automatic';assert.equal(ctx.claimDetourReward(),70);
 ctx.mode='manual';ctx.skip=false;assert.deepEqual(ctx.claimDetourReward(),['terminal']);
});
test('quiet reward presentation retains the clock and opens neither modal nor modeless popup',()=>{
 const show=slice('function openExpeditionReward(', "rewardDialog?.addEventListener('click'");
 const calls=[];
 const ctx={hidesAutoPopups:()=>true,rewardDialog:{open:false,show(){calls.push('show');},showModal(){calls.push('modal');}},
  expeditionClock:{start(item){calls.push(item);return true;}},finishExpeditionReward(item){calls.push('finish');}};
 runInNewContext(show,ctx);
 const reward={kind:'reward',title:'Surveyed'};
 ctx.openExpeditionReward(reward,'already paid');
 assert.deepEqual(calls,[reward]);
});
test('quiet surrender decisions drop the encounter and continue without recruiting or eliminating',()=>{
 const logic=slice('function openBanditDecision(){',"banditDialog.addEventListener('cancel'");
 const calls=[];
 const ctx={hidesAutoPopups:()=>true,s:{banditEncounter:{key:'example'},units:123},banditDialog:{open:false},
  syncExpeditionDecision(){},save(){calls.push('save');},autoExpedition:true,expeditionBattle:null,b:null,
  render(){calls.push('render');},runExpedition(){calls.push('continue');}};
 runInNewContext(logic,ctx);
 ctx.openBanditDecision();
 assert.equal(ctx.s.banditEncounter,undefined);assert.equal(ctx.s.units,123);
 assert.deepEqual(calls,['save','render','continue']);
});
