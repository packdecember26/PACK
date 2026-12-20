import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave} from '../engine.mjs';
import {offerVowrailBounty,activeVowrailBounty,collectVowrailBounty} from '../vowrail-bounty.mjs';
import {createVowrailAssignment,fireVowrailAssignment,vowrailCity,vowrailScopeSample} from '../vowrail-assignment.mjs';
function fixture(crew='railvow',condition){
 const s=newSave();s.fleet.items=[{id:1,key:'relic-starship'},{id:2,key:'pilotlight'},{id:3,key:crew,...(condition?{condition}:{})}];
 s.fleet.ships=[{hull:1,crew:[2,3]}];s.fleet.activeHull=1;s.fleet.seq=3;return s;
}
const origin=leg=>({galaxy:'origin',leg});
test('only living Vowrail on the active ship gives a 10% main-stop roll',()=>{
 assert.equal(offerVowrailBounty(fixture('lastwatch'),origin(2),()=>0),null);
 assert.equal(offerVowrailBounty(fixture('railvow','dead'),origin(2),()=>0),null);
 const inactive=fixture();inactive.fleet.activeHull=null;
 assert.equal(offerVowrailBounty(inactive,origin(2),()=>0),null);
 const s=fixture();
 assert.equal(offerVowrailBounty(s,origin(2),()=>.1),null);
 assert.equal(offerVowrailBounty(s,origin(2),()=>0),null);
 assert(offerVowrailBounty(s,origin(3),()=>.099999));
});
test('hit persists through a save, pays 50,000 and five items once, and will not reroll',()=>{
 let s=fixture();const p=offerVowrailBounty(s,origin(2),()=>.04);
 assert.equal(collectVowrailBounty(s,p.ticket.seed),null);
 const target=vowrailCity(p.ticket).find(t=>t.target);
 assert.equal(fireVowrailAssignment(p.ticket,0,0).kind,'miss');
 p.ticket=fireVowrailAssignment(p.ticket,target.x,target.y).state;
 assert(p.ticket.hit);
 s=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert(activeVowrailBounty(s)?.ticket.hit);
 const original=s.units;const loot=collectVowrailBounty(s,p.ticket.seed);
 assert.equal(loot.paidUnits,50000);assert.equal(loot.rewards.length,5);
 assert.equal(s.units,original+50000);assert.equal(s.fleet.items.length,8);
 assert.equal(new Set(s.fleet.items.map(c=>c.id)).size,8);
 assert.equal(collectVowrailBounty(s,p.ticket.seed),null);
 assert.equal(offerVowrailBounty(s,origin(2),()=>0),null);
});
test('board has nine distinct sprite positions and only one target across seeds',()=>{
 for(let n=0;n<160;n++){
  const state=createVowrailAssignment(n*92821);
  const cells=vowrailCity(state);
  assert.equal(cells.length,9);assert.equal(cells.filter(c=>c.target).length,1);
  const target=cells.find(c=>c.target);
  for(const cell of cells.filter(c=>!c.target))assert.equal(fireVowrailAssignment(state,cell.x,cell.y).kind,'miss');
  assert.equal(fireVowrailAssignment(state,target.x,target.y).kind,'hit');
 }
});

test('scope sway passes through and outside the hit ellipse; reduced motion keeps a timing window',()=>{
 const assignment=createVowrailAssignment(735);
 const target=vowrailCity(assignment).find(c=>c.target);
 const normal=Array.from({length:230},(_,i)=>vowrailScopeSample(target.x,target.y,i*10,{seed:assignment.seed}));
 assert(normal.some(p=>fireVowrailAssignment(assignment,p.x,p.y).kind==='hit'));
 assert(normal.some(p=>fireVowrailAssignment(assignment,p.x,p.y).kind==='miss'));
 const reduced=Array.from({length:142},(_,i)=>vowrailScopeSample(target.x,target.y,i*10,{seed:assignment.seed,reduced:true}));
 assert(reduced.every(p=>p.x===target.x&&p.y===target.y));
 assert(reduced.some(p=>p.ready)&&reduced.some(p=>!p.ready));
});

test('moving aim takes 2.3 seconds to cycle without changing its drift width',()=>{
 const start=vowrailScopeSample(.50,.50,0);
 assert.deepEqual(vowrailScopeSample(.50,.50,2300),start);
 assert(vowrailScopeSample(.50,.50,1420).x<start.x);
 assert.equal(vowrailScopeSample(.50,.50,575).x,.548);
});

test('every character moves slowly, hit tests follow the live target, and reduced motion stays still',()=>{
 const state=createVowrailAssignment(1337);
 const old=vowrailCity(state),moved=vowrailCity(state,1000);
 assert(moved.every((p,i)=>p.x!==old[i].x||p.y!==old[i].y));
 assert(moved.every((p,i)=>Math.hypot(p.x-old[i].x,p.y-old[i].y)<.007));
 assert.deepEqual(vowrailCity(state,30000,{reduced:true}),old);
 const original=old.find(p=>p.target);
 let displaced=false;
 for(let elapsed=500;elapsed<40000;elapsed+=500){
  const target=vowrailCity(state,elapsed).find(p=>p.target);
  assert.equal(fireVowrailAssignment(state,target.x,target.y,{elapsed}).kind,'hit');
  const staleX=original.x-Math.sign(target.x-original.x)*.032;
  if(fireVowrailAssignment(state,staleX,original.y).kind==='hit'&&fireVowrailAssignment(state,staleX,original.y,{elapsed}).kind==='miss')displaced=true;
 }
 assert(displaced);
});
