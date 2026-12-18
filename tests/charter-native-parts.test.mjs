import test from 'node:test';
import assert from 'node:assert/strict';
import {NEW_CHARTER_PARTS,CHARTER_PART_RARITY_ODDS} from '../charter-parts-release.mjs';
import {CHARTER_PART_ODDS,charterCardDropChance,charterPackOdds,charterPackRarityOdds,fleetItem,openCharterPack,commissionShip,equipStarship,fitShipCard,fleetView,voyageStats,cargoCapacity,newFleet} from '../fleet.mjs';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`expected ${a} ≈ ${b}`);
test('all native ship part tiers have three distinct roles and use the existing part pool',()=>{
 const f=newFleet();
 assert.equal(new Set(NEW_CHARTER_PARTS.map(c=>c.key)).size,12);
 const rarityOdds=charterPackRarityOdds(f);
 near(rarityOdds.reduce((n,c)=>n+c.chance,0),100);
 near(charterPackOdds(f).find(c=>c.label==='Ship parts').chance,18);
 for(const [rarity,expected] of Object.entries(CHARTER_PART_RARITY_ODDS)){
  const cards=CHARTER_PART_ODDS.filter(({key})=>fleetItem(key,1).rarity===rarity);
  assert.equal(cards.length,3);
  near(cards.reduce((n,c)=>n+c.chance,0),expected);
  near(cards.reduce((n,c)=>n+charterCardDropChance(c.key),0),18*expected/100);
  if(rarity!=='Common')assert.equal(new Set(cards.map(({key})=>JSON.stringify(fleetItem(key,1).stats))).size,3);
 }
});
test('opening Charter packs can draw each native part and reports the same per-card odds',()=>{
 let cumulative=0;
 const partStart=charterPackOdds(newFleet()).slice(0,3).reduce((n,e)=>n+e.chance,0);
 for(const {key,chance} of CHARTER_PART_ODDS){
  const fleet=newFleet();fleet.opened=1;
  const roll=(partStart+18*(cumulative+chance/2)/100)/100;
  const cards=openCharterPack({fleet,level:1,xp:0,units:2400},()=>roll);
  assert.deepEqual(cards.map(c=>c.key),[key,key]);
  for(const card of cards)near(card.dropChance,charterCardDropChance(key));
  cumulative+=chance;
 }
});
test('installed modules change their actual voyage stats and cargo and remain locked in place',()=>{
 const f=newFleet();
 f.items=[{id:1,key:'relic-starship',lv:99},{id:2,key:'pilotlight'},{id:3,key:'oracle-spindle'},{id:4,key:'miser-vault',lv:99}];
 assert.ok(commissionShip(f,1,[2]));assert.ok(equipStarship(f,1));
 const before=cargoCapacity(f,1);
 assert.ok(fitShipCard(f,1,null,3,0));
 assert.ok(fitShipCard(f,1,null,4,1));
 assert.equal(fitShipCard(f,1,null,null,0),false);
 const stats=voyageStats(f);
 assert.equal(stats.sideChance,28);assert.equal(stats.recon,15);assert.equal(stats.sideSalvage,71);
 assert.equal(cargoCapacity(f,1),before+10);
 assert.deepEqual(fleetView(f).ships[0].parts.filter(Boolean).map(c=>c.key),['oracle-spindle','miser-vault']);
});
