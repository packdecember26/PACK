import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rankedChallengeProfile,RANKS} from '../ranked.mjs';
import {createOnlineBattle,scoreOnlineBattle,RANKED_CURRENT_VERSION} from '../online-ranked.mjs';
import {isTherian} from '../roster.mjs';
import {itemSlotCount} from '../engine.mjs';

const gods=['Greyblade','Chapel','Ivory'];
const lineup=gods.map((name,i)=>({id:i+1,name,r:0,lv:1,ascended:false,slot:i}));
const match=(elo,seed=59102,version=RANKED_CURRENT_VERSION)=>createOnlineBattle(elo,gods,seed,[[],[],[]],version,lineup);
test('Ranked difficulty increases levels, rarity and equipment quality as Elo rises',()=>{
 const profiles=RANKS.map(r=>rankedChallengeProfile(r.min));
 for(let i=1;i<profiles.length;i++){
  const a=profiles[i-1],b=profiles[i];
  for(const k of ['level','gear','gearLevel','gearTier','strength','squadSize'])assert.ok(b[k]>=a[k],k+' at '+i);
  assert.ok(Math.max(...b.tiers)>=Math.max(...a.tiers));
 }
 assert.equal(profiles[0].gear,0);
 assert.ok(profiles[4].tiers.includes(3));
 assert.equal(profiles[8].gear,4);
 assert.deepEqual(profiles[10].tiers,[7,7,7]);
});
test('endgame uses Eternal Lv99 opponents, a gearless Therian, and max gear on its two teammates',()=>{
 for(const seed of [59102,987654321,2104462681,755356291]){
  const b=match(3880,seed),party=b.e.filter(f=>!f.twinOf);
  assert.equal(b.ranked.enemyRarity,'Eternal');
  assert.equal(party.length,3);
  assert.equal(party.filter(isTherian).length,1);
  for(const f of party){
   assert.equal(f.r,7);assert.equal(f.lv,99);
   assert.equal(f.itemCopies.length,itemSlotCount(f));
   for(const c of f.itemCopies){assert.equal(c.lv,99);assert.equal(c.r,7);}
  }
 }
});
test('v6 replays keep the original roster; v7 replay agrees with server simulation',()=>{
 const legacy=match(3880,59102,6);
 assert.equal(legacy.ranked.enemyRarity,undefined);
 assert.ok(legacy.e.every(f=>f.r===0));
 assert.equal(match(500).e.filter(f=>!f.twinOf).length,2);
 const seed=59102,elo=3880;
 const request={elo,gods,lineup,gear:[[],[],[]],seed,loadoutVersion:RANKED_CURRENT_VERSION};
 assert.deepEqual(scoreOnlineBattle(request),scoreOnlineBattle(request));
 assert.equal(scoreOnlineBattle(request).won,false);
});
test('the database gates new matches to the new difficulty without discarding existing snapshots',()=>{
 const migration=readFileSync(new URL('../supabase/migrations/20261216030700_pack_ranked_progressive_opponents.sql',import.meta.url),'utf8');
 assert.match(migration,/loadout_version between 4 and 7/);
 assert.match(migration,/if not found and p_version<7 then/);
 assert.match(migration,/p_gear:=prior.gear/);
 assert.match(migration,/grant execute .* to service_role/);
});

test('V15 strengthens high-Elo opposition without changing starter stats or V14 replay',async()=>{
 const {rankedEliteProfile}=await import('../ranked.mjs');
 const {stepOnline}=await import('../online-ranked.mjs');
 const {createHash}=await import('node:crypto');
 assert.deepEqual(rankedEliteProfile(550),rankedChallengeProfile(550));
 for(const elo of [1100,1400,1700,2000,2400,3200,3800]){
  const before=rankedChallengeProfile(elo),after=rankedEliteProfile(elo);
  assert.ok(after.level>=before.level&&after.gear>=before.gear&&after.gearLevel>=before.gearLevel);
  assert.ok(after.strength>before.strength);
 }
 const names=['Darksilver','Castle','Heartfelt'];
 const team=names.map((name,slot)=>({name,id:slot+1,slot,lv:99,r:3,ascended:false}));
 const seed=317873003,elo=1780;
 const old=createOnlineBattle(elo,names,seed,null,14,team);
 const hard=createOnlineBattle(elo,names,seed,null,15,team);
 assert.deepEqual(hard.a.map(f=>f.hp),old.a.map(f=>f.hp));
 assert.ok(hard.e.every((f,i)=>f.hp>old.e[i].hp));
 const hash=createHash('sha256');
 let outcome;for(let i=0;i<3000&&!outcome;i++){outcome=stepOnline(old,40);hash.update(JSON.stringify(old.actions));}
 assert.equal(outcome,'win');
 assert.equal(hash.digest('hex'),'2b666d5a88cb1662258838eedf489d7fed971be842d337aa9643dae37ddb6ba8');
 let harder;for(let i=0;i<3000&&!harder;i++)harder=stepOnline(hard,40);
 assert.ok(harder);
 assert.equal(scoreOnlineBattle({elo,gods:names,lineup:team,seed,gear:null,loadoutVersion:15}).won,harder==='win');
 const migration=readFileSync(new URL('../supabase/migrations/20261216224638_pack_ranked_elite_difficulty.sql',import.meta.url),'utf8');
 const {PGlite}=await import('@electric-sql/pglite');
 const db=new PGlite();
 try{
  await db.exec(`create schema pack_ladder_private; create table pack_ladder_private.matches(
   loadout_version smallint,lineup jsonb,gods text[], constraint matches_lineup_shape check(loadout_version<=14)
  ); insert into pack_ladder_private.matches values (14,'[{}]',array['a']);`);
  await db.exec(migration);
  await db.exec("insert into pack_ladder_private.matches values (15,'[{}]',array['a']);");
  assert.equal((await db.query('select count(*)::int as n from pack_ladder_private.matches')).rows[0].n,2);
  await assert.rejects(db.exec("insert into pack_ladder_private.matches values (16,'[{}]',array['a']);"),/matches_lineup_shape/);
 }finally{await db.close();}
});
