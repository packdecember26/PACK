import test from 'node:test';
import assert from 'node:assert/strict';
import {steerZones} from '../dist/zone-steering.mjs';

const actor={id:1,side:0,x:50,y:50,lastContribution:1000};
const circle=(kind,side,x=45,y=50,radius=12)=>({kind,side,x,y,radius,until:5000,owner:9});
const decide=(f,desired,zones,options={})=>steerZones(f,desired,1,{
 zones,timeMs:1100,inside:p=>p,blocked:()=>false,...options
});

test('both sides individually move out of opposing debuff and damage fields',()=>{
 for(const side of [0,1]){
  const f={...actor,side};
  for(const kind of ['weaken','damage']){
   const p=decide(f,{x:49,y:50},[circle(kind,1-side)]);
   assert.ok(p.x>f.x,kind);
  }
  assert.deepEqual(decide(f,{x:49,y:50},[circle('weaken',side)]),{x:49,y:50});
 }
});

test('safe protection pulls both sides in without losing a valid action',()=>{
 for(const side of [0,1]){
  const f={...actor,side};
  for(const kind of ['shield-spike','cover']){
   const z=circle(kind,side,50,66,13);
   const p=decide(f,{x:51,y:50},[z],{objective:{target:{x:60,y:50},range:25}});
   assert.ok(p.y>50,kind);
   const q=decide(f,{x:50,y:49},[z],{objective:{target:{x:50,y:27},range:23}});
   assert.ok(q.y<=50,kind+' keeps target in range');
  }
 }
});

test('expired areas, enemy benefits and nonspatial banner effects do not change movement',()=>{
 const p={x:51,y:50};
 assert.deepEqual(decide(actor,p,[
  {...circle('weaken',1),until:1100},circle('cover',1),circle('banner',0),
  {...circle('cover',0),owner:actor.id},circle('flowers',0),
 ]),p);
});

test('safe flowers can attract a wounded fighter but danger takes priority',()=>{
 const p={x:51,y:50},flowers=circle('flowers',0,50,66,13);
 assert.ok(decide(actor,p,[flowers],{seekFlowers:true}).y>50);
 assert.ok(decide(actor,{x:50,y:51},[flowers,circle('weaken',1,50,58,18)],{seekFlowers:true}).y<50);
});

test('protection does not trap a combatant outside attack reach',()=>{
 const p={x:50,y:49};
 assert.deepEqual(decide(actor,p,[circle('cover',0,50,56,20)],{
  timeMs:4000,objective:{target:{x:50,y:15},range:23}
 }),p);
});

test('the battle tick steers a fighter away from a live enemy Templar field',async()=>{
 const {startSpatial,stepSpatial}=await import('../dist/spatial.mjs');
 for(const side of [0,1]){
  const make=(id,name)=>({id,name,role:'Damage',slot:0,hp:100,cur:100,atk:1,heal:0});
  const b=startSpatial({a:[make(1,'Greyblade')],e:[make(2,'Rosary')]},()=>.5);
  const f=(side===0?b.a:b.e)[0],foe=(side===0?b.e:b.a)[0];
  Object.assign(f,{x:50,y:50,nextActAt:Infinity});
  Object.assign(foe,{x:26,y:50,nextActAt:Infinity});
  b.zones=[{...circle('weaken',1-side,43,50,20),owner:foe.id}];
  stepSpatial(b,800);
  assert.ok(Math.hypot(f.x-43,f.y-50)>11,'Fate moves away from the field center');
 }
});
