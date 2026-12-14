import {testCharterCrew} from './charter-fixture.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {ITEMS} from '../items.mjs';
import {newSave,normalizeSave,claimStarter,ownsItem,equipItem,discoverVoyageItem,createBattle,battleRound} from '../engine.mjs';

test('new players must discover items; legacy equipment is preserved',()=>{
 const s=newSave(); claimStarter(s);
 const guardian=s.owned.find(f=>f.klass==='Guardian'), id='ritual-shield-scroll';
 assert.equal(equipItem(s,guardian.id,id),false);
 const {relics,itemLoadout,itemInventory,itemSeq,...old}=s;
 old.equipment[id]=guardian.id;
 const loaded=normalizeSave(old);
 assert.equal(loaded.equipment[id],guardian.id);
 assert.equal(ownsItem(loaded,id),true);
});

test('first stop is guaranteed, no duplicates, four misses maximum, persists',()=>{
 let s=newSave(); const found=new Set();let misses=0;
 for(let stop=0;stop<41&&found.size<ITEMS.length;stop++){
  const reload=normalizeSave(JSON.parse(JSON.stringify(s)));
  const item=discoverVoyageItem(s,'origin',stop%2===1);
  assert.equal(discoverVoyageItem(reload,'origin',stop%2===1)?.id,item?.id);
  if(!stop)assert.ok(item);
  if(item){ assert.equal(found.has(item.id),false);found.add(item.id);misses=0; }
  else assert.ok(++misses<=4);
  s=normalizeSave(s);
  assert.deepEqual(new Set(s.relics),found);
 }
 assert.equal(found.size,9);
 s.relicDry=4;
 const repeat=discoverVoyageItem(s,'origin');assert.equal(repeat.duplicate,true);assert.equal(s.itemInventory.length,10);
});

function finish(s,b,wins){
 for(const f of (wins?b.e:b.a))f.cur=0;
 for(let i=0;i<700&&!b.done;i++)battleRound(s,b);
 assert.equal(b.done,true);
}
test('first Charter victory finds equipment but defeats, replays and quick matches do not',()=>{
 const s=newSave();claimStarter(s);testCharterCrew(s);
 let b=createBattle(s,0,()=>0.25);
 finish(s,b,false);
 assert.equal(s.relicStops,0);testCharterCrew(s);
 b=createBattle(s,0,()=>0.25);
 finish(s,b,true);
 assert.ok(b.item);assert.equal(s.relics.length,1);
 b=createBattle(s,0,()=>0.25);finish(s,b,true);assert.equal(s.relicStops,1);
 b=createBattle(s,null,()=>0.25);finish(s,b,true);assert.equal(s.relicStops,1);
});
