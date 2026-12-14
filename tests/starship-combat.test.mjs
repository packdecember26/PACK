import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,createBattle,advanceBattle} from '../engine.mjs';
import {fleetItem} from '../fleet.mjs';
import {arenaMarkup} from '../arena.mjs';
import {testCharterCrew} from './charter-fixture.mjs';
import {startSpatial,stepSpatial} from '../spatial.mjs';
import {rollsShipDuel,shipFlightStats} from '../starship-combat.mjs';
import {moveProjectiles,projectileContact,shotPath} from '../projectiles.mjs';

test('half of Charter combat rolls are one-on-one ship duels, never Silver God fights',()=>{
 assert.equal(Array.from({length:100},(_,i)=>(i+.5)/100).filter(r=>rollsShipDuel(r)).length,50);
 assert.ok(!rollsShipDuel(.99,true));
 const s=testCharterCrew(newSave());
 assert.ok(!createBattle(s,0,()=>.2).shipDuel);
 const duel=createBattle(s,0,()=>.8);
 assert.equal(duel.shipDuel,true);
 assert.deepEqual([duel.a.length,duel.e.length],[1,1]);
 assert.equal(duel.a[0].name,'C01');assert.equal(duel.a[0].hp,100);assert.equal(duel.a[0].atk,16);
 const arena=arenaMarkup(duel);assert.match(arena,/starship-arena/);assert.match(arena,/relic-starship.webp/);
 assert.equal((arena.match(/class="arena-ship-sprite"/g)||[]).length,2);
 assert.ok(!arena.includes('Shipserpent'));
});

test('ship Damage, travel and Handling scale and Handling dominates evasion',()=>{
 const low=fleetItem('relic-starship',1,1).base,high=fleetItem('relic-starship',1,99).base;
 for(const key of ['damage','handling','travel','cargo'])assert.ok(high[key]>low[key],key);
 const base=shipFlightStats(low.handling,low.travel),faster=shipFlightStats(low.handling,low.travel+30),tighter=shipFlightStats(low.handling+30,low.travel);
 for(const key of ['accel','turn','top'])assert.ok(tighter[key]>faster[key]&&faster[key]>base[key],key);
});
test('ship duels bank normal victory loot; defeat does not forge crew casualties',()=>{
 for(const win of [true,false]){
  const s=testCharterCrew(newSave()),b=createBattle(s,0,()=>.8);const crew=s.fleet.items.slice(1).map(c=>c.condition);
  (win?b.e:b.a)[0].cur=0;
  assert.ok(advanceBattle(s,b,40,()=>.99));
  assert.equal(b.won,win);assert.equal(s.cleared,win?1:0);assert.ok(!b.banditEncounter&&!b.casualties);
  assert.deepEqual(s.fleet.items.slice(1).map(c=>c.condition),crew);
  assert.equal(s.fleet.ships.length,1);
 }
});
test('live starship fights bank, launch, evade and eventually land damaging shots',()=>{
 const s=testCharterCrew(newSave()),b=createBattle(s,0,()=>.8);
 const events=[];
 for(let i=0;i<240&&!b.done;i++){advanceBattle(s,b,100,()=>.99);events.push(...b.actions);}
 assert.ok(b.done&&b.won);
 assert.ok(events.some(a=>a.kind==='ship-shot-launch'));
 assert.ok(events.some(a=>a.kind==='projectile-miss'));
 assert.ok(events.some(a=>a.kind==='ship-shot'&&a.amount>0));
 assert.notEqual(b.a[0].x,50);
});
test('projectiles check a swept path instead of dealing guaranteed damage',()=>{
 const from={x:10,y:30},to={x:55,y:30,id:-1,cur:60,side:1};
 const path=shotPath(from,to,100);
 let hit=0,miss=0;
 const b={projectiles:[{...path,action:{from,to},raw:15}],e:[to]};
 to.y=42;
 moveProjectiles(b,700,new Map([[to.id,{x:55,y:30}]]),()=>hit++,()=>miss++);
 assert.equal(hit,0);assert.equal(miss,1);
 assert.ok(projectileContact({x:10,y:30},{x:65,y:30},{x:55,y:30},{x:55,y:30},4));
});
test('God ranged magic launches a shot; melee uses contact and never spawns a shot',()=>{
 const unit=(id,klass)=>({name:klass,id,klass,role:'Damage',hp:100,cur:100,atk:20});
 for(const klass of ['Warrior','Priestess']){
  const a=unit(1,klass),e=unit(-1,'Warrior'),b=startSpatial({a:[a],e:[e]},()=>.5);
  Object.assign(a,{x:50,y:58,facing:-Math.PI/2});Object.assign(e,{x:50,y:37,nextActAt:Infinity});
  stepSpatial(b,1);
  assert.equal(b.projectiles.length,klass==='Warrior'?0:1);
  assert.equal(e.cur,klass==='Warrior'?80:100);
  if(klass==='Priestess'){stepSpatial(b,400);assert.ok(e.cur<100);}
 }
});
