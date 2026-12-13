import test from "node:test";
import assert from "node:assert/strict";
import {FATES,RARITIES,GUEST_KEY,LEGACY_KEY,newSave,normalizeSave,migrateLegacy,openPacks,teamMove,upgrade,stats,simulate,reward,STAGES} from "../game.mjs";
const sequence=(...nums)=>()=>nums.shift()??0;
test("every tier uses the visible probabilities including fractional thresholds",()=>{
 const thresholds=[0,.65,.88,.97,.995];
 assert.equal(RARITIES.reduce((s,x)=>s+x.odds,0),100);
 assert.deepEqual(thresholds.map(t=>openPacks(newSave(),1,sequence(0,t))[0].r),[0,1,2,3,4]);
});
test("paid-in-Units pulls, deduplicated grades, free fusion, and formation",()=>{
 const s=newSave();
 const p=openPacks(s,3,sequence(0,.2,0,.3,0,.89));
 assert.equal(p[0].r,2);
 assert.equal(s.opened,3);
 assert.equal(s.units,900);
 assert.equal(s.owned.length,2);
 assert.equal(s.owned[0].copies,1);
 assert.equal(s.team.length,2);
 const id=s.team[0],original=stats(s.owned[0]);
 assert.equal(upgrade(s,id,"copy"),true);
 assert.equal(upgrade(s,id,"copy"),false);
 assert.equal(s.units,900);
 assert(stats(s.owned[0]).hp>original.hp);
 assert(teamMove(s,s.team[1],-1));
 assert.equal(s.team[1],id);
 s.units=199;
 assert.equal(openPacks(s,1),null);
 assert.equal(s.opened,3);
});
test("first clear, replays, defeat rewards and arena lock",()=>{
 const s=newSave();
 assert.equal(simulate(s,0),null);
 openPacks(s,3,sequence(0,0,.36,0,.2,0));
 assert.equal(simulate(s,1),null);
 const win=simulate(s,0);
 assert(win.won);assert(win.history.length>0);
 assert.deepEqual(reward(s,0,true),{first:true,xp:40,units:150});
 assert.deepEqual(reward(s,0,true),{first:false,xp:20,units:64});
 assert.equal(s.cleared.length,1);
 assert(simulate(s,1));
 assert.deepEqual(reward(s,1,false),{first:false,xp:5,units:40});
 assert.equal(s.cleared.length,1);
 assert.equal(s.wins,2);
 assert.equal(s.losses,1);
});
test("all-common squad with upgrades can clear every arena",()=>{
 const s=newSave();
 openPacks(s,3,sequence(.37,0,.01,0,.24,0));
 s.units=100000;
 for(const id of s.team)for(let n=0;n<17;n++)assert(upgrade(s,id,"units"));
 for(let i=0;i<STAGES.length;i++){assert(simulate(s,i).won,STAGES[i].name);reward(s,i,true);}
});
test("legacy import is read-only and preserves balance, grades, highest rank and formation",()=>{
 const legacy={units:6233,xp:37,level:12,opened:25,wins:12,losses:3,owned:[
  {id:1,name:"Sister",r:3,lv:3},{id:2,name:"Sister",r:3,lv:2},{id:3,name:"Faith",r:0,lv:1},
 ],team:[2,1,3]};
 const prior=JSON.stringify(legacy),r=migrateLegacy(legacy);
 assert.notEqual(GUEST_KEY,LEGACY_KEY);
 assert.equal(JSON.stringify(legacy),prior);
 assert.equal(r.units,6233);assert.equal(r.level,12);assert.equal(r.xp,37);
 assert.equal(r.owned[0].lv,3);assert.equal(r.owned[0].copies,2);
 assert.deepEqual(r.team,["sister-3","faith-0"]);
 assert.deepEqual(normalizeSave(r),r);
 assert.equal(normalizeSave({...r,units:-1}),null);
 assert.equal(normalizeSave({...r,team:["other-0"]}),null);
});
test("all nine named Fates are represented",()=>assert.equal(FATES.length,9));
