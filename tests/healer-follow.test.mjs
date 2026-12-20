import test from 'node:test';
import assert from 'node:assert/strict';
import {startSpatial,stepSpatial,MEND_RANGE} from '../spatial.mjs';
import {createOnlineBattle,scoreOnlineBattle,RANKED_CURRENT_VERSION} from '../online-ranked.mjs';

const unit=(id,klass,hp=100)=>({id,klass,name:id===1?'Silk':klass,hp,cur:hp,atk:10,heal:20,symbol:'',r:0,role:'Damage'});
function fixture(enabled,side=0){
 const healer=unit(1,'Healer'), ally=unit(2,'Warrior',1000),enemy=unit(-1,'Warrior');
 const b=startSpatial({a:side?[enemy]:[healer,ally],e:side?[healer,ally]:[enemy],stage:'unranked',basicActionKits:true,healerFollow:enabled},()=>.51);
 const group=side?b.e:b.a,[silk,patient]=group,[foe]=side?b.a:b.e;
 const y=n=>side?100-n:n;
 Object.assign(silk,{x:24,y:y(80),homeX:24,homeY:y(80),cur:75,nextActAt:0});
 Object.assign(patient,{x:84,y:y(17),cur:100,rootUntil:99999,nextActAt:99999});
 Object.assign(foe,{x:87,y:y(52),rootUntil:99999,nextActAt:99999});
 return {b,silk,patient,foe,group};
}
function simulate(b,ms=6500){
 const all=[];
 for(let i=0;i<ms/40;i++){stepSpatial(b,40);all.push(...b.actions);}
 return all;
}
for(const side of [0,1])test('healer on side '+side+' follows an injured ally out of her lane and lands Twin Heal',()=>{
 const {b,silk,patient}=fixture(true,side);
 assert.ok(Math.hypot(silk.x-patient.x,silk.y-patient.y)>MEND_RANGE);
 const heals=simulate(b).filter(a=>a.from===silk.id&&a.basicAction==='Twin Heal'&&a.to===patient.id);
 assert.ok(heals.length>0);
 assert.ok(heals.every(a=>a.range<=MEND_RANGE));
 assert.ok(patient.cur>100);
 const old=fixture(false,side);simulate(old.b);
 assert.equal(old.patient.cur,100);
});
test('healer prioritizes an injured teammate over herself or a less healthy Chalice clone',()=>{
 const {b,silk,patient,group}=fixture(true);
 Object.assign(silk,{x:20,y:50,facing:0,rootUntil:99999,cur:20});
 Object.assign(patient,{x:58,y:50,cur:800});
 group.push({...patient,id:3,x:62,y:59,cur:50,tempKind:'clone'});
 const heals=simulate(b,40).filter(a=>a.from===silk.id&&a.basicAction==='Twin Heal');
 assert.equal(heals[0]?.to,patient.id);
});
test('Ranked v25 uses formation-aware healing and keeps v24 on the old rules',()=>{
 const lineup=[{id:1,name:'Silk',slot:0,r:4,lv:99,ascended:false}];
 const args=[1800,['Silk'],11,[[]]];
 assert.equal(RANKED_CURRENT_VERSION,25);
 assert.equal(createOnlineBattle(...args,24,lineup).healerFollow,false);
 assert.equal(createOnlineBattle(...args,25,lineup).healerFollow,true);
 const job={elo:1800,gods:['Silk'],lineup,seed:11,gear:[[]],loadoutVersion:25};
 assert.deepEqual(scoreOnlineBattle(job),scoreOnlineBattle(job));
});
