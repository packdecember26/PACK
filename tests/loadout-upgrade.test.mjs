import test from 'node:test';
import assert from 'node:assert/strict';
const {newFleet,commissionShip,fitShipCard}=await import('../fleet.mjs').catch(()=>import('../dist/fleet.mjs'));
const {maxLoadoutUpgradeQuote,applyMaxLoadoutUpgrade}=await import('../loadout-upgrade.mjs').catch(()=>import('../dist/loadout-upgrade.mjs'));

function fixture(units){
 const fleet=newFleet();
 fleet.carrier.docks[1]={hullId:null};
 fleet.items=['relic-starship','pilotlight','shield-spike','phase-drive','relic-starship','pilotlight'].map((key,i)=>({key,id:i+1,lv:i===0?20:1}));
 assert.ok(commissionShip(fleet,1,[2]));
 assert.ok(fitShipCard(fleet,1,2,3));
 assert.ok(fitShipCard(fleet,1,null,4));
 assert.ok(commissionShip(fleet,5,[6]));
 return {fleet,units};
}

test('max quote spends globally cheapest levels and never touches another ship',()=>{
 const s=fixture(555),before=structuredClone(s);
 const q=maxLoadoutUpgradeQuote(s,1);
 assert.deepEqual(s,before);
 assert.equal(q.cost,555);
 assert.deepEqual(q.rows.map(r=>[r.id,r.from,r.to,r.cost]),[[2,1,3,305],[4,1,2,125],[3,1,2,125]]);
 assert.ok(applyMaxLoadoutUpgrade(s,q));assert.equal(s.units,0);
 assert.deepEqual(s.fleet.items.map(c=>c.lv),[20,3,2,2,1,1]);assert.ok(!applyMaxLoadoutUpgrade(s,q));
});

test('level ceiling, dead crew gear, party lock, and stale previews are enforced',()=>{
 const s=fixture(1e8),q=maxLoadoutUpgradeQuote(s,1);
 assert.equal(q.rows.length,4);assert.ok(q.rows.every(r=>r.to===99));
 s.fleet.ships[0].partyUntil=10000;
 assert.equal(maxLoadoutUpgradeQuote(s,1,0),null);assert.equal(applyMaxLoadoutUpgrade(s,q,0),false);
 delete s.fleet.ships[0].partyUntil;
 s.fleet.items[1].condition='dead';
 assert.deepEqual(maxLoadoutUpgradeQuote(s,1).rows.map(r=>r.id),[1,4]);
 assert.equal(applyMaxLoadoutUpgrade(s,q),false);
});
