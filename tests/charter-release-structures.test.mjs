import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave} from '../engine.mjs';
import {CHARTER_STRUCTURE_ODDS,CHARTER_CARRIER_VARIANTS,charterPackOdds,charterPackRarityOdds,fleetItem,openCharterPack,fleetCard,voyageStats,beginCarrierInstallation,settleCarrierInstallations,CARRIER_INSTALL_MS,carrierStructure} from '../fleet.mjs';
import {planetStructure,planetCardKey,installPlanetStructure,colonyBonuses,colonyYield,PLANET_BUILD_MS} from '../colonies.mjs';
import {testCharterCrew} from './charter-fixture.mjs';

const planetKeys=['anchorwake-bastion','vesperglass-gardens','pale-meridian','cinder-crown'];
const tiers=['Uncommon','Rare','Epic','Legendary'];
const expected=[17,6,1.7,.3];
const rolls=[.76,.93,.985,.999];
const equal100=entries=>assert.ok(Math.abs(entries.reduce((sum,x)=>sum+x.chance,0)-100)<1e-10);
test('structure drop buckets keep their prior total weights with all four missing native rarities',()=>{
 const s=newSave();
 assert.deepEqual(charterPackOdds(s.fleet).filter(x=>x.label.includes('structures')),[
  {label:'Carrier structures',chance:8},{label:'Planetary structures',chance:4}
 ]);
 for(const [label,pool] of Object.entries(CHARTER_STRUCTURE_ODDS)){
  equal100(pool);
  for(const [i,rarity] of tiers.entries()){
   const rows=pool.filter(x=>fleetItem(x.key,null).rarity===rarity);
   assert.equal(rows.length,1);assert.equal(rows[0].chance,expected[i],label);
  }
 }
 equal100(charterPackRarityOdds(s.fleet));
 s.fleet.charterBoosts={'starship-coupon':999};
 equal100(charterPackRarityOdds(s.fleet,100));
});

test('normal packs award correctly colored carrier and planetary blueprints and preserve them on save reload',()=>{
 for(const [i,rarity] of tiers.entries()){
  const s=newSave();s.units=50000;
  assert.deepEqual(openCharterPack(s,()=>0).map(c=>c.kind),['ship','crew']);
  const rng=[.10,rolls[i],.18,rolls[i]];
  const [carrier,colony]=openCharterPack(s,()=>rng.shift());
  assert.equal(carrier.key,CHARTER_CARRIER_VARIANTS[i][0]);assert.equal(colony.key,planetCardKey(planetKeys[i]));
  assert.equal(carrier.rarity,rarity);assert.equal(colony.rarity,rarity);
  assert.ok(Math.abs(carrier.dropChance-8*expected[i]/100)<1e-10);
  assert.ok(Math.abs(colony.dropChance-4*expected[i]/100)<1e-10);
  const after=normalizeSave(s);
  assert.equal(fleetCard(after.fleet,carrier.id).key,carrier.key);
  assert.equal(fleetCard(after.fleet,colony.id).key,colony.key);
 }
});

test('carrier effects wait for construction and use existing capped voyage stats',()=>{
 const s=testCharterCrew(newSave()),f=s.fleet,at=1000;
 const old=voyageStats(f);
 f.seq=Math.max(f.seq,...f.items.map(x=>x.id));
 const plot=f.carrier.docks.findIndex(x=>!x);
 f.items.push({key:'vector-chapel',id:++f.seq});
 assert.ok(beginCarrierInstallation(f,plot,f.seq,at));
 assert.deepEqual(settleCarrierInstallations(f,at+CARRIER_INSTALL_MS-1),[]);
 assert.deepEqual(voyageStats(f),old);
 assert.deepEqual(settleCarrierInstallations(f,at+CARRIER_INSTALL_MS),[plot]);
 assert.equal(voyageStats(f).navigation,old.navigation+12);
 assert.equal(voyageStats(f).recon,old.recon+4);
 assert.equal(carrierStructure(f,plot,4).stats.navigation,13);
});

test('planetary blueprints are consumed once and apply exact bonuses only when built',()=>{
 const s=newSave();s.units=100000;
 s.colonies=[{id:'origin:0',name:'COM00',galaxy:'origin',leg:0,colonized:true,plots:Array(9).fill(null)}];
 const at=1000;
 planetKeys.forEach((key,i)=>{
  s.fleet.items.push({id:++s.fleet.seq,key:planetCardKey(key)});
  assert.ok(installPlanetStructure(s,'origin:0',i,key,at));assert.equal(s.fleet.items.length,0);
  assert.equal(planetStructure(key).rarity,tiers[i]);
 });
 assert.equal(colonyBonuses(s,at+PLANET_BUILD_MS-1).attack,0);
 const b=colonyBonuses(normalizeSave(s),at+PLANET_BUILD_MS);
 assert.deepEqual(b,{salvage:0,survey:10,sideSalvage:18,recon:7,navigation:15,health:6,armor:3,attack:12});
 assert.deepEqual(colonyYield(s,at+PLANET_BUILD_MS+60000),{units:3,xp:0});
});
