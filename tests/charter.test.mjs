import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,openPacks,upgrade,createBattle,advanceBattle,resolveSurvey} from '../engine.mjs';
import {markArrival,waypoint,systemWaypoint,waypoint as legacyWaypoint,voyageState,quadrant,voyageMiles} from '../charter.mjs';
import {starMap,routePoints,exposedVista} from '../star-map.mjs';
import {arenaVenue,arenaMarkup} from '../arena.mjs';
function crew(){const s=newSave();openPacks(s,3,true,()=>0);s.cleared=4;s.voyage.legacyThrough=Number.MAX_SAFE_INTEGER;return s;}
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
 const before=s.units;assert.equal(resolveSurvey(s,0,'survey').xp,42);
 assert.ok(s.units>before);assert.equal(s.voyage.surveys,1);assert.equal(s.voyage.legs,1);
 assert.equal(s.voyage.arrived,false);assert.equal(resolveSurvey(s,0,'salvage'),null);
});
test('frontier fights preserve old progress; enemies never invade Quick Match or drop rewards twice',()=>{
 const s=crew();s.units=10000;for(const id of s.team)for(let n=0;n<6;n++)upgrade(s,id);
 s.voyage.legs=2;while(waypoint(s.voyage.legs).kind!=='hostile')s.voyage.legs++;
 const index=s.voyage.legs;assert.equal(createBattle(s,'frontier'),null);
 markArrival(s,index);assert.equal(resolveSurvey(s,index,'survey'),null);
 const match=createBattle(s,'frontier',()=>.3);assert.equal(match.name,waypoint(index).name);
 for(let i=0;i<1000&&!match.done;i++)advanceBattle(s,match,100);
 assert.ok(match.done&&match.won);assert.equal(s.voyage.legs,index+1);assert.equal(s.cleared,4);
 assert.equal(match.reward,waypoint(index).reward);assert.ok(!advanceBattle(s,match,500));assert.equal(s.voyage.legs,index+1);
 assert.equal(createBattle(s,null).stage,null);
});
test('a lost frontier fight keeps its location available for retry',()=>{
 const s=crew();s.voyage.legs=3;markArrival(s,3);const b=createBattle(s,'frontier',()=>.3);
 b.a.forEach(f=>{f.cur=0;});advanceBattle(s,b,1);assert.ok(b.done&&!b.won);
 assert.equal(s.voyage.legs,3);assert.ok(s.voyage.arrived);assert.ok(createBattle(s,'frontier'));assert.equal(b.reward,10);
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
test('the navigation window pans past varied systems and only scans the arrival',()=>{
 const a=routePoints(12,876),b=routePoints(13,876);
 assert.notDeepEqual(a,b);
 assert.deepEqual(a.slice(1).map(p=>p[1]),b.slice(0,-1).map(p=>p[1]));
 assert.ok(new Set(Array.from({length:20},(_,i)=>routePoints(i,876).map(p=>p[1]).join(','))).size>17);
 const before=starMap({cursor:12,seed:876}),after=starMap({cursor:12,seed:876,docked:true,kind:'salvage'});
 assert.equal((before.match(/>\?<\/text>/g)??[]).length,3);
 assert.equal((after.match(/>\?<\/text>/g)??[]).length,2);
 assert.ok(before.includes('chart-fog-bank'));assert.doesNotMatch(before,/id="cv-planet"[\s\S]* r="40" fill="url\(#cv-planet\)"/);
});
test('all three artwork plates load only for already-charted skies',async()=>{
 const {readFileSync}=await import('node:fs');
 const names=['The Silver Wake','The Crimson Veil','The Lightless Sea'];
 assert.deepEqual(names.map((_,i)=>exposedVista(i,true).name),names);
 for(let i=1;i<12;i++){
  assert.equal(exposedVista(i,false).file,exposedVista(i-1,true).file);
  assert.equal(exposedVista(i,true).name,names[i%3]);
 }
 for(let i=0;i<3;i++){
  const {file,name}=exposedVista(i,true);
  assert.equal(readFileSync(new URL('../assets/charter/'+file,import.meta.url)).toString('ascii',8,12),'WEBP');
  const markup=starMap({cursor:i,docked:true});
  assert.ok(markup.includes(name)&&markup.includes(file));
  assert.ok(markup.indexOf('vista-plate')<markup.indexOf('chart-fog-bank'));
 }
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
test('jump is one third as long and its pivot matches the ship in cropped or wide maps',async()=>{
 const {starMap,routePoints,shipPivot,ZOOM_MS}=await import('../star-map.mjs');
 assert.equal(ZOOM_MS,960/3);
 const [x,y]=routePoints(1,47)[1];
 assert.match(starMap({cursor:1,seed:47}),new RegExp('data-ship-x="'+x+'" data-ship-y="'+y+'"'));
 assert.deepEqual(shipPivot(360,200,x,y),[x,y]);
 assert.ok(shipPivot(400,200,x,y).every((v,i)=>Math.abs(v-[x*400/360,y*400/360+(200-200*400/360)/2][i])<1e-8));
 assert.deepEqual(shipPivot(300,200,x,y),[x-30,y]);
});
test('both galaxy routes stay stuck on their own defeated expedition across reload and grinding',async()=>{
 const {selectGalaxy,galaxyUnlocked,voyageOf}=await import('../charter.mjs');
 const s=newSave();const cards=openPacks(s,3,true,()=>0);
 assert.equal(galaxyUnlocked(s,'veil'),false);
 assert.equal(selectGalaxy(s,'veil'),false);
 s.cleared=4;
 const snapshots={};
 for(const galaxy of ['origin','veil']){
  assert.equal(selectGalaxy(s,galaxy),true);
  const v=voyageOf(s);while(systemWaypoint(v).kind!=='hostile')v.legs++;
  assert.ok(markArrival(s,v.legs));const b=createBattle(s,'frontier',()=>.35);
  snapshots[galaxy]=[v.legs,systemWaypoint(v).name];
  // Select the other route before a loss resolves to check the saved mission ID.
  selectGalaxy(s,galaxy==='origin'?'veil':'origin');
  b.a.forEach(f=>f.cur=0);advanceBattle(s,b,1);
  assert.equal(v.blocked,true);assert.equal(v.arrived,true);assert.equal(resolveSurvey(s,v.legs,'survey',galaxy),null);
 }
 const restored=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.ok(createBattle(restored,null,()=>.3));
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
   const u=[...b.a,...b.e];for(let i=0;i<u.length;i++)for(let j=i+1;j<u.length;j++)assert.equal(overlaps(u[i],u[j]),false);
   advanceBattle(s,b,80);
  }
  assert.equal(b.won,true);assert.equal(enemyIds.size,node.enemy.length);
  assert.equal(b.wave,Math.ceil(node.enemy.length/3));assert.ok(b.timeMs<55000);
 }
 assert.deepEqual([...totals].sort(),[1,2,3,4,5,6,7,8,9]);
});
