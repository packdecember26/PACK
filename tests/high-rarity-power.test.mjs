import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogFates,normalizeSave,newSave,createBattle} from '../engine.mjs';
import {compactPackSave} from '../cloud-state.mjs';
import {createOnlineBattle,scoreOnlineBattle,RANKED_CURRENT_VERSION} from '../online-ranked.mjs';
test('every Mythic, Celestial, Eternal and Infinite Fate gets exactly 10× HP/attack/healing; lower tiers unchanged',()=>{
 const catalog=catalogFates();
 for(const lv of [1,30,99]){
  const owned=catalog.map((f,i)=>({name:f.name,id:i+1,r:f.r,lv,ascended:false}));
  const a=normalizeSave({...newSave(),owned}),b=normalizeSave({...newSave(),owned},{highRarityPower:false});
  assert.equal(a.owned.length,catalog.length);assert.equal(b.owned.length,catalog.length);
  for(let i=0;i<a.owned.length;i++){
   const f=a.owned[i],old=b.owned[i],factor=f.r>=5?10:1;
   for(const stat of ['hp','atk','heal'])assert.equal(f[stat],old[stat]*factor,`${f.name} ${stat} Lv${lv}`);
   assert.equal(f.lv,lv);assert.equal(f.r,old.r);
  }
  assert.deepEqual(normalizeSave(compactPackSave(a)).owned,a.owned);
 }
});
test('normal and Ranked v26 use the new stats, v25 uses historical stats, including opposing high-rarity Gods',()=>{
 const lineup=[{id:1,name:'Whisper',r:5,lv:40,slot:0,ascended:false},{id:2,name:'Moonlife',r:6,lv:60,slot:1,ascended:false},{id:3,name:'Ambition',r:7,lv:99,slot:2,ascended:false}];
 const names=lineup.map(f=>f.name),gear=[[],[],[]],seed=11,elo=4000;
 const legacy=createOnlineBattle(elo,names,seed,gear,25,lineup),current=createOnlineBattle(elo,names,seed,gear,26,lineup);
 assert.ok(RANKED_CURRENT_VERSION>=26);
 const s=normalizeSave({...newSave(),owned:lineup,team:[1,2,3]});
 const local=createBattle(s,null,()=>.4,undefined,{triangleBalance:false});
 for(const f of current.a){
  const old=legacy.a.find(x=>x.id===f.id),base=local.a.find(x=>x.id===f.id);
  for(const stat of ['hp','atk','heal'])assert.ok(Math.abs(f[stat]-old[stat]*10)<1e-6);
  assert.equal(f.hp,base.hp);assert.equal(f.atk,base.atk);
 }
 for(const f of current.e){
  const old=legacy.e.find(x=>x.id===f.id);assert.equal(f.name,old.name);
  assert.ok(Math.abs(f.hp-old.hp*(f.r>=5?10:1))<=6);
 }
 const job={elo,gods:names,gear,lineup,seed,loadoutVersion:26};
 assert.deepEqual(scoreOnlineBattle(job),scoreOnlineBattle(job));
});
