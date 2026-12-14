import {testCharterCrew} from './charter-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,openPacks,upgrade,createBattle,advanceBattle,resolveSurvey} from '../engine.mjs';
import {markArrival,waypoint,systemWaypoint,waypoint as legacyWaypoint,voyageState,quadrant,voyageMiles} from '../charter.mjs';
import {starMap,routePoints,exposedVista} from '../star-map.mjs';
import {arenaVenue,arenaMarkup} from '../arena.mjs';
function crew(){const s=newSave();openPacks(s,3,true,()=>0);s.cleared=4;s.voyage.legacyThrough=Number.MAX_SAFE_INTEGER;testCharterCrew(s,16);return s;}
test('legacy saves keep the inner route, currency, level, collection and squad',()=>{
 const raw=crew();raw.units=773;raw.level=12;delete raw.voyage;
 const restored=normalizeSave(raw);assert.equal(restored.cleared,4);assert.equal(restored.units,773);
 assert.equal(restored.level,12);assert.deepEqual(restored.team,raw.team);assert.deepEqual(restored.owned,raw.owned);assert.equal(restored.voyage.legs,0);
});
test('new sectors keep generating deterministic, sequential routes with distinct contacts',()=>{
 for(const group of [0,1,2,100,10000,2**31,2**33]){
  const legs=Array.from({length:4},(_,i)=>waypoint(group*4+i));
  assert.equal(legs[3].kind,'hostile');assert.equal(new Set(legs.filter(n=>n.kind==='hostile').map(n=>n.name)).size,2);
  assert.equal(legs.filter(n=>n.kind==='hostile').length,2);assert.equal(legs[2].sector.code,quadrant(group*4).code);
  for(const n of legs){
   assert.deepEqual(n,waypoint(n.index));assert.equal(voyageMiles(n.index+1)-voyageMiles(n.index),n.arrival);
   assert.doesNotThrow(()=>starMap({position:n.slot,palette:n.sector.palette,kind:n.kind,seed:n.sector.seed}));
  }
 }
});
test('frontier arrival survives reload; choosing one signal reward advances exactly once',()=>{
 let s=crew();s.cleared=3;assert.equal(markArrival(s,0),false);s.cleared=4;
 assert.equal(resolveSurvey(s,0,'survey'),null);assert.equal(markArrival(s,1),false);
 assert.equal(markArrival(s,0),true);assert.equal(markArrival(s,0),false);
 s=normalizeSave(JSON.parse(JSON.stringify(s)));assert.equal(s.voyage.arrived,true);
 const before=s.units,reward=resolveSurvey(s,0,'survey');assert.equal(reward.xp,42);
 assert.ok(reward.paidUnits>0);assert.equal(s.units,before+reward.paidUnits);assert.equal(s.fleet.ships[0].pendingUnits,0);assert.equal(s.voyage.surveys,1);assert.equal(s.voyage.legs,1);
 assert.equal(s.voyage.arrived,false);assert.equal(resolveSurvey(s,0,'salvage'),null);assert.equal(s.units,before+reward.paidUnits);
});
test('frontier fights preserve old progress; enemies never invade Quick Match or drop rewards twice',()=>{
 const s=crew();s.units=10000;for(const id of s.team)for(let n=0;n<6;n++)upgrade(s,id);
 s.voyage.legs=2;while(waypoint(s.voyage.legs).kind!=='hostile')s.voyage.legs++;
 const index=s.voyage.legs;assert.equal(createBattle(s,'frontier'),null);
 markArrival(s,index);assert.equal(resolveSurvey(s,index,'survey'),null);
 const before=s.units,match=createBattle(s,'frontier',()=>.3);assert.equal(match.name,waypoint(index).name);
 for(let i=0;i<1000&&!match.done;i++)advanceBattle(s,match,100);
 assert.ok(match.done&&match.won);assert.equal(s.voyage.legs,index+1);assert.equal(s.cleared,4);
 assert.equal(match.reward,waypoint(index).reward);assert.ok(match.paidUnits>0);assert.equal(s.units,before+match.paidUnits);assert.ok(!advanceBattle(s,match,500));assert.equal(s.voyage.legs,index+1);
 assert.equal(createBattle(s,null).stage,null);
});
test('a lost frontier fight keeps its location available for retry',()=>{
 const s=crew();s.voyage.legs=3;markArrival(s,3);const b=createBattle(s,'frontier',()=>.3);
 b.a.forEach(f=>{f.cur=0;});advanceBattle(s,b,1);assert.ok(b.done&&!b.won);
 assert.equal(s.voyage.legs,3);assert.ok(s.voyage.arrived);assert.equal(createBattle(s,'frontier'),null);testCharterCrew(s);assert.ok(createBattle(s,'frontier'));assert.equal(b.reward,10);
});
test('pre-existing arrivals keep their identity and new routes retain a distinct seed',()=>{
 const raw=crew();raw.voyage={legs:9,arrived:true,surveys:4,salvages:1,last:'survey'};
 const migrated=normalizeSave(raw);
 assert.equal(migrated.voyage.legs,9);assert.ok(migrated.voyage.arrived);
 assert.equal(systemWaypoint(migrated.voyage).name,legacyWaypoint(9).name);
 const first=voyageState({seed:123,legs:5,legacyThrough:-1}),second=voyageState({seed:456,legs:5,legacyThrough:-1});
 assert.notDeepEqual(Array.from({length:15},(_,i)=>systemWaypoint(first,i).name),Array.from({length:15},(_,i)=>systemWaypoint(second,i).name));
 assert.deepEqual(systemWaypoint(first),systemWaypoint(voyageState(JSON.parse(JSON.stringify(first)))));
 const opening=newSave();opening.innerSeen=0;const reload=normalizeSave(opening);
 assert.equal(reload.innerSeen,0);assert.equal(reload.voyage.seed,opening.voyage.seed);
});
test('the navigation window pans past varied systems and shows only the next world through the fog',()=>{
 const a=routePoints(12,876),b=routePoints(13,876);
 assert.notDeepEqual(a,b);
 assert.deepEqual(a.slice(1).map(p=>p[1]),b.slice(0,-1).map(p=>p[1]));
 assert.ok(new Set(Array.from({length:20},(_,i)=>routePoints(i,876).map(p=>p[1]).join(','))).size>17);
 const before=starMap({cursor:12,seed:876}),after=starMap({cursor:12,seed:876,docked:true,kind:'salvage'});
 assert.equal((before.match(/>\?<\/text>/g)??[]).length,2);
 assert.equal((after.match(/>\?<\/text>/g)??[]).length,1);
 assert.ok(before.includes('chart-fog-bank'));assert.doesNotMatch(before,/id="cv-planet"[\s\S]* r="40" fill="url\(#cv-planet\)"/);
});
test('the same galaxy art spans every system and the sky phase wraps seamlessly',async()=>{
 const {readFileSync}=await import('node:fs'),{skyProgress}=await import('../star-map.mjs');
 for(const [galaxy,file] of [['origin','silver-wake.webp'],['veil','crimson-veil.webp']]){
  for(let i=0;i<60;i++){
   assert.equal(exposedVista(i,true,galaxy).file,file);
   assert.equal(exposedVista(i,false,galaxy).file,file);
   assert.equal(skyProgress(i,true,null),skyProgress(i+1,false,null));
  }
  assert.equal(readFileSync(new URL('../assets/charter/'+file,import.meta.url)).toString('ascii',8,12),'WEBP');
  const markup=starMap({cursor:28,docked:true,galaxy});
  assert.equal((markup.match(new RegExp(file,'g'))??[]).length,4);
  assert.ok(markup.indexOf('chart-sky')<markup.indexOf('chart-fog-bank'));
 }
 assert.equal(skyProgress(24,true,null),0);
 assert.equal(skyProgress(1,false,'fork'),10);
 assert.equal(skyProgress(1,false,'docked'),13);
 assert.equal(skyProgress(1,true,'rejoined'),16);
});

test('arena art follows the exact Charter destination while Quick Match has no artwork',()=>{
 const s=crew();
 const quick=createBattle(s,null,()=>.2);
 assert.deepEqual(arenaVenue(quick),{className:'quick-arena',name:'',asset:''});
 assert.doesNotMatch(arenaMarkup(quick),/arena-landscape/);
 for(const i of [0,1,2,3]){
  const b=createBattle(s,i,()=>.2),vista=exposedVista(i,true);assert.equal(arenaVenue(b).asset,vista.file);
  assert.ok(arenaMarkup(b).includes(vista.file));
 }
 const b={stage:'frontier',frontier:42};
 assert.equal(arenaVenue(b).asset,exposedVista(46,true).file);
});
test('detour routes draw above a straight line and share matching endpoints',async()=>{
 const {starMap,routeGeometry}=await import('../star-map.mjs');
 const {start,side,forward}=routeGeometry(1,47);
 assert.ok(side[1]<Math.min(start[1],forward[1]));
 const map=starMap({cursor:1,seed:47,detour:{stage:'fork'}});
 assert.ok(map.includes('M'+start.join(' ')+' L'+side.join(' ')));
 assert.ok(map.includes('M'+side.join(' ')+' L'+forward.join(' ')));
 assert.ok(map.includes('M'+start.join(' ')+' L'+forward.join(' ')));
 assert.equal((map.match(/branch-edge /g)??[]).length,4); // Stem, actual upper detour and return, plus main route.
 assert.match(starMap({cursor:1,seed:47,detour:{stage:'docked'}}),new RegExp('data-ship-x="'+side[0]+'" data-ship-y="'+side[1]+'"'));
 assert.match(starMap({cursor:1,seed:47,docked:true}),new RegExp('data-ship-x="'+forward[0]+'" data-ship-y="'+forward[1]+'"'));
});
test('optional systems, rewards, and skipped branches persist separately without advancing the main route',async()=>{
 const {currentDetour,detectDetour,visitDetour,surveyDetour,resolveCombatDetour,closeDetour}=await import('../route-detours.mjs');
 let s=newSave();s.cleared=1;s.legacyVeilAccess=true;s.voyage.seed=2;
 assert.ok(detectDetour(s,'origin'));assert.ok(detectDetour(s,'veil'));
 assert.ok(!detectDetour(s,'origin'));
 assert.ok(!visitDetour(s,'origin',0));assert.ok(!surveyDetour(s,'origin'));
 assert.ok(visitDetour(s,'origin',1));
 s=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(currentDetour(s,'origin').stage,'docked');
 assert.ok(!closeDetour(s,'origin',1,'rejoin'));
 const q=currentDetour(s,'origin');
 assert.ok((q.kind==='combat'?resolveCombatDetour(s,'origin',1,q.at,true):surveyDetour(s,'origin')).units>=65);
 assert.equal(surveyDetour(s,'origin'),null);
 assert.ok(closeDetour(s,'origin',1,'rejoin'));
 assert.ok(closeDetour(s,'veil',0,'straight'));
 assert.ok(!visitDetour(s,'veil',0));
 assert.equal(s.cleared,1);assert.equal(s.veilVoyage.legs,0);
 s=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(currentDetour(s,'origin').stage,'rejoined');
 assert.equal(currentDetour(s,'veil').stage,'bypassed');
 s.cleared++;
 assert.equal(currentDetour(s,'origin'),null);
});
test('both galaxy routes stay stuck on their own defeated expedition across reload and grinding',async()=>{
 const {selectGalaxy,galaxyUnlocked,voyageOf}=await import('../charter.mjs');
 const s=newSave();testCharterCrew(s,16);const cards=openPacks(s,3,true,()=>0);
 assert.equal(galaxyUnlocked(s,'veil'),false);
 assert.equal(selectGalaxy(s,'veil'),false);
 s.cleared=4;s.legacyVeilAccess=true;
 const snapshots={};
 for(const galaxy of ['origin','veil']){
  assert.equal(selectGalaxy(s,galaxy),true);
  const v=voyageOf(s);while(systemWaypoint(v).kind!=='hostile')v.legs++;
  assert.ok(markArrival(s,v.legs));const b=createBattle(s,'frontier',()=>.35);
  snapshots[galaxy]=[v.legs,systemWaypoint(v).name];
  // Select the other route before a loss resolves to check the saved mission ID.
  selectGalaxy(s,galaxy==='origin'?'veil':'origin');
  b.a.forEach(f=>f.cur=0);advanceBattle(s,b,1);
  assert.equal(v.blocked,true);assert.equal(v.arrived,true);assert.equal(resolveSurvey(s,v.legs,'survey',galaxy),null);testCharterCrew(s,16);
 }
 const restored=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.ok(createBattle(restored,null,()=>.3));
 restored.units+=150; // Model a Quick Match win before opening the now 1,000-Unit pack.
 assert.ok(openPacks(restored,1,false,()=>0));
 assert.ok(upgrade(restored,cards[0].id));
 for(const galaxy of ['origin','veil']){
  selectGalaxy(restored,galaxy);const v=voyageOf(restored);
  assert.deepEqual([v.legs,systemWaypoint(v).name],snapshots[galaxy]);
  assert.ok(v.blocked&&v.arrived);assert.equal(markArrival(restored,v.legs),false);
  const retry=createBattle(restored,'frontier',()=>.35);assert.equal(retry.name,snapshots[galaxy][1]);
  if(galaxy==='origin'){
   while(!retry.done)advanceBattle(restored,retry,200);
   assert.equal(retry.won,true);assert.equal(v.blocked,false);assert.equal(v.legs,snapshots[galaxy][0]+1);
  }
 }
});
test('weak patrols span 1–9 enemies, with at most three in play and no terminal stall',async()=>{
 const {overlaps}=await import('../spatial.mjs');
 const totals=new Set();
 for(let seed=3;seed<34;seed++){
  const s=crew();const route=s.voyage;route.legacyThrough=-1;route.seed=seed;
  while(systemWaypoint(route).kind!=='hostile')route.legs++;
  const node=systemWaypoint(route);totals.add(node.enemy.length);
  assert.ok(node.enemy.every(([, , , hp,atk])=>hp<=132&&atk<=16));
  assert.ok(markArrival(s,route.legs));
  const b=createBattle(s,'frontier',()=>.5),enemyIds=new Set();
  while(!b.done){
   assert.ok(b.e.length<=3);for(const f of b.e)enemyIds.add(f.id);
   const u=[...b.a,...b.e].filter(f=>f.cur>0);for(let i=0;i<u.length;i++)for(let j=i+1;j<u.length;j++)assert.equal(overlaps(u[i],u[j]),false);
   advanceBattle(s,b,80);
  }
  assert.equal(b.won,true);assert.equal(enemyIds.size,node.enemy.length);
  assert.equal(b.wave,Math.ceil(node.enemy.length/3));assert.ok(b.timeMs<55000);
 }
 assert.deepEqual([...totals].sort(),[1,2,3,4,5,6,7,8,9]);
});

test('side quests can be completed in either direction, unlock rarer chains, and persist behind the current leg',async()=>{
 const {currentDetour,pastDetours,detectDetour,visitDetour,surveyDetour,resolveCombatDetour,closeDetour,sideQuestChance}=await import('../route-detours.mjs');
 const {detourNodePoint,routeGeometry,starMap}=await import('../star-map.mjs');
 let s;for(let seed=1;seed<1000;seed++){
  const trial=newSave();trial.cleared=1;trial.voyage.seed=seed;
  detectDetour(trial,'origin');visitDetour(trial,'origin',1,1);
  const q=currentDetour(trial,'origin'),earned=q.kind==='combat'?resolveCombatDetour(trial,'origin',1,q.at,true):surveyDetour(trial,'origin');
  if(earned.discovered){s=trial;break;}
 }
 assert.ok(s);
 let route=currentDetour(s,'origin');
 assert.equal(route.completed.length,1);assert.equal(route.nodes.length,3);
 assert.equal(route.nodes.find(n=>n.id===2).parent,1);
 assert.ok(route.available.some(n=>n.id===0)&&route.available.some(n=>n.id===2));
 const geo=routeGeometry(1,s.voyage.seed);
 assert.ok(detourNodePoint(geo,route,0)[1]<detourNodePoint(geo,route,1)[1]);
 const plot=starMap({cursor:1,seed:s.voyage.seed,detour:route});
 assert.equal((plot.match(/data-side-stop=/g)??[]).length,3);
 s=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.ok(!visitDetour(s,'origin',1,1),'completed route cannot pay twice');
 let n=1;
 while((route=currentDetour(s,'origin')).available.length){
  assert.ok(visitDetour(s,'origin',1,route.available.at(-1).id));
  const q=currentDetour(s,'origin'),reward=q.kind==='combat'?resolveCombatDetour(s,'origin',1,q.at,true):surveyDetour(s,'origin');assert.equal(reward.stop,++n);
  assert.ok(reward.units>=140);assert.equal(surveyDetour(s,'origin'),null);
 }
 assert.ok(n>=3);assert.ok(closeDetour(s,'origin',1,'rejoin'));
 assert.deepEqual([1,2,3,4,5,6].map(sideQuestChance),[.36,.16,.07,.03,.01,0]);
 s.cleared++;
 s=normalizeSave(JSON.parse(JSON.stringify(s)));
 const history=pastDetours(s,'origin');
 assert.equal(history.length,1);assert.equal(history[0].completed.length,n);
 const after=starMap({cursor:2,seed:s.voyage.seed,history});
 assert.ok(after.includes('chart-detour-history'));assert.equal((after.match(/data-side-stop=/g)??[]).length,n);
 s.cleared=4;for(let i=0;i<12;i++) {s.voyage.legs=i;if(detectDetour(s,'origin'))break;}
 assert.equal(pastDetours(s,'origin')[0].completed.length,n);
});
test('old completed side quests still appear in the trail after a reload',async()=>{
 const {pastDetours}=await import('../route-detours.mjs');
 const s=normalizeSave({...newSave(),cleared:2,detours:{origin:{leg:1,stage:'rejoined'}}});
 assert.equal(pastDetours(s,'origin')[0].nodes[0].done,true);
});

test('paired detours are half combat and half survey, with no rerolls after reload',async()=>{
 const {detectDetour,currentDetour}=await import('../route-detours.mjs');
 for(let seed=1;seed<=64;seed++){
  const s=newSave();s.cleared=1;s.voyage.seed=seed;
  assert.ok(detectDetour(s,'origin'));
  const types=currentDetour(s,'origin').nodes.map(n=>n.kind);
  assert.deepEqual([...types].sort(),['combat','survey']);
  assert.deepEqual(currentDetour(normalizeSave(JSON.parse(JSON.stringify(s))),'origin').nodes.map(n=>n.kind),types);
 }
});
test('a combat detour waits for its own win and never clears or repays the main route',async()=>{
 const {detectDetour,currentDetour,visitDetour,surveyDetour}=await import('../route-detours.mjs');
 let s=newSave();testCharterCrew(s,16);openPacks(s,3,true,()=>0);s.cleared=1;s.voyage.seed=2;
 detectDetour(s,'origin');const target=currentDetour(s,'origin').nodes.find(n=>n.kind==='combat');
 assert.ok(visitDetour(s,'origin',1,target.id));
 assert.equal(surveyDetour(s,'origin'),null);
 assert.equal(createBattle(s,'detour',()=>.4,'veil'),null);
 const lost=createBattle(s,'detour',()=>.4,'origin');assert.ok(lost.enemyTotal>=1&&lost.enemyTotal<=9);
 for(const f of lost.a)f.cur=0;
 assert.ok(advanceBattle(s,lost,10));assert.equal(lost.won,false);
 assert.equal(currentDetour(s,'origin').failed,true);assert.equal(currentDetour(s,'origin').completed.length,0);
 s=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(currentDetour(s,'origin').failed,true);
 testCharterCrew(s,16);
 for(const f of s.owned){f.hp*=20;f.atk*=20;f.heal*=20;}
 const won=createBattle(s,'detour',()=>.4,'origin');
 for(let i=0;i<600&&!won.done;i++)advanceBattle(s,won,500);
 assert.ok(won.won);assert.ok(won.reward>=65);assert.equal(currentDetour(s,'origin').completed.length,1);
 assert.equal(currentDetour(s,'origin').failed,false);assert.equal(s.cleared,1);assert.equal(s.innerSeen,null);
 const balance=s.units;
 assert.equal(advanceBattle(s,won,500),false);assert.equal(createBattle(s,'detour'),null);assert.equal(s.units,balance);
});
