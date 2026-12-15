import test from 'node:test';
import assert from 'node:assert/strict';
const {manualSaveGate}=await import('../manual-save.mjs').catch(()=>import('../dist/manual-save.mjs'));
test('manual save cooldown blocks repeats and survives reload or a second tab',()=>{
 let now=120000,stored=0;
 let gate=manualSaveGate({clock:()=>now,read:()=>stored,write:x=>stored=x});
 assert.equal(gate.use(),true);
 assert.equal(gate.use(),false);
 now+=59000;gate=manualSaveGate({clock:()=>now,read:()=>stored,write:x=>stored=x});
 assert.equal(gate.remaining(),1000);
 assert.equal(gate.use(),false);
 now+=1000;
 assert.equal(gate.use(),true);
});
