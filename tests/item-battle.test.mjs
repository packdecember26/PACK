import test from 'node:test';
import assert from 'node:assert/strict';
import {startSpatial,stepSpatial,faceUnits,preferredTarget,overlaps,MELEE_RANGE,CLASS_COOLDOWN_MS} from '../spatial.mjs';
import {ITEM_RULES,spendItemAction,targetable,triggerDeathItems,flowerDestination,pulseFlowers} from '../item-effects.mjs';

const unit=(id,klass,item=null,{hp=100,atk=40,heal=20,cur=hp}={})=>({
 id,name:klass,klass,item,hp,atk,heal,cur,role:['Healer','Cleric','Priestess'].includes(klass)?'Support':['Paladin','Guardian','Templar'].includes(klass)?'Tank':'Damage',r:0
});
const fight=(a,e)=>startSpatial({a,e},()=>.3);
const put=(f,x,y)=>Object.assign(f,{x,y,heading:null});
function act(b,f){
 const others=[...b.a,...b.e].filter(a=>a!==f);const old=others.map(a=>a.nextActAt);
 for(const other of others)other.nextActAt=Infinity;
 b.timeMs=Math.max(b.timeMs,f.nextActAt);
 faceUnits(b,1000);b.turn=f.side;stepSpatial(b,1);
 others.forEach((a,i)=>a.nextActAt=old[i]);
 return b.actions.find(a=>a.from===f.id&&!a.secondary);
}

test('Magic Twin Chalice creates a single battle-only copy with two half health bars',()=>{
 const b=fight([unit(3,'Guardian'),unit(4,'Warrior'),unit(6,'Healer','magic-twin-chalice')],[unit(-1,'Warrior')]);
 assert.equal(b.a.length,4);
 const a=b.a[2],t=b.a[3];assert.equal(t.twinOf,a.id);assert.notEqual(t.id,a.id);
 assert.equal(t.item,null);assert.equal(a.cur,50);assert.equal(t.cur,50);assert.equal(a.hp,100);assert.equal(t.hp,100);
 for(let i=0;i<b.a.length;i++)for(let j=i+1;j<b.a.length;j++)assert.equal(overlaps(b.a[i],b.a[j]),false);
});

test('Yellow Funeral Flowers survives waves, attracts injured allies, and heals within the area',()=>{
 const b=fight([unit(1,'Cleric','yellow-funeral-flowers'),unit(2,'Warrior')],[unit(-1,'Warrior',null,{atk:100,cur:10}),unit(-2,'Warrior')]);
 const [c,w]=b.a,[target,other]=b.e;
 put(w,50,57);put(c,72,72);put(target,50,35);put(other,84,17);
 assert.equal(act(b,w).to,target.id);
 const zone=b.zones.find(z=>z.kind==='flowers');
 assert.ok(zone);assert.equal(zone.until,Infinity);
 assert.ok(Math.hypot(zone.x-target.x,zone.y-target.y)<1);
 c.cur=30;assert.equal(flowerDestination(b,c),zone);
 put(c,zone.x+22,zone.y);pulseFlowers(b);
 assert.equal(c.cur,35);
 b.timeMs+=15000;stepSpatial(b,1);
 assert.ok(b.zones.includes(zone));
});

test('Barbed Silver Jewelry reflects half the next damaging hit and then expires',()=>{
 const b=fight([unit(1,'Priestess','barbed-silver-jewelry'),unit(2,'Warrior')],[unit(-1,'Assassin',null,{atk:30}),unit(-2,'Healer')]);
 const [p,w]=b.a,[hit,other]=b.e;
 put(p,50,78);put(w,73,63);put(hit,73,41);put(other,21,25);w.cur=40;
 act(b,p);assert.equal(w.barbs,true);assert.ok(w.cur>40);
 const before=hit.cur,blow=act(b,hit);
 assert.equal(blow.to,w.id);assert.equal(w.barbs,false);
 assert.equal(before-hit.cur,Math.floor(blow.amount/2));assert.ok(b.actions.some(a=>a.kind==='reflect'));
});

test('Kept Promise Ring adds another 100% of base stats for each fallen ally',()=>{
 const b=fight([unit(1,'Paladin','kept-promise-ring'),unit(2,'Warrior'),unit(3,'Healer')],[unit(-1,'Warrior')]);
 const [p,w,h]=b.a;w.cur=0;p.cur=50;
 triggerDeathItems(b,w,b.e[0]);
 assert.deepEqual([p.hp,p.cur,p.atk,p.heal],[200,100,80,40]);
 h.cur=0;triggerDeathItems(b,h,b.e[0]);
 assert.deepEqual([p.hp,p.cur,p.atk,p.heal],[300,150,120,60]);
});

test('Crossbow levels improve bolt travel time, shot cooldown, range and impact damage',()=>{
 const run=lv=>{
  const t=unit(1,'Templar','templar-crossbow');
  t.itemCopies=[{slug:'templar-crossbow',lv}];
  const b=fight([t],[unit(-1,'Warrior')]),[e]=b.e;
  put(t,50,75);put(e,50,35);e.nextActAt=Infinity;
  const launch=act(b,t),cooldown=t.nextActAt-launch.at;
  assert.equal(launch.kind,'crossbow-launch');
  assert.ok(launch.range>MELEE_RANGE);
  assert.equal(e.cur,100);
  stepSpatial(b,launch.projectileMs);
  const hit=b.actions.find(action=>action.kind==='crossbow');
  assert.ok(hit);assert.equal(b.zones[0].kind,'weaken');
  return {range:launch.radius,travel:launch.projectileMs,cooldown,amount:hit.amount};
 };
 const base=run(1),max=run(99);
 assert.equal(base.range,ITEM_RULES.crossbowRange);
 assert.equal(base.amount,40);assert.equal(max.amount,60);
 assert.ok(max.range>base.range&&max.travel<base.travel&&max.cooldown<base.cooldown);
});

test('Ritual Shield Scroll grants three shields per death and each incoming hit breaks just one',()=>{
 const b=fight([unit(1,'Guardian','ritual-shield-scroll'),unit(2,'Warrior')],[unit(-1,'Warrior'),unit(-2,'Warrior')]);
 const [g,w]=b.a,[e,x]=b.e;put(g,50,55);put(w,75,75);put(e,50,34);put(x,14,14);x.cur=0;
 triggerDeathItems(b,x,w);assert.equal(g.ritualShields,3);assert.equal(w.ritualShields,3);
 assert.equal(act(b,e).to,g.id);assert.equal(g.cur,100);assert.equal(g.ritualShields,2);
 w.cur=0;triggerDeathItems(b,w,e);assert.equal(g.ritualShields,5);
});

test('Banner and Mask proc on a knockout, boost speed and damage, and expire by action',()=>{
 const b=fight([unit(1,'Knight','white-war-banner'),unit(2,'Warrior','bloodied-iron-mask')],[unit(-1,'Warrior',null,{atk:100,cur:10}),unit(-2,'Warrior')]);
 const [k,w]=b.a,[e,x]=b.e;put(k,72,67);put(w,50,56);put(e,50,34);put(x,14,22);
 assert.equal(act(b,w).to,e.id);assert.equal(e.cur,0);
 assert.ok(b.zones.some(z=>z.kind==='banner'&&z.owner===k.id));assert.equal(k.bannerActs,3);
 assert.equal(w.maskActs,5);assert.equal(w.bannerActs,3);
 put(w,14,42);x.hp=x.cur=500;
 const next=act(b,w);assert.equal(next.to,x.id);
 assert.equal(w.nextActAt-next.at,Math.round(CLASS_COOLDOWN_MS.Warrior/ITEM_RULES.bannerSpeed));
 assert.equal(next.amount,Math.round(w.atk*(1+ITEM_RULES.bannerDamage)*(1+ITEM_RULES.maskDamage)));
 assert.equal(w.maskActs,4);assert.equal(w.bannerActs,2);
 for(let i=0;i<4;i++)spendItemAction(w);
 assert.equal(w.maskActs,0);assert.equal(w.bannerActs,0);
});

test('Tattered Black Cloak prevents targeting for the wearers next three actions',()=>{
 const b=fight([unit(1,'Assassin','tattered-black-cloak'),unit(2,'Warrior')],[unit(-1,'Assassin',null,{atk:15})]);
 const [a,w]=b.a,[e]=b.e;put(a,50,55);put(w,75,74);put(e,50,34);a.cur=50;
 assert.equal(act(b,e).to,a.id);
 assert.equal(a.cloakActs,3);assert.equal(targetable(a),false);
 assert.equal(preferredTarget(e,b.a,b,b.e),w);
 for(let i=2;i>=0;i--){spendItemAction(a);assert.equal(a.cloakActs,i);}
 assert.equal(targetable(a),true);
});

test('a Warrior wearing the jewelry can grant reflection with an ordinary attack',()=>{
 const b=fight([unit(1,'Warrior','barbed-silver-jewelry'),unit(2,'Guardian')],[unit(-1,'Warrior',null,{hp:400})]);
 const [w,g]=b.a,[e]=b.e;put(w,51,58);put(g,74,66);put(e,51,36);g.cur=45;
 assert.equal(act(b,w).to,e.id);
 assert.equal(g.cur,45);
 assert.equal(g.barbs,true);
 assert.ok(b.actions.some(a=>a.kind==='barbs'&&a.to===g.id));
});
test('a stale Crossbow cannot replace a Priestess ward attack',()=>{
 const b=fight([unit(1,'Priestess','templar-crossbow'),unit(2,'Warrior')],[unit(-1,'Warrior',null,{hp:400})]);
 const [p,w]=b.a,[e]=b.e;put(p,45,75);put(w,70,75);put(e,45,35);w.cur=45;
 const hit=act(b,p);assert.equal(hit.kind,'ward-launch');
 assert.ok(w.cur>45);assert.ok(w.blessing);
});
test('all sides search while opponents are invisible, without attacking or following hidden coordinates',()=>{
 for(const klass of ['Assassin','Guardian','Healer','Knight','Warrior','Priestess','Cleric','Paladin','Templar']){
  const a=unit(1,klass),e=unit(-1,'Assassin'),b=fight([a],[e]);
  a.cloakActs=e.cloakActs=3;a.nextActAt=e.nextActAt=900;
  const origins=[a,e].map(f=>[f.x,f.y]);
  stepSpatial(b,600);
  for(const [i,f] of [a,e].entries()){
   assert.ok(Math.hypot(f.x-origins[i][0],f.y-origins[i][1])>3,klass);
   assert.equal(f.attackTarget,null);assert.equal(f.lookingAt,null);
  }
  assert.equal(b.actions.length,0);assert.equal(e.cur,e.hp);assert.equal(a.cur,a.hp);
 }
 const run=x=>{
  const a=unit(1,'Warrior'),e=unit(-1,'Assassin'),b=fight([a],[e]);
  put(e,x,18);e.cloakActs=3;e.nextActAt=Infinity;a.nextActAt=Infinity;
  stepSpatial(b,800);return [a.x,a.y];
 };
 assert.deepEqual(run(12),run(88));
});
test('fighters resume attacks after invisibility ends',()=>{
 const a=unit(1,'Warrior'),e=unit(-1,'Warrior',null,{hp:300});
 const b=fight([a],[e]);put(a,50,58);put(e,50,38);e.cloakActs=1;e.nextActAt=Infinity;
 stepSpatial(b,100);assert.ok(!b.actions.some(h=>h.from===a.id));
 spendItemAction(e);assert.ok(targetable(e));
 const log=[];for(let i=0;i<10;i++){stepSpatial(b,100);log.push(...b.actions);}
 assert.ok(log.some(h=>h.from===a.id&&h.to===e.id&&h.amount>0));
});
