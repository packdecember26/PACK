import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,openPack,toggleSquadFate,team,claimStarter,fateSaleValue,sellFate,confirmsFateSale,setFateSaleConfirmation,toggleFavoriteFate,isFavoriteFate,mergePlan,collectionFusionPlan} from '../engine.mjs';
test('favorite protection overrides rarity skips across reload and excludes protected donors',()=>{
 const s=newSave();claimStarter(s);
 const [a]=openPack(s,0,()=>0),[b]=openPack(s,0,()=>0);
 assert.equal(confirmsFateSale(s,a.r),true);setFateSaleConfirmation(s,a.r,false);assert.equal(confirmsFateSale(s,a.r),false);
 assert.equal(toggleFavoriteFate(s,a.id),true);
 assert.equal(sellFate(s,a.id,fateSaleValue(a),{removeFromTeam:true}),0);
 assert.ok(!mergePlan(s,b.id).copies.some(f=>f.id===a.id));
 assert.ok(!collectionFusionPlan(s,'fates').some(row=>row.spares.some(f=>f.id===a.id)));
 const r=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.ok(isFavoriteFate(r,a.id));assert.equal(confirmsFateSale(r,a.r),false);assert.equal(confirmsFateSale(r,a.r+1),true);
 assert.equal(toggleFavoriteFate(r,a.id),false);assert.ok(sellFate(r,a.id,fateSaleValue(a),{removeFromTeam:true}));
 assert.ok(!r.owned.some(f=>f.id===a.id));assert.ok(r.owned.some(f=>f.id===b.id));
});
test('deployment keeps separate copies of the same Fate in separate slots',()=>{
 const s=newSave();const [a]=openPack(s,0,()=>0),[b]=openPack(s,0,()=>0),[c]=openPack(s,0,()=>0);
 assert.deepEqual(team(s).map(f=>f.name),[a.name,a.name,a.name]);assert.equal(new Set(s.team).size,3);
 toggleSquadFate(s,b.id);
 assert.deepEqual(new Set(team(s).map(f=>f.id)),new Set([a.id,c.id]));
 assert.equal(toggleSquadFate(s,b.id),true);assert.equal(team(normalizeSave(s)).length,3);
});
