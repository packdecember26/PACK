import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,claimStarter,createBattle} from '../engine.mjs';
import {testCharterCrew} from './charter-fixture.mjs';
import {arenaMarkup} from '../arena.mjs';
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

test('voyage battles have no obstacles',()=>{
 const s=testCharterCrew(newSave());claimStarter(s);
 const b=createBattle(s,0,()=>.5);
 assert.equal(b.walls,undefined);
 assert.doesNotMatch(arenaMarkup(b),/arena-wall|Walls block/);
});
