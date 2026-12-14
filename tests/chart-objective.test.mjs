import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chartObjectiveCommand} from '../route-detours.mjs';
test('reachable targets route to main or side travel; unknown hints cannot be engaged',()=>{
 const fork={stage:'fork',available:[{id:0},{id:3}]};
 const state={ready:true,arrived:false,detour:fork};
 assert.equal(chartObjectiveCommand('main',state),'main');
 assert.equal(chartObjectiveCommand('side:3',state),'side:3');
 for(const token of ['side:2','site','unknown','farther ahead','side:-1'])assert.equal(chartObjectiveCommand(token,state),null);
 assert.equal(chartObjectiveCommand('main',{...state,ready:false}),null);
});
test('in-progress objectives must resolve before flying elsewhere, and can be retried on site',()=>{
 assert.equal(chartObjectiveCommand('main',{ready:true,arrived:true}),null);
 assert.equal(chartObjectiveCommand('site',{ready:true,arrived:true}),'engage');
 const onSide={ready:true,arrived:false,detour:{stage:'docked',available:[{id:0}]}};
 assert.equal(chartObjectiveCommand('main',onSide),null);
 assert.equal(chartObjectiveCommand('side:0',onSide),null);
 assert.equal(chartObjectiveCommand('site',onSide),'engage');
});
