import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {ROSTER,standardPackFateAt,standardOrdinaryPools,battleRarityPool} from '../dist/roster.mjs';
import {STANDARD_PACK_DROP_PERCENTS,newSave,normalizeSave} from '../dist/engine.mjs';
import {createOnlineBattle,exactDeployedRankedLineup,scoreOnlineBattle,stepOnline,RANKED_CURRENT_VERSION} from '../dist/online-ranked.mjs';
const names=['Lifethread','Moonhook','Revelation','Exalt'];
test('the Rare tier covers all nine classes without changing its pack odds or fallback rules',()=>{
 const cards=standardOrdinaryPools[2].map(i=>ROSTER[i]);assert.equal(cards.length,9);
 assert.equal(new Set(cards.map(c=>c[2])).size,9);
 assert.equal(battleRarityPool(2).length,5);assert.equal(battleRarityPool(2,true).length,9);
 assert.deepEqual(battleRarityPool(4,true),battleRarityPool(4,false));
 const pulled=Array.from({length:9},(_,i)=>ROSTER[standardPackFateAt(2,(i+.5)/9)][0]);
 assert.equal(new Set(pulled).size,9);assert.ok(names.every(name=>pulled.includes(name)));
 assert.ok(STANDARD_PACK_DROP_PERCENTS[2]>0);
 const lineup=names.map((name,i)=>({id:i+1,name,r:2,lv:9,ascended:false,slot:i%3}));
 const accepted=normalizeSave({...newSave(),owned:lineup,team:[1,2,3]});
 assert.deepEqual(accepted.owned.map(x=>x.klass),['Healer','Knight','Priestess','Templar']);
});
test('Ranked V13 accepts the new Rares, older clients preserve their replay and not-yet-eligible roster',()=>{
 const fresh=names.slice(0,3).map((name,i)=>({id:i+1,name,r:2,lv:30,ascended:false,slot:i}));
 const archived=['Dagger','Song','Testament'].map((name,i)=>({...fresh[i],name}));
 assert.equal(RANKED_CURRENT_VERSION,15);assert.equal(exactDeployedRankedLineup(fresh,12),false);assert.equal(exactDeployedRankedLineup(fresh,13),true);
 const seed=317873003,elo=1100,gear=[[],[],[]],hash=createHash('sha256');
 const b=createOnlineBattle(elo,archived.map(f=>f.name),seed,gear,12,archived);
 assert.deepEqual(b.e.map(f=>f.name),['Testament','Higher','Prayer']);
 let outcome;
 for(let i=0;i<3000&&!outcome;i++){outcome=stepOnline(b,40);hash.update(JSON.stringify(b.actions));}
 assert.equal(outcome,'win');assert.equal(hash.digest('hex'),'cb61bff945ae88bc7064b4d01f35087b0504cbdb7658ff7c187dac68815fa304');
 const gods=fresh.map(f=>f.name),v=createOnlineBattle(elo,gods,seed,gear,13,fresh);
 let result;for(let i=0;i<3000&&!result;i++)result=stepOnline(v,40);
 assert.ok(result);assert.equal(scoreOnlineBattle({elo,gods,seed,gear,lineup:fresh,loadoutVersion:13}).won,result==='win');
});
test('V13 Legendary-tier replays stay bit-for-bit unchanged; V14 uses native Legendaries',()=>{
 const elo=2100,seed=317873003,gear=[[],[],[]];
 const gods=['Dagger','Song','Testament'],lineup=gods.map((name,slot)=>({name,slot,id:slot+1,r:2,lv:30,ascended:false}));
 const b=createOnlineBattle(elo,gods,seed,gear,13,lineup),hash=createHash('sha256');
 assert.deepEqual(b.e.map(f=>[f.name,f.r]),[['Locksmith',5],['Greyblade',4],['Sister',4]]);
 let result;for(let i=0;i<3000&&!result;i++){result=stepOnline(b,40);hash.update(JSON.stringify(b.actions));}
 assert.equal(result,'loss');assert.equal(hash.digest('hex'),'4e809e831bfe5800d7ca9010771b61917344dd3664633425cdb226249b59e49e');
 const available=['Solarshield','Harrow','Aura'];
 const legendary=available.map((name,slot)=>({...lineup[slot],name,r:4}));
 assert.equal(exactDeployedRankedLineup(legendary,13),false);
 assert.equal(exactDeployedRankedLineup(legendary,14),true);
 assert.equal(exactDeployedRankedLineup([{...legendary[0],r:3}],14),false);
 const next=createOnlineBattle(elo,available,seed,gear,14,legendary);
 assert.deepEqual(next.a.filter(f=>!f.twinOf).map(f=>f.name),available);
 for(const foe of next.e.filter(f=>f.r===4))assert.equal(ROSTER.find(row=>row[0]===foe.name)[3],4);
 let played;for(let i=0;i<3000&&!played;i++)played=stepOnline(next,40);
 assert.ok(played);assert.equal(scoreOnlineBattle({elo,gods:available,lineup:legendary,seed,gear,loadoutVersion:14}).won,played==='win');
});
