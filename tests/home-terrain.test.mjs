import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,claimStarter,createBattle,advanceBattle} from '../engine.mjs';
import {testCharterCrew} from './charter-fixture.mjs';
import {arenaMarkup} from '../arena.mjs';
import {expeditionWalls,wallBlocks,wallWaypoint,nearbyCover} from '../arena-terrain.mjs';
import {godPortraitChoices,displayFate,profilePreferences} from '../profile-display.mjs';
import {choicePage} from '../selection.mjs';

test('portrait choices deduplicate identities, rank strength and page nine at a time',()=>{
 const owned=Array.from({length:12},(_,id)=>({id:id+1,name:'God '+id,hp:20+id,atk:20,heal:0,r:0,lv:1}));
 owned.push({...owned[0],id:20,atk:200});
 const choices=godPortraitChoices(owned);
 assert.equal(choices.length,12);assert.equal(choices[0].id,20);
 assert.equal(displayFate(choices,'God 3').id,4);
 assert.equal(displayFate(choices,'Missing').id,20);
 assert.equal(displayFate([],null),null);
 assert.deepEqual([choicePage(choices,0).cards.length,choicePage(choices,1).cards.length],[9,3]);
 assert.deepEqual(profilePreferences({avatar:4,wallpaper:'God 3'}),{avatar:null,wallpaper:'God 3'});
});

test('layouts vary, block sight, and reveal a navigable detour around a wall',()=>{
 const w=expeditionWalls(()=>0),a={x:50,y:65},b={x:50,y:35};
 assert.notDeepEqual(w,expeditionWalls(()=>.9));
 assert.ok(wallBlocks(w,a,b));
 let p=a;
 for(let i=0;i<6&&p!==b;i++){
  const n=wallWaypoint(w,p,b,{x:30,y:60});
  assert.notDeepEqual(n,p);assert.ok(!wallBlocks(w,p,n,.7));p=n;
 }
 assert.deepEqual(p,b);
 assert.ok(nearbyCover(w,{x:38,y:56},b,{x:42,y:60}));
});
test('only expeditions draw cover and both sides can fight without crossing the walls',()=>{
 for(const roll of [.1,.5,.85]){
  const s=testCharterCrew(newSave());claimStarter(s);
  assert.equal(createBattle(s,null,()=>roll).walls,undefined);
  assert.equal(createBattle(s,'ranked',()=>roll).walls,undefined);
  const b=createBattle(s,0,()=>roll);
  assert.match(arenaMarkup(b),/class="arena-wall"/);
  let events=0;
  for(let i=0;i<600&&!b.done;i++){
   advanceBattle(s,b,100);
   for(const f of [...b.a,...b.e].filter(f=>f.cur>0))assert.equal(wallBlocks(b.walls,f,f),false);
   events+=b.actions.length;
  }
  assert.ok(events>0);
 }
});
