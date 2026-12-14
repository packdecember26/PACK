import test from 'node:test';
import assert from 'node:assert/strict';
import {startSpatial,stepSpatial,faceUnits} from '../spatial.mjs';
import {captureItemUses} from '../battle-item-feed.mjs';
import {arenaMarkup} from '../arena.mjs';
import {triggerDeathItems} from '../item-effects.mjs';

const make=(id,klass,name,items=[])=>({id,klass,name,items,role:klass==='Healer'?'Support':'Damage',hp:100,cur:100,atk:22,heal:15,r:0});
test('the Chalice and Backpack are announced as soon as the battle starts',()=>{
 const healer=make(1,'Healer','Ivory',['magic-twin-chalice']);
 const crew={...make(2,'Warrior','Shipserpent'),crewRole:'Warfighter',crewGear:'supply-backpack'};
 const b=startSpatial({a:[healer,crew],e:[make(-1,'Warrior','Greyblade')]},()=>.3);
 assert.deepEqual(new Set(b.itemNotices.map(n=>n.title)),new Set(['Magic Twin Chalice','Supply Backpack']));
 const html=arenaMarkup(b);
 assert.match(html,/Item activations/);assert.match(html,/Ivory · Created a twin/);assert.match(html,/assets\/charter-fates\/supply-backpack.webp/);
});
test('a real crossbow attack emits an item notice with wearer and artwork',()=>{
 const t=make(1,'Templar','Rosary',['templar-crossbow']),e=make(-1,'Warrior','Greyblade');
 const b=startSpatial({a:[t],e:[e]},()=>.3);
 Object.assign(t,{x:50,y:75});Object.assign(e,{x:50,y:35,nextActAt:Infinity});
 faceUnits(b,1000);stepSpatial(b,20);
 assert.equal(b.itemNotices?.[0]?.title,'Templar Crossbow');
 assert.equal(b.itemNotices[0].actor,1);
 assert.equal(b.itemNotices[0].art,'items/templar-crossbow.webp');
});
test('one scroll notice names its wearer, and normal hits do not create a notice',()=>{
 const holder=make(1,'Warrior','Greyblade',['ritual-shield-scroll']),friend=make(2,'Templar','Rosary');
 const e=make(-1,'Warrior','Enemy'),b=startSpatial({a:[holder,friend],e:[e]},()=>.3);
 e.cur=0;triggerDeathItems(b,e,holder);
 captureItemUses(b,[...b.actions,{from:2,kind:'hit',at:0}]);
 assert.equal(b.itemNotices.length,1);
 assert.equal(b.itemNotices[0].actor,holder.id);
 assert.equal(b.itemNotices[0].title,'Ritual Shield Scroll');
});
