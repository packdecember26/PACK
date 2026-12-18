import {PLANET_STRUCTURES,planetCardKey} from '../colonies.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,claimStarter,createBattle,voyageReward} from '../engine.mjs';
import {CHARTER_COMMON_KEYS,fleetItem,openCharterPack,setCarrierStructure,commissionShip,equipStarship,fitShipCard,charterJumpStatus,recordCharterArrival,recordCharterVictory} from '../fleet.mjs';
import {overlaps,stepSpatial, startSpatial} from '../spatial.mjs';
const keys=['relic-starship','pilotlight','healthneedle','wrenchhand','shipserpent','starship-dock','refinery','observatory','phase-drive','survey-drones','cargo-deck','shield-spike','signal-journal','medkit','relic-handgun','supply-backpack'];
const make=()=>{
 const s=newSave();claimStarter(s);s.fleet.items=keys.map((key,i)=>({id:i+1,key}));s.fleet.seq=keys.length;
 assert.ok(setCarrierStructure(s.fleet,5,6));assert.ok(commissionShip(s.fleet,1,[2,3,4,5]));assert.ok(equipStarship(s.fleet,1));
 return s;
};
test('all 16 Commons still resolve, but packs exclude crew items; legacy cards still resolve',()=>{
 assert.deepEqual(CHARTER_COMMON_KEYS,keys);
 for(const k of keys){const c=fleetItem(k,1);assert.equal(c.rarity,'Common');assert.equal(c.art,k+'.webp');}
 assert.equal(fleetItem('vesper',1).name,'Vesper Skiff');
 const s=newSave();
 assert.deepEqual(openCharterPack(s).map(c=>c.key),keys.slice(0,2));
 let seed=7349;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
 const seen=new Set();
 for(let i=0;i<1800;i++){s.units=2400;for(const c of openCharterPack(s,rng))seen.add(c.key);}
 for(const key of [...keys.slice(0,11),'hack','smuggler','bracer','haptic','danger','monkey','rat','omen','colonizer',...PLANET_STRUCTURES.filter(c=>c.rarity==='Common').map(c=>planetCardKey(c.key))])assert.ok(seen.has(key),key);
 assert.ok(!keys.slice(11).some(k=>seen.has(k)),'crew gear stays out of packs');
});
test('dock adds a berth, structure bonuses and cargo bonus stay scoped, repair and journal persist',()=>{
 const s=make(),f=s.fleet;
 assert.equal(f.items.some(c=>c.id===6),false);
 assert.ok(setCarrierStructure(f,1,7));assert.ok(setCarrierStructure(f,2,8));
 assert.ok(fitShipCard(f,1,null,11));
 assert.deepEqual(voyageReward(s,{units:100,xp:100}),{units:110,xp:110});
 assert.deepEqual(voyageReward(s,{units:100,xp:100},undefined,true),{units:150,xp:110});
 f.items.find(c=>c.id===1).lv=50;
 assert.ok(fitShipCard(f,1,null,9,1));const nav=charterJumpStatus(f,100).navigation;assert.ok(nav>=20);
 recordCharterArrival(f);assert.equal(charterJumpStatus(f,200).navigation,nav);
 assert.equal(charterJumpStatus(f,5100).navigation,nav);
 assert.ok(fitShipCard(f,1,null,10,2));assert.ok(fitShipCard(f,1,2,13));recordCharterVictory(f);
 assert.equal(charterJumpStatus(f,5100).sideChance,20);
 const r=normalizeSave(JSON.parse(JSON.stringify(s)));
 recordCharterArrival(r.fleet,0,5200);assert.equal(charterJumpStatus(r.fleet,5200).journal,1);
 recordCharterArrival(r.fleet,0,5300);assert.equal(charterJumpStatus(r.fleet,5300).sideChance,10);
});
test('Charter crews spawn as allies, not in Quick or Ranked, and backpacks supply real bonus health',()=>{
 const s=make();assert.ok(fitShipCard(s.fleet,1,5,16));
 const b=createBattle(s,0,()=>.3),w=b.a.find(f=>f.name==='Shipserpent');
 assert.equal(b.a.length,4);assert.equal(w.bonusHp,24);assert.equal(b.burnImmune,true);
 assert.ok(b.a.filter(x=>x!==w).every(x=>x.bonusHp===Math.round(x.hp*.1)));
 for(let i=0;i<b.a.length;i++)for(let j=i+1;j<b.a.length;j++)assert.equal(overlaps(b.a[i],b.a[j]),false,[b.a[i].name,b.a[j].name]);
 for(const stage of [null,'ranked'])assert.ok(createBattle(s,stage,()=>.3).a.every(f=>!f.crewRole));
 const events=[];
 for(let i=0;i<150;i++){const done=stepSpatial(b,250);events.push(...b.actions);if(done)break;}
 assert.ok(events.some(x=>x.from===w.id&&x.kind==='crew-shot'&&x.amount>0));
});
const bot=(id,props)=>({id,name:'Unit '+id,klass:'Warrior',role:'Damage',hp:80,cur:80,atk:12,...props});
const set=(f,x,y,facing)=>Object.assign(f,{x,y,facing,staggerUntil:1e6});
test('Shield Spike blocks damage and expires at ten seconds; Healthneedle saves an ally once',()=>{
 const e=bot(-1,{atk:100,kindles:true}),patient=bot(1,{}),medic=bot(-102,{crewRole:'Medic',crewKey:'healthneedle',crewGear:'shield-spike'});
 const b=startSpatial({a:[patient,medic],e:[e],galaxy:'origin'},()=>0);
 set(patient,51,58,-Math.PI/2);set(medic,32,58,-Math.PI/2);set(e,51,37,Math.PI/2);e.staggerUntil=0;
 stepSpatial(b,80);assert.ok(medic.spikeUsed);assert.equal(patient.cur,80);
 const protection=b.zones.find(z=>z.kind==='shield-spike');assert.ok(protection);assert.ok(protection.until>=10000);
 b.timeMs=protection.until+1;e.nextActAt=0;set(e,51,37,Math.PI/2);e.staggerUntil=0;
 stepSpatial(b,40);assert.equal(patient.cur,80);assert.ok(medic.savedFatal);
 e.nextActAt=b.timeMs;e.streak=0;
 stepSpatial(b,40);assert.equal(patient.cur,0);
});
test('Medkit pulses at ten and twenty seconds; heals each living ally with a larger wearer heal',()=>{
 const wearer=bot(10,{crewRole:'Engineer',crewGear:'medkit',hp:100}),ally=bot(11,{hp:150}),
  fallen=bot(12,{}),almost=bot(13,{hp:110}),enemy=bot(-1,{});
 const b=startSpatial({a:[wearer,ally,fallen,almost],e:[enemy],galaxy:'origin'},()=>0);
 for(const f of [...b.a,...b.e])f.staggerUntil=1e6;
 wearer.cur=20;ally.cur=40;fallen.cur=0;almost.cur=109;enemy.cur=20;
 for(let i=0;i<9;i++)stepSpatial(b,1000);
 stepSpatial(b,999);assert.deepEqual([wearer.cur,ally.cur,fallen.cur,almost.cur,enemy.cur],[20,40,0,109,20]);
 stepSpatial(b,1);assert.deepEqual([wearer.cur,ally.cur,fallen.cur,almost.cur,enemy.cur],[40,55,0,110,20]);
 assert.deepEqual(b.actions.filter(a=>a.kind==='medkit-heal').map(a=>[a.from,a.to,a.amount]),[[10,10,20],[10,11,15],[10,13,1]]);
 assert.equal(b.itemNotices.filter(n=>n.title==='Medkit').length,1);
 for(let i=0;i<10;i++)stepSpatial(b,1000);
 assert.deepEqual([wearer.cur,ally.cur],[60,70]);
 wearer.cur=0;
 for(let i=0;i<10;i++)stepSpatial(b,1000);
 assert.equal(ally.cur,70);
});
test('fire enemies burn unless Pilotlight is assigned; handgun fires separately from action cooldown',()=>{
 for(const immune of [false,true]){
  const ally=bot(10,{crewRole:'Pilot',crewGear:'relic-handgun',crewKey:immune?'pilotlight':'vela'}),enemy=bot(-1,{kindles:true});
  const b=startSpatial({a:[ally],e:[enemy],galaxy:'origin'},()=>0);
  set(ally,51,58,-Math.PI/2);set(enemy,51,37,Math.PI/2);enemy.staggerUntil=0;
  stepSpatial(b,40);assert.ok(b.actions.some(a=>a.kind==='handgun-launch'));assert.equal(Boolean(ally.burnNext),!immune);
 }
});
