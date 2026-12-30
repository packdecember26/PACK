import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newSave,normalizeSave,createBattle,advanceBattle,resolveSurvey,voyageReward} from '../engine.mjs';
import {galaxyId,galaxyMeta,galaxyUnlocked,unlockedGalaxyIds,galaxyDifficulty,galaxyRewardMultiplier,selectGalaxy,markArrival,systemWaypoint,voyageOf,GOD_POINT} from '../charter.mjs';
import {testCharterCrew} from './charter-fixture.mjs';
import {PLANET_STRUCTURES} from '../colonies.mjs';
import {arenaMarkup} from '../arena.mjs';
import {detectDetour,surveyDetour,visitDetour} from '../route-detours.mjs';
const load=s=>normalizeSave(JSON.parse(JSON.stringify(s)));
test('seven named galaxies unlock in order, at 100 clears without closing the previous galaxy',()=>{
 let s=testCharterCrew(newSave());s.cleared=4;s.voyage.legs=95;
 assert.equal(galaxyUnlocked(s,'veil'),false);
 s.voyage.legs++;assert.equal(galaxyUnlocked(s,'veil'),true);
 assert.equal(galaxyUnlocked(s,galaxyId(2)),false);
 const names=['Open','Crimson','Silver','Dark','Outlaw','Hollow','Ashen'];
 for(let i=0;i<7;i++){
  const id=galaxyId(i);
  assert.equal(galaxyMeta(id).name,names[i]+' Galaxy');
  assert.equal(galaxyRewardMultiplier(id),i===2?2000:2**i);
  assert.equal(galaxyUnlocked(s,id),true);
  if(i){
   const route=voyageOf(s,id);route.legs=99;
   assert.equal(galaxyUnlocked(s,galaxyId(i+1)),false);
   route.legs++;
   assert.ok(markArrival(s,100,id));
  }
 }
 s=load(s);
 assert.deepEqual(unlockedGalaxyIds(s),names.map((_,i)=>galaxyId(i)));
 assert.equal(selectGalaxy(s,'origin'),true);assert.equal(markArrival(s,96,'origin'),true);
});
test('a real 100th survey unlocks the next galaxy and side work alone does not raise difficulty',()=>{
 const s=newSave();s.cleared=4;s.voyage.legs=95;
 let seed=1;while(systemWaypoint({...s.voyage,seed}).kind==='hostile')seed++;
 s.voyage.seed=seed;
 const before=galaxyDifficulty(s,'origin');
 s.detours.origin={leg:99,stage:'fork',nodes:[{id:0,kind:'survey',lane:-1,parent:null}],visited:[],completed:[],at:null,history:[]};
 assert.ok(visitDetour(s,'origin',99,0));assert.ok(surveyDetour(s,'origin'));
 assert.equal(galaxyDifficulty(s,'origin'),before);assert.equal(galaxyUnlocked(s,'veil'),false);
 assert.ok(markArrival(s,95,'origin'));
 const survey=resolveSurvey(s,95,systemWaypoint(s.voyage).kind,'origin',()=>.99);
 assert.equal(survey.newGalaxy,'veil');
 assert.ok(Math.abs(galaxyDifficulty(s,'origin')-before-.0001)<1e-12);
 s.veilVoyage.legs=99;
 seed=1;while(systemWaypoint({...s.veilVoyage,seed}).kind==='hostile')seed++;
 s.veilVoyage.seed=seed;assert.ok(markArrival(s,99,'veil'));
 const end=resolveSurvey(s,99,systemWaypoint(s.veilVoyage).kind,'veil',()=>.99);
 assert.equal(end.newGalaxy,'galaxy-2');
 assert.equal(Object.hasOwn(end,'completedGalaxy'),false);
 assert.ok(markArrival(s,100,'veil'));
 const atHundred=galaxyDifficulty(s,'veil');
 const path=systemWaypoint(s.veilVoyage);
 if(path.kind==='hostile'){const battle=createBattle(testCharterCrew(s),'frontier',()=>.5,'veil');battle.e.forEach(e=>e.cur=0);battle.reinforcements=[];advanceBattle(s,battle,1,()=>.99);}
 else assert.ok(resolveSurvey(s,100,path.kind,'veil',()=>.99));
 assert.equal(s.veilVoyage.legs,101);
 assert.ok(galaxyDifficulty(s,'veil')>atHundred);
});
test('Silver fields real Gods at 1m normal points per God Point and one-tenth Charter display',()=>{
 const s=testCharterCrew(newSave());s.cleared=4;s.voyage.legs=96;s.veilVoyage.legs=100;
 const id='galaxy-2',v=voyageOf(s,id);
 assert.equal(v.legs,0);assert.equal(systemWaypoint(v,0,id).kind,'hostile');
 assert.equal(detectDetour(s,id),false);
 assert.ok(markArrival(s,0,id));
 const b=createBattle(s,'frontier',()=>.5,id);
 assert.equal(b.godEncounter,true);assert.equal(b.enemyTotal,1);assert.equal(b.e[0].name,'Rosary');assert.equal(b.e[0].r,0);assert.ok(b.e.every(x=>x.godFate&&x.hp>=100*GOD_POINT&&x.atk>=20*GOD_POINT));
 assert.ok(b.a.every(x=>!x.godFate&&x.hp<GOD_POINT));
 assert.match(arenaMarkup(b),/arena-scale-gods/);
 assert.equal(voyageReward(s,{units:10,xp:5},{salvage:0,survey:0},false,id).units,20000);
 const style=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(style,/arena-scale-gods[^\n]*scale:\.1/);
 b.a.forEach(x=>x.cur=0);advanceBattle(s,b,1);assert.equal(v.blocked,true);
});
test('all planetary structure blueprints have a unique WebP image',()=>{
 const sizes=PLANET_STRUCTURES.map(card=>{
  const data=readFileSync(new URL('../assets/colony/'+card.key+'.webp',import.meta.url));
  assert.equal(data.toString('ascii',8,12),'WEBP');return data.length;
 });
 assert.equal(new Set(sizes).size,PLANET_STRUCTURES.length);
});
