import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyPulls,milestoneCopy} from '../reveal-milestones.mjs';
import {openingSteps} from '../opening.mjs';
const f=(id,name,r)=>Object.freeze({id,name,r});
test('rarity breakthroughs and copies are evaluated in actual reveal order',()=>{
 const old=Object.freeze([f(1,'Sister',0),f(2,'Prayer',1),f(3,'Prayer',1),f(4,'Mercenary',0)]);
 const batch=Object.freeze([f(5,'Song',2),f(6,'Song',2),f(7,'Dagger',2),f(8,'Sister',4)]);
 const marks=classifyPulls(old,batch);
 assert.deepEqual(marks.map(m=>[m.count,m.effect,m.newFate,m.newGrade]),[
  [1,'record',true,true],[2,'milestone',false,false],[3,'discovery',true,true],[1,'record',false,true]
 ]);
 assert.equal(milestoneCopy(marks[1],'Rare').label,'Second Rare card');
 assert.equal(milestoneCopy(marks[3],'Legendary').detail,'First Legendary card · New grade');
});
test('only the first two cards of a tier celebrate scarcity and Common is not a record',()=>{
 const marks=classifyPulls([],Array.from({length:4},(_,i)=>f(i,'Ivory',0)));
 assert.deepEqual(marks.map(m=>m.effect),['milestone','milestone',null,null]);
 assert.deepEqual(marks.map(m=>m.record),[false,false,false,false]);
 assert.equal(classifyPulls([], [f(1,'Ivory',4)])[0].record,true);
});
test('a record leaves extra reveal time without putting celebrations before the flip',()=>{
 const pulls=[f(1,'Dagger',2),f(2,'Angel',3)];
 const flat=openingSteps(pulls),record=openingSteps(pulls,{milestones:classifyPulls([],pulls)});
 assert.equal(flat.find(x=>x.kind==='reveal').at,record.find(x=>x.kind==='reveal').at);
 assert.ok(record.at(-1).at>flat.at(-1).at);
});
