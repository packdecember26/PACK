import test from 'node:test';
import assert from 'node:assert/strict';
import {carrierBoard,circuitSolved,startCircuit,extendCircuit,derelictSignal,straightCircuitCells,DERELICT_REWARD_MULTIPLIER} from '../carrier-terminal.mjs';
import {carrierDetour,currentDetour,detectDetour,finishCarrierDetour,surveyDetour,nextSideObjective,visitDetour,stageDerelictTrials} from '../route-detours.mjs';
import {newSave,normalizeSave,resolveCarrierCache,tickFleetExpeditions,voyageReward} from '../engine.mjs';
import {commissionShip,equipStarship,orderSpareShip,openCharterPack,checkMechanicalFailure,shipLogistics,shipHasHack,derelictTerminalMode,fleetView,grantDerelictCache,PASSIVE_EXPEDITION_MS} from '../fleet.mjs';
function setup(hack=false){
 const s=newSave();s.cleared=1;
 s.fleet.items=['relic-starship','pilotlight',hack?'hack':'patchbay'].map((key,i)=>({key,id:i+1}));s.fleet.seq=3;
 assert.ok(commissionShip(s.fleet,1,[2,3]));assert.ok(equipStarship(s.fleet,1));
 s.detours.origin={leg:1,stage:'fork',nodes:[{id:0,kind:'derelict',lane:-1,parent:null},{id:1,kind:'survey',lane:1,parent:null}],visited:[],completed:[],at:null,history:[]};
 return s;
}
test('hundreds of terminals are deterministic, solvable, randomized, and cover the whole grid',()=>{
 const layouts=new Set();
 for(let seed=1;seed<=500;seed++){
  const b=carrierBoard(seed);assert.deepEqual(b,carrierBoard(seed));assert.ok(circuitSolved(b,b.solution));
  assert.equal(b.size,8);
  assert.equal(new Set(b.pairs.map(x=>x.code)).size,8);
  const distances=b.pairs.map(p=>Math.abs(p.start%8-p.end%8)+Math.abs(Math.floor(p.start/8)-Math.floor(p.end/8)));
  assert.ok(Math.min(...distances)>=2);
  assert.ok(b.solution.filter((path,i)=>path.length-1-distances[i]>=2&&distances[i]>=3).length>=3);
  assert.ok(b.solution.every(path=>path.length>=7&&path.length<=9));
  layouts.add(JSON.stringify(b.pairs.map(x=>[x.start,x.end])));
 }
 assert.ok(layouts.size>180);
 const sampled=Array.from({length:20000},(_,i)=>i).filter(derelictSignal).length;
 assert.ok(sampled>150&&sampled<250);
});
test('dragging wires can backtrack, cannot cross another line or short pins, and validates the whole board',()=>{
 const b=carrierBoard(327618),paths=b.pairs.map(()=>[]);
 const path=b.solution[0],idx=startCircuit(b,paths,path[0]);
 assert.equal(idx,0);assert.equal(extendCircuit(b,paths,idx,b.pairs[1].start),false);
 assert.equal(extendCircuit(b,paths,idx,path[1]),true);
 assert.equal(extendCircuit(b,paths,idx,path[0]),true);
 assert.equal(paths[idx].length,1);assert.equal(circuitSolved(b,paths),false);
 b.solution.forEach((p,i)=>{
  assert.equal(startCircuit(b,paths,p.at(-1)),i);
  p.slice(0,-1).reverse().forEach(cell=>assert.equal(extendCircuit(b,paths,i,cell),true));
 });
 assert.ok(circuitSolved(b,paths));
});
test('skip setting skips only derelict targets; abandoning is preserved and cannot pay',()=>{
 const s=setup();
 const nodes=s.detours.origin.nodes;
 assert.equal(nextSideObjective({available:nodes},true).id,1);assert.equal(nextSideObjective({available:nodes},false).id,0);
 assert.equal(nextSideObjective({available:[nodes[0]]},true),null);
 assert.ok(visitDetour(s,'origin',1,0));assert.ok(finishCarrierDetour(s,'origin',1,0,false));
 const saved=normalizeSave(s);assert.equal(saved.detours.origin.stage,'mapped');assert.deepEqual(saved.detours.origin.abandoned,[0]);
 assert.equal(resolveCarrierCache(saved,[]),null);assert.equal(saved.derelictHacked,false);assert.equal(saved.fleet.items.length,3);
});
test('correct solution pays loot and Units directly, once',()=>{
 let s=setup();assert.ok(visitDetour(s,'origin',1,0));s=normalizeSave(s);
 const site=carrierDetour(s),b=carrierBoard(site.seed);
 assert.equal(resolveCarrierCache(s,[]),null);assert.equal(s.derelictHacked,false);
 const before=s.units,result=resolveCarrierCache(s,b.solution,{rng:()=>0});
 assert.deepEqual(result.rewards.map(c=>c.kind),['structure','part','gear','ship','structure','part','gear','ship']);
 assert.equal(s.derelictHacked,true);
 assert.equal(normalizeSave(s).derelictHacked,true);
 const oldSave=structuredClone(s);delete oldSave.derelictHacked;
 assert.equal(normalizeSave(oldSave).derelictHacked,true);
 const archived=structuredClone(oldSave.detours.origin);
 oldSave.detours.origin={leg:archived.leg+1,stage:'fork',nodes:[{id:0,lane:1,parent:null,kind:'survey'}],visited:[],completed:[],history:[archived]};
 assert.equal(normalizeSave(oldSave).derelictHacked,true);
 assert.equal(result.cargoReturned,false);assert.equal(s.fleet.activeHull,1);
 assert.ok(fleetView(s.fleet).available.some(c=>c.kind==='structure'));assert.equal(shipLogistics(s.fleet,1).pendingUnits,0);assert.ok(result.paidUnits>0);assert.equal(s.units,before+result.paidUnits);
 assert.equal(resolveCarrierCache(normalizeSave(s),b.solution),null);
});
test('Hack is Uncommon within crew pulls and repairs like an engineer',()=>{
 const s=setup(true);s.units=10000;s.fleet.opened=1;
 const rolls=[.381,.70,0];
 const items=openCharterPack(s,()=>rolls.shift());
 assert.equal(items[0].name,'Hack');assert.equal(items[0].rarity,'Uncommon');assert.ok(shipHasHack(s.fleet,1));
 assert.deepEqual(checkMechanicalFailure(s.fleet,1,0,1000),{onboard:true,until:0});
});
test('dispatched ships only claim carrier terminals with Hack aboard',()=>{
 for(const canHack of [false,true]){
  const s=setup(canHack),f=s.fleet,t=1000;
  equipStarship(f,null);assert.ok(orderSpareShip(f,1,'origin',t));
  const rolls=[.5,0,0,0,0,0,0];
  const before=s.units,paid=tickFleetExpeditions(s,t+PASSIVE_EXPEDITION_MS,()=>rolls.shift());
  assert.equal(paid.explored,1);assert.equal(s.units,before+paid.units);
  assert.equal(shipLogistics(f,1).pendingUnits,0);
  assert.ok(paid.units>(canHack?12000:0));
  const structures=shipLogistics(f,1).cargo.filter(c=>c.kind==='structure');
  assert.equal(structures.length,canHack?1:0);assert.equal(Boolean(f.orders[1]),true);
 }
});

test('private trial queue inserts two playable carriers without replacing any existing side quests',()=>{
 let s=setup();
 s.derelictTrial=2;
 assert.equal(stageDerelictTrials(s),2);
 assert.equal(s.detours.origin.nodes.length,4);
 assert.deepEqual(s.detours.origin.nodes.filter(n=>n.trial).map(n=>n.trial),[1,2]);
 s=normalizeSave(s);assert.equal(stageDerelictTrials(s),0);
 for(const trial of [1,2]){
  const choices=s.detours.origin.nodes.filter(n=>!s.detours.origin.visited.includes(n.id));
  const n=nextSideObjective({available:choices},true);
  assert.equal(n.trial,trial);assert.ok(visitDetour(s,'origin',1,n.id));
  const site=carrierDetour(s);assert.equal(site.trial,trial);
  const result=resolveCarrierCache(s,carrierBoard(site.seed).solution,{rng:()=>0});
  assert.equal(result.inCargo,false);assert.equal(s.fleet.activeHull,1);
 }
 assert.equal(s.detours.origin.completed.length,2);assert.equal(s.cleared,1);
});
test('private trials wait for an already docked objective to resolve',()=>{
 const s=setup();assert.ok(visitDetour(s,'origin',1,0));s.derelictTrial=2;
 assert.equal(stageDerelictTrials(s),0);assert.equal(s.derelictTrial,2);
 assert.ok(finishCarrierDetour(s,'origin',1,0,false));
 assert.equal(stageDerelictTrials(s),2);
});

test('primary Hack bypasses the circuit, unlocks the ignore setting, and pays ten times the previous Units and XP',()=>{
 const s=setup(true);assert.ok(visitDetour(s,'origin',1,0));
 const before=s.units,legacy=structuredClone(s),site=carrierDetour(legacy);
 const old=finishCarrierDetour(legacy,site.galaxy??'origin',site.leg,site.node,true);
 const prior=voyageReward(legacy,{units:old.units*20,xp:old.xp*2},undefined,true,'origin',true);
 const reward=resolveCarrierCache(s,[],{automatic:true,rng:()=>0.99});
 assert.ok(reward);
 assert.equal(reward.paidUnits,Math.floor(reward.units*.6));
 assert.equal(reward.units,prior.units*DERELICT_REWARD_MULTIPLIER);
 assert.equal(reward.xp,prior.xp*DERELICT_REWARD_MULTIPLIER);
 assert.equal(s.units,before+reward.paidUnits);
 assert.equal(s.derelictHacked,true);
 assert.equal(resolveCarrierCache(s,[],{automatic:true}),null);
 assert.equal(normalizeSave(s).derelictHacked,true);
});
test('an unequipped or dead Hack cannot bypass a primary terminal',()=>{
 for(const scenario of ['none','dead']){
  const s=setup(true);assert.ok(visitDetour(s,'origin',1,0));
  if(scenario==='dead')s.fleet.items.find(c=>c.key==='hack').condition='dead';
  else s.fleet.ships[0].crew.pop();
  assert.equal(resolveCarrierCache(s,[],{automatic:true}),null);
  assert.equal(s.units,5000);
  assert.equal(carrierDetour(s),null);
  assert.equal(currentDetour(s).kind,'survey');
  assert.ok(surveyDetour(s,'origin'),'old route is still playable as a survey');
  assert.equal(s.detours.origin.nodes[0].kind,'survey');
 }
});

test('a successful manual or automatic hack with Smuggler scales bonus Stardust once',()=>{
 for(const automatic of [false,true]){
  let s=setup(automatic);
  Object.assign(s.fleet.items[1],{key:'smuggler',lv:7});
  assert.ok(visitDetour(s,'origin',1,0));
  const paths=automatic?[]:carrierBoard(carrierDetour(s).seed).solution;
  assert.equal(resolveCarrierCache(s,[],{automatic:false,rng:()=>0}),null);
  // Keep the regular 10% expedition roll a miss and hit the independent jackpot.
  const rolls=[.9,.9,.9,.9,.9,.9,.000999];
  const result=resolveCarrierCache(s,paths,{automatic,rng:()=>rolls.shift()});
  assert.equal(result.bonusStardust,automatic?10:20);
  assert.equal(result.specialLoot.length,0);
  s=normalizeSave(JSON.parse(JSON.stringify(s)));
  const stash=s.fleet.items.filter(c=>c.key==='stardust');
  assert.equal(stash.length,automatic?10:20);
  assert.equal(new Set(stash.map(c=>c.id)).size,automatic?10:20);
  assert.ok(stash.every(c=>c.finderLevel===7));
  assert.equal(resolveCarrierCache(s,paths,{automatic,rng:()=>0}),null);
 }
});
test('derelict Stardust bonus does not trigger without Smuggler aboard or at the probability boundary',()=>{
 for(const location of ['reserve','aboard']){
  const s=setup(true);
  if(location==='aboard')s.fleet.items[1].key='smuggler';
  else s.fleet.items.push({key:'smuggler',id:++s.fleet.seq});
  assert.ok(visitDetour(s,'origin',1,0));
  const rolls=[.9,.9,.9,.9,.9,.9,.001];
  const result=resolveCarrierCache(s,[],{automatic:true,rng:()=>location==='reserve'?0:rolls.shift()});
  assert.equal(result.bonusStardust,0);
  assert.equal(s.fleet.items.filter(c=>c.key==='stardust').length,0);
 }
});
test('fast 8×8 mobile straight swipes fill intermediate cells without guessing diagonals',()=>{
 assert.deepEqual(straightCircuitCells(7,0,8),[6,5,4,3,2,1,0]);
 assert.deepEqual(straightCircuitCells(2,34,8),[10,18,26,34]);
 assert.deepEqual(straightCircuitCells(0,9,8),[9]);
 assert.deepEqual(straightCircuitCells(-1,7,8),[]);
 const b=carrierBoard(327618),paths=b.pairs.map(()=>[]);
 const i=b.solution.findIndex(path=>path.some((x,j)=>j>1&&straightCircuitCells(path[j-2],x,8).length===2));
 assert.ok(i>=0);
 const path=b.solution[i],end=path.findIndex((x,j)=>j>1&&straightCircuitCells(path[j-2],x,8).length===2);
 startCircuit(b,paths,path[0]);
 path.slice(1,end-1).forEach(cell=>assert.ok(extendCircuit(b,paths,i,cell)));
 for(const cell of straightCircuitCells(paths[i].at(-1),path[end],8))assert.ok(extendCircuit(b,paths,i,cell));
 assert.deepEqual(paths[i],path.slice(0,end+1));
});
test('dispatched Hack cache defaults to 10× Units but identical loot when rolls match',()=>{
 const boosted=setup(true),previous=setup(true);
 for(const s of [boosted,previous]){equipStarship(s.fleet,null);assert.ok(orderSpareShip(s.fleet,1,'origin',1000));}
 const fresh=grantDerelictCache(boosted.fleet,1,()=>.3,1001);
 const before=grantDerelictCache(previous.fleet,1,()=>.3,1001,2000);
 assert.deepEqual(fresh.rewards.map(c=>c.key),before.rewards.map(c=>c.key));
 assert.equal(fresh.fleetUnits,before.fleetUnits*10);
});

test('the hacking grid uses eight distinct non-text pin pairs and prevents grid-only context menus',async()=>{
 const {readFileSync}=await import('node:fs');
 const {runInNewContext}=await import('node:vm');
 const {pairAt}=await import('../carrier-terminal.mjs');
 const src=readFileSync(new URL('../dist/app.mjs',import.meta.url),'utf8');
 const css=readFileSync(new URL('../dist/styles.css',import.meta.url),'utf8');
 const markers=src.slice(src.indexOf('const CIRCUIT_PINS='),src.indexOf('function drawTerminalBoard()'));
 const open=src.slice(src.indexOf('function openCarrierTerminal()'),src.indexOf('function abandonTerminal()'));
 const terminalDialog={innerHTML:'',open:false,showModal(){this.open=true;},querySelector(){return {focus(){}};}};
 runInNewContext(markers+open+';openCarrierTerminal()',{
  carrierDetour:()=>({seed:327618,mode:'manual'}),carrierBoard,pairAt,terminalDialog,s:{galaxy:'origin',fleet:{activeHull:1}},terminalState:null,
  expeditionMode:"",autoExpedition:false,document:{},sound:{cue(){}},drawTerminalBoard(){},closeExpeditionOptions(){},showExpeditionDecision(dialog){dialog.showModal();}
 });
 const html=terminalDialog.innerHTML;
 assert.match(html,/Wireright · Double rewards/);
 assert.match(html,/Connect matching symbols/);
 assert.doesNotMatch(html,/Connect matching numbers/);
 const cells=[...html.matchAll(/<button type="button" data-circuit-cell="\d+" aria-label="([^"]+)">([^]*?)<\/button>/g)];
 assert.equal(cells.length,64);
 const paths=new Map();
 for(const [,label,content] of cells){
  assert.doesNotMatch(content,/<(?:span|text)\b/);
  const pin=content.match(/class="circuit-pin"[^>]*><path[^>]* d="([^"]+)"/);
  if(!pin)continue;
  assert.match(label,/\b(circle|triangle|diamond|square|plus|star|ring|hexagon) terminal$/);
  paths.set(pin[1],(paths.get(pin[1])??0)+1);
 }
 assert.equal(paths.size,8);
 assert.deepEqual([...paths.values()],Array(8).fill(2));
 assert.match(css,/\.circuit-board\{[^}]*-webkit-user-select:none;user-select:none;-webkit-touch-callout:none/);
 const contextMenu=src.slice(src.indexOf("terminalDialog.addEventListener('contextmenu'"),src.indexOf("terminalDialog.addEventListener('pointerdown'"));
 let handler, prevented=0;
 runInNewContext(contextMenu,{terminalDialog:{addEventListener(type,callback){assert.equal(type,'contextmenu');handler=callback;}}});
 for(const onGrid of [false,true])handler({target:{closest(selector){assert.equal(selector,'.circuit-board');return onGrid;}},preventDefault(){prevented++;}});
 assert.equal(prevented,1);
});

test('scan events never generate carriers without eligible assigned crew, while both specialists qualify',()=>{
 const counts={patchbay:0,hack:0,wrenchhand:0,reserve:0,dead:0,unbuilt:0};
 for(const kind of Object.keys(counts)){
  for(let seed=1;seed<=400;seed++){
   const s=setup(kind==='hack');
   s.detours={};s.voyage.seed=seed;
   if(kind==='wrenchhand')s.fleet.items[2].key='wrenchhand';
   if(kind==='reserve')s.fleet.ships[0].crew.pop();
   if(kind==='dead')s.fleet.items[2].condition='dead';
   if(kind==='unbuilt')s.fleet.activeHull=null;
   assert.equal(detectDetour(s,'origin'),true);
   counts[kind]+=s.detours.origin.nodes.filter(n=>n.kind==='derelict').length;
  }
 }
 assert.ok(counts.patchbay>0);assert.equal(counts.patchbay,counts.hack);
 for(const k of ['wrenchhand','reserve','dead','unbuilt']) assert.equal(counts[k],0);
});

test('private derelict trial debug cannot give an unqualified crew a carrier encounter',()=>{
 const s=setup();s.fleet.items[2].key='wrenchhand';
 s.derelictTrial=2;s.detours={};
 assert.equal(stageDerelictTrials(s),0);assert.equal(s.derelictTrial,2);assert.deepEqual(s.detours,{});
 s.fleet.items[2].key='patchbay';
 assert.equal(stageDerelictTrials(s),2);
});

test('Wireright takes precedence with both specialists; doubles payout and items without rerolling',()=>{
 const manual=setup(),automatic=setup(true);automatic.voyage.seed=manual.voyage.seed;
 for(const s of [manual,automatic]){
  // Smuggler is the assigned pilot for the special salvage rolls.
  s.fleet.items[1].key='smuggler';
  s.colonies=[{colonized:true,plots:[{key:'scrapyard',since:0}]}];
 }
 // Existing saves may carry an extra Engineer slot on an expanded ship.
 manual.fleet.items.push({id:4,key:'hack'});manual.fleet.seq=4;
 manual.fleet.ships[0].crew.push(4);
 for(const s of [manual,automatic])assert.ok(visitDetour(s,'origin',1,0));
 const aSite=carrierDetour(automatic),mSite=carrierDetour(manual);
 assert.equal(derelictTerminalMode(manual.fleet),'manual');
 assert.equal(aSite.mode,'automatic');assert.equal(mSite.mode,'manual');
 assert.equal(resolveCarrierCache(manual,[],{automatic:true,rng:()=>0}),null);
 assert.equal(resolveCarrierCache(automatic,carrierBoard(aSite.seed).solution,{rng:()=>0}),null);
 const a=resolveCarrierCache(automatic,[],{automatic:true,rng:()=>0});
 const m=resolveCarrierCache(manual,carrierBoard(mSite.seed).solution,{rng:()=>0});
 for(const prop of ['units','xp','paidUnits','charterPack','bonusStardust']) assert.equal(m[prop],a[prop]*2,prop);
 for(const prop of ['rewards','specialLoot'])assert.equal(m[prop].length,a[prop].length*2,prop);
 assert.deepEqual(m.rewards.map(x=>x.key),[...a.rewards,...a.rewards].map(x=>x.key));
 assert.equal(new Set(manual.fleet.items.map(x=>x.id)).size,manual.fleet.items.length);
 assert.equal(resolveCarrierCache(manual,carrierBoard(mSite.seed).solution,{rng:()=>0}),null);
});
