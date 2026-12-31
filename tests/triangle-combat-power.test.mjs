import test from 'node:test';
import assert from 'node:assert/strict';
import {triangleProfile,triangleScore,applyTriangleBonus} from '../triangle-balance.mjs';
import {catalogFates,newSave,claimStarter,team,createBattle} from '../engine.mjs';
import {startSpatial,stepSpatial,MAX_FIGHT_MS} from '../spatial.mjs';
import {createOnlineBattle,matchRng,scoreOnlineBattle,RANKED_CURRENT_VERSION} from '../online-ranked.mjs';
const catalog=catalogFates();
const party=(names,side=0)=>names.map((name,i)=>{const f=catalog.find(x=>x.name===name&&x.r===0);return {...f,id:side===0?i+1:-i-1,cur:f.hp,startSlot:[1,0,2][i],itemCopies:[]};});
const balanced=['Chapel','Greyblade','Ivory'];
test('triangle rewards real balance and power; no owned stats change, both battle sides receive identical rules',()=>{
 const a=party(balanced),b=party(['Greyblade','Greyblade','Greyblade']);
 assert.ok(triangleProfile(a).boost>2.8);assert.equal(triangleProfile(b).boost,1);
 assert.ok(triangleScore(triangleProfile(a))>triangleScore(triangleProfile(b)));
 const s=newSave();claimStarter(s);const snapshot=structuredClone(s.owned);
 const local=createBattle(s,'unranked',matchRng(12));
 assert.ok(local.triangleProfiles.allies.boost>2.8);
 assert.deepEqual(s.owned,snapshot);
 assert.equal(local.a.find(f=>f.name==='Chapel').hp,Math.round(180*local.triangleProfiles.allies.boost));
 const equipped=a.map(f=>f.name==='Ivory'?{...f,itemCopies:[{slug:'magic-twin-chalice',lv:1,r:0}]}:f);
 assert.ok(triangleProfile(equipped).raw.heal>triangleProfile(a).raw.heal);
 assert.ok(triangleScore(triangleProfile(b.map(f=>({...f,hp:f.hp*20,atk:f.atk*20}))))>triangleScore(triangleProfile(a)));
 const noBonus=structuredClone(b);applyTriangleBonus(b);assert.deepEqual(b,noBonus);
});
test('balanced starter defeats comparably strong incomplete teams in real combat simulations from both sides',()=>{
 const opponents=[['Greyblade','Greyblade','Greyblade'],['Chapel','Chapel','Chapel'],['Ivory','Ivory','Ivory'],['Chapel','Greyblade','Greyblade'],['Greyblade','Ivory','Ivory'],['Chapel','Chapel','Ivory']];
 let wins=0,total=0;
 for(const names of opponents)for(let seed=1;seed<=10;seed++){
  const side=seed%2;
  const b=startSpatial({a:party(side?names:balanced),e:party(side?balanced:names,1),stage:'unranked',galaxy:null,triangleBalance:true,done:false,highSignatures:true,classRedesign:true,basicActionKits:true,healerFollow:true},matchRng(seed));
  let result;for(let t=0;t<=MAX_FIGHT_MS+3040&&!result;t+=40)result=stepSpatial(b,40);
  if(result===(side?'loss':'win'))wins++;total++;
 }
 assert.ok(wins/total>=.9,`${wins}/${total}`);
});
test('Ranked v27 uses same triangle as local simulation, v26 stays deterministic and unchanged',()=>{
 const lineup=party(balanced).map((f,i)=>({id:f.id,name:f.name,r:0,lv:1,slot:i,ascended:false})),gear=[[],[],[]],seed=12,elo=1300;
 const current=createOnlineBattle(elo,balanced,seed,gear,27,lineup),legacy=createOnlineBattle(elo,balanced,seed,gear,26,lineup);
 assert.equal(RANKED_CURRENT_VERSION,27);assert.equal(legacy.triangleProfiles,undefined);
 assert.equal(current.triangleProfiles.allies.boost,triangleProfile(party(balanced)).boost);
 for(const f of current.a)assert.equal(f.hp,Math.round(legacy.a.find(x=>x.id===f.id).hp*current.triangleProfiles.allies.boost));
 for(const version of [26,27]){const job={elo,gods:balanced,seed,gear,lineup,loadoutVersion:version};assert.deepEqual(scoreOnlineBattle(job),scoreOnlineBattle(job));}
});
