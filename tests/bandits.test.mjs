import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,createBattle,advanceBattle,banditSurrenderChance,offerBanditEncounter,resolveBanditEncounter} from '../engine.mjs';
import {BANDITS,BANDIT_ELIMINATION} from '../bandits.mjs';
import {testCharterCrew} from './charter-fixture.mjs';
import {fitShipCard,setShipCrew,returnShip,equipStarship,shipExtraSlots,fleetView,shipLogistics,cargoCapacity,banditBonuses} from '../fleet.mjs';
const fixture=()=>{const s=testCharterCrew(newSave());s.fleet.seq=5;return s;};
const load=s=>normalizeSave(JSON.parse(JSON.stringify(s)));
test('all Charter hostiles are recruitable Bandits with their own bonuses',()=>{
 assert.equal(BANDITS.length,18);
 assert.equal(new Set(BANDITS.map(b=>b.ability)).size,18);
 assert.ok(BANDITS.every(b=>b.role==='Bandit'&&b.bandit));
 const s=fixture();
 const b=createBattle(s,0,()=>.5);for(const f of b.e)f.cur=0;
 const rolls=[.9,.9,0,0];
 assert.ok(advanceBattle(s,b,1,()=>rolls.shift()??0));
 assert.ok(s.banditEncounter);assert.equal(s.banditEncounter.key,'bandit-hull-warden');
});
test('exact 1% gate, no parallel offers or grants twice, and cargo holds recruits after reload',()=>{
 let s=fixture(),b={won:true,galaxy:'origin',crewHull:1,banditPool:['bandit-crystal-fake','bandit-hull-warden']};
 assert.equal(offerBanditEncounter(s,b,()=>.01),null);
 assert.equal(offerBanditEncounter(s,b,()=>.0099).key,'bandit-hull-warden');
 assert.equal(offerBanditEncounter(s,b,()=>0),null);s=load(s);
 const r=resolveBanditEncounter(s,'recruit','bandit-hull-warden');assert.equal(r.inCargo,true);
 assert.equal(resolveBanditEncounter(s,'recruit','bandit-hull-warden'),null);
 s=load(s);
 assert.equal(shipLogistics(s.fleet,1).cargo[0].id,r.recruit.id);
 assert.equal(fleetView(s.fleet).available.some(c=>c.id===r.recruit.id),false);
 assert.ok(returnShip(s.fleet,1));assert.equal(fleetView(s.fleet).available.some(c=>c.id===r.recruit.id),true);
 assert.equal(setShipCrew(s.fleet,1,'Warfighter',r.recruit.id),false);s.fleet.items.find(c=>c.id===1).lv=20;
 assert.ok(setShipCrew(s.fleet,1,'Flex:0',r.recruit.id));assert.ok(equipStarship(s.fleet,1));
 const combat=createBattle(s,0,()=>.5);
 assert.ok(combat.a.some(c=>c.crewRole==='Bandit'&&c.charterEnemy.atlas==='origin'));
 assert.equal(banditBonuses(s.fleet,1).health,8);
 s=load(s);assert.equal(fleetView(s.fleet).ships[0].flex[0].role,'Bandit');
 const before=s.units,experience=s.level*100+s.xp;
 offerBanditEncounter(s,b,()=>0);assert.ok(resolveBanditEncounter(s,'eliminate','bandit-hull-warden'));
 assert.equal(s.units,before+BANDIT_ELIMINATION.units);assert.equal(s.level*100+s.xp,experience+BANDIT_ELIMINATION.xp);
 assert.equal(resolveBanditEncounter(s,'eliminate','bandit-hull-warden'),null);
});
test('crew and part gates unlock together without changing the primary Warfighter or legacy part',()=>{
 let s=fixture(),f=s.fleet;
 const add=key=>{const id=++f.seq;f.items.push({id,key});return id;};
 const pilot=add('pilotlight'),medic=add('healthneedle'),spare=add('shipserpent'),deck=add('cargo-deck'),drive=add('phase-drive');
 assert.ok(fitShipCard(f,1,null,deck));assert.equal(fitShipCard(f,1,null,drive,1),false);
 assert.equal(setShipCrew(f,1,'Flex:0',medic),false);
 f.items[0].lv=20;
 assert.ok(setShipCrew(f,1,'Flex:0',medic));assert.ok(fitShipCard(f,1,null,drive,1));
 assert.equal(setShipCrew(f,1,'Flex:0',pilot),false);
 assert.equal(setShipCrew(f,1,'Flex:1',spare),false);
 for(const [lv,n] of [[19,0],[20,1],[49,1],[50,2],[74,2],[75,3],[98,3],[99,4]])assert.equal(shipExtraSlots({lv}),n);
 f.items[0].lv=99;
 assert.ok(setShipCrew(f,1,'Flex:3',spare));
 for(const i of [2,3,4])assert.ok(fitShipCard(f,1,null,add('cargo-deck'),i));
 assert.equal(cargoCapacity(f,1),68);
 s=load(s);const ship=fleetView(s.fleet).ships[0];
 assert.equal(ship.parts.length,5);assert.equal(ship.part.id,deck);
 assert.equal(ship.primary.Warfighter.id,5);assert.equal(ship.flex[0].id,medic);assert.equal(ship.flex[3].id,spare);
 assert.equal(fitShipCard(s.fleet,1,null,null,4),false);assert.equal(cargoCapacity(s.fleet,1),68);
});
test('full cargo requires explicit return before recruiting another Bandit',()=>{
 const s=fixture(),b={won:true,galaxy:'origin',crewHull:1,banditPool:['bandit-hull-warden']};
 for(let i=0;i<6;i++){offerBanditEncounter(s,b,()=>0);assert.ok(resolveBanditEncounter(s,'recruit',b.banditPool[0]).inCargo);}
 assert.equal(s.fleet.activeHull,1);
 offerBanditEncounter(s,b,()=>0);assert.equal(resolveBanditEncounter(s,'recruit',b.banditPool[0]),null);
 const r=resolveBanditEncounter(s,'recruit-return',b.banditPool[0]);
 assert.equal(r.returned,true);assert.equal(s.fleet.activeHull,null);assert.equal(shipLogistics(s.fleet,1).cargo.length,0);
 assert.equal(fleetView(s.fleet).available.filter(c=>c.bandit).length,7);
});

test('ignoring surrenders persists, clears an old offer and skips future offers without changing battle pay',()=>{
 let s=fixture(),b={won:true,galaxy:'origin',crewHull:1,banditPool:['bandit-hull-warden']};
 assert.ok(offerBanditEncounter(s,b,()=>0));
 s.ignoreBanditSurrenders=true;s=load(s);
 assert.equal(s.ignoreBanditSurrenders,true);
 assert.equal(s.banditEncounter,undefined);
 assert.equal(offerBanditEncounter(s,b,()=>{throw new Error('skipped encounters never roll');}),null);
 const battle=createBattle(s,0,()=>.5);for(const f of battle.e)f.cur=0;
 const funds=s.units;
 assert.ok(advanceBattle(s,battle,1,()=>0));assert.equal(battle.won,true);
 assert.ok(s.units>funds);assert.equal(s.banditEncounter,undefined);
 s.ignoreBanditSurrenders=false;s=load(s);
 assert.ok(offerBanditEncounter(s,b,()=>0));
});

test('surrender chance halves by galaxy depth; Silver Gods never surrender',()=>{
 const rates=[['origin',.01],['veil',.005],['galaxy-2',0],['galaxy-3',.00125],['galaxy-4',.000625],['galaxy-5',.0003125],['galaxy-6',.00015625]];
 for(const [galaxy,rate] of rates){
  const s=fixture(),b={won:true,galaxy,crewHull:1,banditPool:['bandit-hull-warden']};
  assert.equal(banditSurrenderChance(galaxy),rate);
  assert.equal(offerBanditEncounter(s,b,()=>rate),null);
  if(rate)assert.ok(offerBanditEncounter(s,b,()=>rate*.999));
  else assert.equal(offerBanditEncounter(s,b,()=>{throw Error('Gods should not roll for surrender');}),null);
 }
});
test('regional aliases can surrender and preserve the displayed name after reload',()=>{
 const s=fixture();s.cleared=4;s.voyage.legs=96;s.veilVoyage.legs=100;
 for(let i=2;i<=6;i++)s.extraVoyages['galaxy-'+i]={legs:i===6?0:100,seed:12,arrived:true};
 let b=null;
 for(let seed=1;seed<200&&!b;seed++){
  s.extraVoyages['galaxy-6'].seed=seed;b=createBattle(s,'frontier',()=>.4,'galaxy-6');
 }
 assert.ok(b?.banditPool.length);
 b.won=true;
 const pending=offerBanditEncounter(s,b,()=>0);
 assert.ok(pending.alias);
 assert.ok(b.e.some(enemy=>enemy.name===pending.alias));
 assert.deepEqual(load(s).banditEncounter,pending);
 assert.ok(resolveBanditEncounter(s,'recruit',pending.key));
});
