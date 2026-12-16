import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {abilityDescription} from '../dist/signature-scaling.mjs';
import {goddessNumber} from '../dist/ability-values.mjs';
import {startSpatial,stepSpatial} from '../dist/spatial.mjs';
import {tearDamage} from '../dist/celestial-fates.mjs';
import {infiniteDeath,infiniteExpire,infiniteVulnerability} from '../dist/infinite-signatures.mjs';
import {createOnlineBattle,stepOnline,scoreOnlineBattle} from '../dist/online-ranked.mjs';
const card=(name,id,lv=1)=>({name,id,lv,r:5,klass:'Warrior',role:'Damage',hp:1000,cur:1000,atk:100,heal:50});
const start=(a,e,extra={})=>startSpatial({a,e,signatureScaling:true,fullGoddessScaling:true,...extra},()=>.5);
const num=(name,lv)=>abilityDescription({name,lv}).parts.filter(p=>p.scales).map(p=>p.text);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`);
test('all 25 active goddess signatures improve every displayed value by max level',()=>{
 const names='Ring Shatter Undead Locksmith Rime Homeward Silk Splitter Tome Fade Hex Divinity Frontline Moonlife Soulsword Horizon Sunder Reality Parallel Endline Atmost Player Seer Ender Every'.split(' ');
 for(const name of names){
  const start=num(name,1),max=num(name,99);assert.ok(start.length,name);
  assert.equal(start.length,max.length,name);start.forEach((text,i)=>assert.notEqual(text,max[i],name+' '+text));
 }
 assert.deepEqual(num('Rime',99),['4.75s','2','78.75%','0.788s']);
 assert.equal(goddessNumber({fullGoddessScaling:true},{lv:99,type:'Therian'},.5),.5);
 assert.equal(goddessNumber({fullGoddessScaling:true},{lv:99,crewRole:'Medic'},.5),.5);
});
test('opening quantities, cooldowns, tear penalties, and countdown match high-level card copy',()=>{
 const home=card('Homeward',1,99),tome=card('Tome',2,99),split=card('Splitter',3,99);
 const e=[card('A',-1),card('B',-2),card('C',-3)];
 const b=start([home,tome,split],e);
 assert.equal(b.projectiles.filter(shot=>shot.action.opening).length,4);
 assert.equal(home.mythicNextAt,3800);
 assert.equal(b.tomeLocks.length,2);assert.equal(new Set(b.tomeLocks.map(l=>l.target.id)).size,2);
 const tear=b.zones.find(z=>z.kind==='celestial-tear');assert.equal(tear.until,10500);
 Object.assign(e[0],{x:50,y:50});near(tearDamage(b,e[0]),.475);
 const end=card('Endline',1,99),foe=card('Enemy',-1),timer=start([end],[foe]);
 end.nextActAt=foe.nextActAt=99999;timer.timeMs=75960;
 assert.equal(stepSpatial(timer,40),'win');
});
test('Atmost restores exact full stats across field entry, exit and expiration',()=>{
 const a=card('Atmost',1,99),e=card('Enemy',-1),b=start([a],[e]);b.timeMs=1;
 Object.assign(e,{x:a.x,y:a.y});infiniteExpire(b);near(e.hp,475);near(e.atk,47.5);
 Object.assign(e,{x:0,y:0});infiniteExpire(b);near(e.hp,1000);near(e.atk,100);
 Object.assign(e,{x:a.x,y:a.y});b.timeMs=40000;infiniteExpire(b);near(e.hp,475);
 b.timeMs=42000;infiniteExpire(b);near(e.hp,1000);near(e.atk,100);
});
test('Reality enters and exits Atmost without compounding or losing stats',()=>{
 const reality=card('Reality',1,99),atmost=card('Atmost',2,99),foe=card('Enemy',-1);
 const b=start([reality,atmost],[foe],{infReplacement:x=>({...card('New',x.id),hp:2000,atk:200})});
 for(const f of [...b.a,...b.e])Object.assign(f,{nextActAt:99999,rootUntil:99999});
 b.timeMs=18960;Object.assign(foe,{x:atmost.x,y:atmost.y});stepSpatial(b,40);
 assert.equal(foe.name,'New');near(foe.hp,2000*.79*.475);
 foe.x=0;foe.y=0;b.timeMs=29460;stepSpatial(b,40);
 assert.equal(foe.name,'Enemy');near(foe.hp,1000);near(foe.atk,100);
});
test('Every scales the capture count without recruiting already converted targets; Ender scales vulnerability',()=>{
 const every=card('Every',1,99),ally=card('Ally',2),ender=card('Ender',3,99);
 const e=[card('A',-1),card('B',-2),card('C',-3)],b=start([every,ally,ender],e);
 b.timeMs=25000;near(infiniteVulnerability(b,e[0]),1.525);
 ally.cur=0;infiniteDeath(b,ally,e[0],{emit(){},random:()=>.3});
 assert.equal(b.infCharmQueue.length,3);assert.equal(new Set(b.infCharmQueue.map(q=>q.target.id)).size,3);
});
test('archived Ranked V11 action history is byte-identical; V12 scoring matches on the same lineup',()=>{
 const gods=['Silk','Tome','Seer'];
 const lineup=gods.map((name,i)=>({id:i+1,name,r:[5,6,8][i],lv:80,ascended:false,slot:i}));
 const data={elo:2800,gods,seed:317873003,gear:[[],[],[]],lineup};
 const b=createOnlineBattle(data.elo,gods,data.seed,data.gear,11,lineup),h=createHash('sha256');
 let outcome;for(let i=0;i<3000&&!outcome;i++){outcome=stepOnline(b,40);h.update(JSON.stringify(b.actions));}
 assert.equal(outcome,'loss');assert.equal(h.digest('hex'),'e47e58c45142c8ab50c826de0e9170014a49dd2d56a71be44b50779a9e995675');
 const newBattle=createOnlineBattle(data.elo,gods,data.seed,data.gear,12,lineup);
 assert.equal(newBattle.fullGoddessScaling,true);assert.equal(newBattle.tomeLocks.length,2);
 for(let i=0,outcome=null;i<3000;i++){
  outcome=stepOnline(newBattle,40);if(!outcome)continue;
  assert.equal(scoreOnlineBattle({...data,loadoutVersion:12}).won,outcome==='win');return;
 }
 assert.fail('V12 match never settled');
});
