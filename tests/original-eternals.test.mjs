import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ROSTER,standardOrdinaryPools,standardPackFateAt,isOriginalEternal,battleRarityPool} from '../roster.mjs';
import {newSave,normalizeSave,STANDARD_PACK_DROP_PERCENTS} from '../engine.mjs';
import {compactPackSave} from '../cloud-state.mjs';
import {abilityDescription} from '../signature-scaling.mjs';
import {createOnlineBattle,exactDeployedRankedLineup,RANKED_CURRENT_VERSION,scoreOnlineBattle} from '../online-ranked.mjs';
import {startSpatial,stepSpatial} from '../spatial.mjs';
import {eternalStart,eternalTick,eternalDeath,eternalFatal,eternalShareDamage,eternalShareHeal,rewindBoost} from '../original-eternals.mjs';
import {rewindFrame,applyRewind} from '../original-eternal-rewind.mjs';
const names=['Ambition','Influence','Relica','Rebefore','Siphon','Epiphany','Source','Space','Ion'];
const mk=(name,id,side,add={})=>({name,id,side,r:7,lv:1,hp:1000,cur:1000,atk:100,heal:50,x:id*6,y:30,ward:0,klass:'Warrior',role:'Warrior',items:[],itemCopies:[],...add});
const events=()=>{const out=[];return {out,emit:(b,kind,f,t,n)=>out.push({kind,f:f.id,t:t.id,n}),place:(f,i,side,x,y)=>Object.assign(f,{side,x,y}),death:()=>{},random:()=>.12,heal:(b,a,f,n)=>{const got=Math.min(f.hp-f.cur,n);f.cur+=got;return got;}};};
const world=(a,e)=>({originalEternals:true,fullGoddessScaling:true,timeMs:0,a,e,zones:[],actions:[]});
test('nine exact Eternal portraits, drop odds unchanged, old owners and Legendary pools still resolve',()=>{
 assert.deepEqual(standardOrdinaryPools[7].map(i=>ROSTER[i][0]),names);
 assert.equal(STANDARD_PACK_DROP_PERCENTS[7],.00000001);
 assert.equal(battleRarityPool(7,true,true).length,9);
 assert.equal(battleRarityPool(7,true,true).some(i=>isOriginalEternal(ROSTER[i][0])),false);
 assert.deepEqual(Array.from({length:9},(_,i)=>ROSTER[standardPackFateAt(7,(i+.5)/10)][0]),names);
 for(const name of names){
  assert.equal(fs.readFileSync(new URL('../assets/fates/'+name.toLowerCase()+'-eternal.webp',import.meta.url)).toString('ascii',8,12),'WEBP');
  const one=abilityDescription({name,r:7,lv:1}),max=abilityDescription({name,r:7,lv:99});
  assert.ok(one.title);
  one.parts.forEach((p,i)=>{if(p.scales)assert.notEqual(p.text,max.parts[i].text);});
 }
 const state=normalizeSave({...newSave(),owned:[{name:'Everwake',id:1,r:7,lv:88},{name:'Rebefore',id:2,r:7,lv:96},{name:'Rebefore',id:3,r:2,lv:3}],team:[1,2]});
 assert.deepEqual(state.owned.map(f=>[f.name,f.id,f.lv]),[['Everwake',1,88],['Rebefore',2,96]]);
 assert.equal(compactPackSave(state).originalEternalOwned,true);
});
test('Ambition buffs the squad, Influence takes opposing turns in sequence',()=>{
 const h=events(),a=mk('Ambition',1,0),ally=mk('Influence',2,0),foes=[mk('Ivory',3,1),mk('Faith',4,1),mk('Prayer',5,1)];
 const b=world([a,ally],foes);eternalStart(b,h.emit);
 assert.equal(a.hp,2000);assert.equal(a.eternalRate,11);assert.equal(a.eternalMove,11);
 assert.equal(b.e.length,1);assert.equal(b.a.length,4);
 b.e[0].cur=0;eternalDeath(b,b.e[0],a,h.emit,h.death);
 assert.equal(b.e.filter(f=>f.cur).length,1);
 assert.ok(h.out.some(x=>x.kind==='eternal-release'));
});
test('Rebefore restores time, keeps the ledger, and cannot rewind herself',()=>{
 const h=events(),a=mk('Rebefore',1,0),friend=mk('Sister',2,0),foe=mk('Crimson',3,1);
 const b=world([a,friend],[foe]);b.infReplacement=()=>null;b.highHooks={emit:h.emit};
 eternalStart(b,h.emit);rewindFrame(b,true);b.timeMs=5400;
 friend.cur=0;assert.equal(eternalFatal(b,friend,{cur:800,bonusHp:0,celestialShield:0},h.emit),true);
 assert.equal(applyRewind(b,rewindBoost,h.emit),true);
 assert.equal(b.timeMs,400);assert.equal(b.a[1].hp,2000);assert.equal(typeof b.infReplacement,'function');
 assert.equal(b.rewindState.uses.get(1),1);
 b.a[0].cur=0;assert.equal(eternalFatal(b,b.a[0],{cur:1},h.emit),false);
});
test('Source, Siphon, Relica and Ion expose their combat effects without changing inventory',()=>{
 const h=events(),src=mk('Source',1,0),s=mk('Siphon',2,0),rel=mk('Relica',3,0),ion=mk('Ion',4,0);
 const foo=mk('Everwake',5,1),bar=mk('Afterlight',6,1);
 const b=world([src,s,rel,ion],[foo,bar]);eternalStart(b,h.emit);b.timeMs=1000;
 eternalTick(b,h);
 assert.ok(src.bonusHp>0);assert.equal(foo.hp,950);assert.equal(src.itemCopies[0].lv,99);assert.equal(src.itemCopies[0].r,7);
 assert.deepEqual(eternalShareDamage(b,foo,111).map(([_,n])=>n),[56,55]);
 s.cur=0;assert.ok(eternalFatal(b,s,{cur:100},h.emit));
 src.cur=0;eternalDeath(b,src,foo,h.emit,h.death);s.cur=0;assert.equal(eternalFatal(b,s,{cur:100},h.emit),false);
 ion.cur=0;eternalDeath(b,ion,foo,h.emit,h.death);assert.equal(foo.cur,0);
});
test('Space and Epiphany convert separate targets and Astral copies fight',()=>{
 const h=events(),space=mk('Space',1,0),epi=mk('Epiphany',2,0),near=mk('Sister',3,1),low=mk('Faith',4,1,{x:80,cur:200});
 const b=world([space,epi],[near,low]);eternalStart(b,h.emit);eternalTick(b,h);
 assert.equal(b.e.filter(f=>f.cur>0).length,0);
 assert.equal(b.a.filter(f=>f.tempKind==='eternal-astral'&&f.cur===1000).length,2);
});
test('V22 accepts true Eternals and deterministic battles finish including lethal Rebefore matches',()=>{
 assert.ok(RANKED_CURRENT_VERSION>=22);
 for(const name of names){
  const gods=[name,'Greyblade'],lineup=gods.map((name,i)=>({name,id:i+1,r:i?0:7,lv:1,ascended:false,slot:i}));
  assert.equal(exactDeployedRankedLineup(lineup,21),false);assert.equal(exactDeployedRankedLineup(lineup,22),true);
  assert.throws(()=>createOnlineBattle(1200,gods,818,[[],[]],21,lineup));
  const result=scoreOnlineBattle({gods,lineup,seed:818,gear:[[],[]],elo:1200,loadoutVersion:22});
  assert.equal(typeof result.won,'boolean',name);
 }
 const b=startSpatial({a:[mk('Rebefore',1,0),mk('Sister',2,0,{hp:1,cur:1})],e:[mk('Greyblade',3,1,{atk:50000})],originalEternals:true,highSignatures:true},()=>.5);
 let status=null;for(let i=0;i<2700&&!status;i++)status=stepSpatial(b,40);
 assert.ok(status);assert.ok(b.eternalRealTime>=0);
});
