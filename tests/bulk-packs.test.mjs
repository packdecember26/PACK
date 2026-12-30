import test from 'node:test';
import assert from 'node:assert/strict';
const {bulkPackQuote,prepareBulkPacks,rarestBulkPulls}=await import('../bulk-packs.mjs').catch(()=>import('../dist/bulk-packs.mjs'));
const {newSave}=await import('../engine.mjs').catch(()=>import('../dist/engine.mjs'));
test('paid Standard packs save every pull but spotlight three in rarity order',()=>{
 const s=newSave(), original=structuredClone(s);
 const random=[0,0,.995,0,.925,0,.99999999,0,.66,0];
 const q=prepareBulkPacks(s,0,5,'units',{rng:()=>random.shift()??0});
 assert.deepEqual(s,original);
 assert.equal(q.cost,5000);
 assert.equal(q.draft.units,0);
 assert.equal(q.draft.owned.length,5);
 assert.equal(q.draft.opened,5);
 const expected=q.cards.map(c=>c.r).sort((a,b)=>b-a).slice(0,3);
 assert.deepEqual(rarestBulkPulls(q.cards).map(c=>c.r),expected);
 assert.equal(expected[0],7);
});
test('banked Charter packs count toward the batch, and the first pack guarantee is preserved',()=>{
 const s=newSave();s.units=10000;
 const first=prepareBulkPacks(s,1,3,'units',{rng:()=>0});
 assert.equal(first.cost,5700);
 assert.deepEqual(first.cards.slice(0,2).map(c=>c.role),['Starship','Pilot']);
 assert.equal(first.draft.fleet.items.length,6);
 assert.equal(first.draft.fleet.opened,3);
 s.packsOwned.charter=1;
 const withBanked=prepareBulkPacks(s,1,3,'units',{rng:()=>0});
 assert.equal(withBanked.cost,4800);
 assert.equal(withBanked.draft.packsOwned.charter,0);
 assert.deepEqual(withBanked.cards.slice(0,2).map(c=>c.role),['Starship','Pilot']);
});
test('exact Gem total is quoted up front; earned-first debit and banked packs stay separate',()=>{
 const s=newSave();s.gems=5;s.xp=98;s.packsOwned.standard=2;
 assert.equal(bulkPackQuote(s,0,3,'gems').affordable,false);
 assert.equal(prepareBulkPacks(s,0,3,'gems',{rng:()=>0}),null);
 const q=prepareBulkPacks(s,0,3,'gems',{rng:()=>0,wallet:1});
 assert.equal(q.cost,6);assert.equal(q.paidSpent,1);
 assert.equal(q.draft.gems,0);
 assert.ok(q.draft.level>s.level);
 assert.equal(q.draft.packsOwned.standard,2);
 assert.equal(q.draft.units,s.units);
});
test('invalid sizes/insufficient balance do not charge or alter the input',()=>{
 const s=newSave();s.units=0;const original=structuredClone(s);
 for(const n of [0,1,1.5,34,Infinity])assert.equal(prepareBulkPacks(s,0,n,'units'),null);
 assert.equal(prepareBulkPacks(s,0,3,'units'),null);
 assert.deepEqual(s,original);
 assert.deepEqual(rarestBulkPulls([{r:2,id:1},{r:2,id:2},{r:3,id:3},{r:2,id:4}]).map(c=>c.id),[3,1,2]);
});

test('Charter rarity leads, then regular per-card rarity, then Pilot wins an exact Crew tie',async()=>{
 const {fleetItem,charterCardDropChance}=await import('../fleet.mjs').catch(()=>import('../dist/fleet.mjs'));
 const cards=['healthneedle','phase-drive','pilotlight','relic-starship','hack','wrenchhand'].map((key,i)=>fleetItem(key,i+1));
 assert.equal(charterCardDropChance('healthneedle'),charterCardDropChance('pilotlight'));
 assert.ok(charterCardDropChance('relic-starship')<charterCardDropChance('pilotlight'));
 assert.deepEqual(rarestBulkPulls(cards).map(f=>f.key),['hack','phase-drive','relic-starship']);
 assert.deepEqual(rarestBulkPulls(cards.filter(f=>f.kind==='crew')).map(f=>f.key),['hack','pilotlight','healthneedle']);
});
