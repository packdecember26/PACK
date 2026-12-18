import test from 'node:test';
import assert from 'node:assert/strict';
import {CHARTER_RELEASE_CREW,charterCrewEffect} from '../charter-crew-release.mjs';
import {CHARTER_ODDS,ROLES,fleetItem,openCharterPack,charterCardDropChance,normalizeFleet,commissionShip,equipStarship,voyageStats} from '../fleet.mjs';
import {newSave} from '../engine.mjs';
import {startSpatial,stepSpatial} from '../spatial.mjs';
test('four new crew roles at each rarity; every one can be pulled at its advertised marginal odds',()=>{
 assert.equal(CHARTER_RELEASE_CREW.length,12);
 for(const rarity of ['Rare','Epic','Legendary'])
  assert.deepEqual(CHARTER_RELEASE_CREW.filter(c=>c.rarity===rarity).map(c=>c.role),ROLES);
 const s=newSave();s.units=1e8;
 assert.deepEqual(openCharterPack(s,()=>0).map(c=>c.key),['relic-starship','pilotlight']);
 const chance=CHARTER_ODDS.find(c=>c.label==='Crew').chance/100;
 let prior=.21;
 for(const c of CHARTER_RELEASE_CREW){
  assert.equal(fleetItem(c.key,42).rarity,c.rarity);
  const [pull]=openCharterPack(s,()=>1-chance+(prior+c.weight/200)*chance);
  assert.equal(pull.key,c.key);
  assert.ok(Math.abs(pull.dropChance-c.weight*chance)<1e-10);
  assert.equal(charterCardDropChance(c.key),pull.dropChance);
  prior+=c.weight/100;
 }
});
test('crew survive saves, lock to their role, and apply voyage perks only aboard',()=>{
 const s=newSave(),f=s.fleet;
 f.items=['relic-starship','keelglass','vesperlace','patchbay','blackwake'].map((key,i)=>({id:i+1,key}));
 f.seq=5;
 assert.ok(commissionShip(f,1,[2,3,4,5]));
 assert.ok(equipStarship(f,1));
 const restored=normalizeFleet(JSON.parse(JSON.stringify(f)));
 assert.deepEqual(restored.items.map(c=>c.key),f.items.map(c=>c.key));
 const perks=voyageStats(restored,1);
 assert.equal(perks.navigation,8);assert.equal(perks.recon,7);
 assert.equal(voyageStats(restored,99).navigation,0);
});
const bot=(id,extra={})=>({id,name:'Crew '+id,klass:'Warrior',role:'Damage',hp:100,cur:100,atk:10,...extra});
test('healing picks the wounded ally and improves with leveling',()=>{
 const healer=bot(1,{crewRole:'Medic',crewKey:'vesperlace',lv:1}),wounded=bot(2),healthy=bot(3),foe=bot(-1);
 const b=startSpatial({a:[healer,wounded,healthy],e:[foe],galaxy:'origin'},()=>0);
 wounded.cur=30;
 for(const f of [healer,wounded,healthy,foe])f.nextActAt=1e8;
 for(let i=0;i<22;i++)stepSpatial(b,250);
 assert.equal(wounded.cur,46);assert.equal(healthy.cur,100);
 assert.ok(b.actions.some(a=>a.kind==='charter-crew-heal'&&a.amount===16));
 assert.ok(charterCrewEffect('vesperlace',99).power>charterCrewEffect('vesperlace',1).power);
 assert.ok(charterCrewEffect('vesperlace',99).every<charterCrewEffect('vesperlace',1).every);
});
test('Mercycoil opening armor is bounded and is absent from non-Charter combat',()=>{
 for(const galaxy of ['origin',undefined]){
  const medic=bot(1,{crewRole:'Medic',crewKey:'mercycoil',lv:1}),ally=bot(2),third=bot(3);
  startSpatial({a:[medic,ally,third],e:[bot(-1)],galaxy},()=>0);
  assert.equal([medic,ally,third].reduce((sum,f)=>sum+(f.bonusHp??0),0),galaxy?26:0);
 }
});

test('cloud snapshots protect new inventory and installed colony structures only',async()=>{
 const {compactPackSave}=await import('../cloud-state.mjs');
 const s=newSave();
 assert.equal(compactPackSave(s).charterReleaseOwned,false);
 s.fleet.items.push({id:1,key:'keelglass'});
 assert.equal(compactPackSave(s).charterReleaseOwned,true);
 s.fleet.items=[];
 s.colonies.push({plots:[{key:'cinder-crown'}]});
 assert.equal(compactPackSave(s).charterReleaseOwned,true);
 assert.equal(compactPackSave(s).charterReleaseVersion,1);
});

test('all revised display names preserve exact owned card identities and correct artwork',()=>{
 const labels={keelglass:'Blue',vesperlace:'Spooler',patchbay:'Wireright',blackwake:'Nightway',ghostchord:'Scion',
  mercycoil:'Seatbelt',stitchdrive:'Fextra',railvow:'Vowrail','eventide-helm':'Evening','lifeline-crown':'Sundust',vaultsmith:'Worlder',lastwatch:'Gone'};
 const raw=newSave().fleet;
 raw.items=Object.keys(labels).map((key,i)=>({key,id:i+1,lv:9}));
 raw.seq=raw.items.length;
 const loaded=normalizeFleet(JSON.parse(JSON.stringify(raw)));
 assert.deepEqual(loaded.items.map(({key,id,lv})=>({key,id,lv})),raw.items);
 for(const [key,name] of Object.entries(labels)){
  const card=fleetItem(key,44,9);assert.equal(card.name,name);assert.equal(card.key,key);assert.equal(card.lv,9);
 }
 assert.equal(fleetItem('mercycoil',1).art,'mercycoil-bob.webp');
 assert.equal(fleetItem('lifeline-crown',1).art,'sundust.webp');
});
