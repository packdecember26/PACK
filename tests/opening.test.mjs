import {testCharterCrew} from './charter-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,normalizeSave,team,starterAvailable,openPacks,createBattle,battleRound,train,CHARTER,roll} from '../engine.mjs';
import {equipStarship} from '../fleet.mjs';
const low=()=>0;
const play=(s,b)=>{for(let i=0;i<210&&!b.done;i++)battleRound(s,b);assert.ok(b.done);return b;};
test('original local saves keep progress and do not receive a second starter',()=>{
 const legacy={units:376,xp:45,level:3,owned:[{id:7,name:'Sister',r:1}],team:[7],seq:9,wins:11};
 const s=normalizeSave(legacy);
 assert.deepEqual([s.units,s.xp,s.level,s.seq,s.wins,s.team[0]],[376,45,3,9,11,7]);
 assert.equal(s.owned[0].hp,150);
 assert.equal(starterAvailable(s),false);
 assert.equal(openPacks(s,3,true,low),null);
});
test('free starter deploys three fixed Fates and Standard odds stay unchanged',()=>{
 const s=newSave();assert.deepEqual(openPacks(s,3,true,low).map(x=>x.role),['Tank','Damage','Support']);
 assert.deepEqual(team(s).map(x=>x.id),[1,2,3]);assert.equal(s.units,5000);
 assert.equal(openPacks(s,3,true,low),null);
 for(const [rng,expected] of [[0,0],[.66,1],[.89,2],[.985,3],[.997,4]])assert.equal(roll(()=>rng),expected);
 assert.equal(openPacks(s,3,false,low),null);assert.equal(s.units,5000);
});
test('a Common Charter crew can clear every contract without Battle Fates',()=>{
 const s=newSave();testCharterCrew(s);
 assert.equal(createBattle(s,1),null);
 for(let i=0;i<CHARTER.length;i++){
  if(s.fleet.activeHull===null)assert.ok(equipStarship(s.fleet,1));
  const b=play(s,createBattle(s,i,()=>.4));assert.equal(b.won,true);assert.equal(s.cleared,i+1);
  assert.equal(b.reward,CHARTER[i].reward);
  const units=s.units;assert.equal(battleRound(s,b),false);assert.equal(s.units,units);
 }
 if(s.fleet.activeHull===null)assert.ok(equipStarship(s.fleet,1));
 const replay=play(s,createBattle(s,0,()=>.4));assert.equal(replay.reward,85);assert.equal(s.cleared,CHARTER.length);
 assert.equal(normalizeSave(JSON.parse(JSON.stringify(s))).cleared,CHARTER.length);
});

test('archived rarities use their named pools and older pulls keep identity, level and rarity',()=>{
 const names=[['Sister','Mercenary','Crimson','Greyblade','Eclipse','Chapel','Faith','Rosary','Ivory'],['Silence','Nocturne','Staroath','Prayer','Lightspider','Prophetess','Higher','Norsword','Protection'],['Dagger','Testament','Song','Deuces','Sanctuary','Lifethread','Moonhook','Revelation','Exalt'],['Sender','Castle','Angel','Timer','Heartfelt','Fortress','Organ','Holyreaper','Dancer','Darksilver','Voidhunter','Bloodcarver','Starbeast'],['Sister','Mercenary','Crimson','Greyblade','Eclipse','Chapel','Faith','Rosary','Ivory','Darktitan','Blackregent','Starghost','Triumph']];
 for(const [v,tier] of [[.4,0],[.7,1],[.92,2],[.985,3],[.999,4]]){
  const s=newSave();const f=openPacks(s,1,false,()=>v)[0];assert.equal(f.r,tier);assert.ok(names[tier].includes(f.name));
 }
 const old=normalizeSave({units:77,xp:14,level:3,wins:2,owned:[{id:9,name:'Prayer',r:4,lv:3}],team:[9],seq:9});
 assert.deepEqual([old.units,old.level,old.owned[0].id,old.owned[0].name,old.owned[0].r,old.owned[0].lv,old.team[0]],[77,3,9,'Prayer',4,3,9]);
});

test('3× opening speed preserves each pending event and its order mid-reveal',async()=>{
 const {createOpeningPlayback}=await import('../opening.mjs');
 let clock=0,id=0;const scheduled=new Map(),seen=[];
 const playback=createOpeningPlayback([{at:100,kind:'rip'},{at:300,kind:'flip'},{at:360,kind:'reveal'},{at:600,kind:'done'}],({kind})=>seen.push([kind,clock]),{
  now:()=>clock,schedule:(fn,ms)=>{scheduled.set(++id,[clock+ms,fn]);return id;},cancel:key=>scheduled.delete(key)
 });
 const go=until=>{
  for(;;){
   const next=[...scheduled].sort((a,b)=>a[1][0]-b[1][0])[0];
   if(!next||next[1][0]>until){clock=until;return;}
   scheduled.delete(next[0]);clock=next[1][0];next[1][1]();
  }
 };
 go(150);assert.deepEqual(seen,[['rip',100]]);assert.equal(playback.speedUp(),true);
 assert.equal(playback.speedUp(),false);
 go(450);assert.deepEqual(seen,[['rip',100],['flip',200],['reveal',220],['done',300]]);
 assert.equal(scheduled.size,0);
});

test('animations are sped up in place once and newly spawned effects inherit speed',async()=>{
 const {accelerateOpeningAnimations}=await import('../opening.mjs');
 const rates=[],first={updatePlaybackRate:rate=>rates.push(rate)},scene={getAnimations:()=>[first]};
 const seen=new WeakSet();accelerateOpeningAnimations(scene,seen);
 const second={playbackRate:1};scene.getAnimations=()=>[first,second];
 accelerateOpeningAnimations(scene,seen);
 assert.deepEqual(rates,[3]);assert.equal(second.playbackRate,3);
});
