import test from 'node:test';
import assert from 'node:assert/strict';
import {ROSTER,standardOrdinaryPools,standardPackFateAt} from '../roster.mjs';
import {normalizeSave,catalogFates} from '../engine.mjs';
import {compactPackSave} from '../cloud-state.mjs';
import {abilityDescription} from '../signature-scaling.mjs';
import {therianSignatureTick,memnonRescue} from '../therian-signatures.mjs';
import {createOnlineBattle,stepOnline,exactDeployedRankedLineup,RANKED_CURRENT_VERSION} from '../online-ranked.mjs';
const names=['Griefhound','Shardmaw','Hollowcrown',null,null,null,'Reliquary','Memnon','Nullwake'];
const unit=(name,id,extra={})=>({name,id,cur:1000,hp:1000,atk:100,lv:1,side:0,staggerUntil:0,...extra});
const beast=(name,id,extra)=>unit(name,id,{type:'Therian',therianRules:true,...extra});
test('all nine Standard tiers retain nine Goddesses and a distinct exact 10% native Therian draw slice',()=>{
 for(let r=0;r<9;r++){
  assert.equal(standardOrdinaryPools[r].length,9);
  assert.ok(ROSTER[standardPackFateAt(r,.899999)][4]!=='Therian');
  assert.equal(ROSTER[standardPackFateAt(r,.90)][4],'Therian');
  const card=ROSTER[standardPackFateAt(r,.99)];
  assert.equal(card[3],r);
  if(names[r])assert.equal(card[0],names[r]);
 }
});
test('new cards round-trip in saves and never leak into legacy-ranked contracts',()=>{
 for(const name of names.filter(Boolean)){
  const g=catalogFates().find(x=>x.name===name),entry={name,r:g.r,id:11,slot:0,ascended:false,lv:4};
  const saved=compactPackSave(normalizeSave({owned:[entry],team:[11]}));
  assert.equal(saved.owned[0].name,name);assert.equal(saved.seasonZeroTherianOwned,true);
  assert.equal(saved.seasonZeroTherianSaveVersion,1);
  assert.equal(exactDeployedRankedLineup([entry],22),false);
  assert.equal(exactDeployedRankedLineup([entry],RANKED_CURRENT_VERSION),true);
 }
});
test('every numeric portion of the three Therian signatures scales with level',()=>{
 for(const name of names.filter(Boolean)){
  const copy=abilityDescription({name,lv:1});
  if(!['Reliquary','Nullwake','Memnon'].includes(name)){assert.equal(copy,null);continue;}
  const max=abilityDescription({name,lv:99});
  assert.ok(copy.parts.some(p=>p.scales));
  copy.parts.forEach((p,i)=>{if(p.scales)assert.notEqual(p.text,max.parts[i].text);});
 }
});
test('Cryptward shields the lowest health ally without stacking; Dead Air hits the strongest valid enemy',()=>{
 const r=beast('Reliquary',1),n=beast('Nullwake',2),a=unit('Ivory',3,{cur:200}),e=unit('Sister',4,{side:1,atk:250}),f=unit('Faith',5,{side:1,atk:310,untargetable:true});
 const b={timeMs:8999,signatureScaling:true,a:[r,n,a],e:[e,f]},out=[];
 const hooks={emit:(_,kind,from,to,value)=>out.push([kind,from.id,to.id,value]),targetable:x=>!x.untargetable,damage:(x,y,d)=>{y.cur-=d;return y;}};
 therianSignatureTick(b,hooks);assert.deepEqual(out,[]);
 b.timeMs=9000;therianSignatureTick(b,hooks);assert.equal(a.celestialShield,180);
 b.timeMs=11000;therianSignatureTick(b,hooks);assert.equal(e.cur,958);assert.equal(e.staggerUntil,12400);assert.equal(f.cur,1000);
 b.timeMs=18000;therianSignatureTick(b,hooks);assert.equal(a.celestialShield,180);
});
test('Memnon cannot save himself and spends a single rescue for another ally',()=>{
 const m=beast('Memnon',1),a=unit('Ivory',2,{cur:42}),b={a:[m,a],e:[],signatureScaling:true};
 assert.equal(memnonRescue(b,m),null);
 assert.equal(memnonRescue(b,a).restored,318);assert.equal(a.cur,360);
 assert.equal(memnonRescue(b,a),null);
});
test('Ranked simulation recognizes an actual native Therian and applies Cryptward',()=>{
 const lineup=[{name:'Reliquary',id:1,r:6,slot:0,ascended:false,lv:50},{name:'Rosary',id:2,r:0,slot:1,ascended:false,lv:99}];
 const b=createOnlineBattle(1600,lineup.map(x=>x.name),101,[[],[]],RANKED_CURRENT_VERSION,lineup);
 assert.equal(b.therianSignatures,true);
 for(let i=0;i<240;i++){stepOnline(b,40);if(b.actions.some(x=>x.kind==='therian-cryptward'))break;}
 assert.ok(b.actions.some(x=>x.kind==='therian-cryptward'));
});

test('only an original Memnon survives until the last real ally; legacy version remains unaltered',async()=>{
 const {memnonNeedsLastStand}=await import('../therian-signatures.mjs');
 const first=beast('Memnon',1,{cur:0}),second=beast('Memnon',2),ally=unit('Ivory',3);
 const b={a:[first,second,ally],e:[],memnonLastStand:true};
 assert.equal(memnonNeedsLastStand(b,first),true);
 first.cur=1;second.cur=0;assert.equal(memnonNeedsLastStand(b,second),false);
 ally.cur=0;assert.equal(memnonNeedsLastStand(b,first),false);
 ally.cur=100;ally.tempKind='parallel';assert.equal(memnonNeedsLastStand(b,first),false);
 ally.tempKind=null;ally.originalSide=1;assert.equal(memnonNeedsLastStand(b,first),false);
 ally.originalSide=0;first.coffinSealed=true;assert.equal(memnonNeedsLastStand(b,first),false);
 const lineup=[{name:'Memnon',r:7,id:1,slot:0,ascended:false,lv:1}];
 assert.equal(createOnlineBattle(500,['Memnon'],55,[[]],23,lineup).memnonLastStand,false);
 assert.equal(createOnlineBattle(500,['Memnon'],55,[[]],RANKED_CURRENT_VERSION,lineup).memnonLastStand,true);
});

test('v24 live combat holds Memnon at 1 HP, but lets him fall after the last ally',()=>{
 const lineup=[{name:'Memnon',id:1,r:7,slot:1,ascended:false,lv:1},{name:'Rosary',id:2,r:0,slot:0,ascended:false,lv:1}];
 const b=createOnlineBattle(5000,lineup.map(f=>f.name),17,[[],[]],24,lineup);
 const memnon=b.a.find(f=>f.name==='Memnon'),ally=b.a.find(f=>f.name==='Rosary');
 memnon.hp=memnon.cur=10;memnon.atk=0;memnon.x=50;memnon.y=50;
 ally.x=5;ally.y=95;ally.atk=0;ally.hp=ally.cur=1000000;ally.nextActAt=1e6;
 b.e=b.e.slice(0,1);
 Object.assign(b.e[0],{x:50,y:50,atk:50000,cur:1000000,hp:1000000,readyAt:0,nextActAt:0});
 let saw=false;
 for(let i=0;i<380&&!saw;i++){stepOnline(b,40);saw=b.actions.some(x=>x.kind==='therian-last-to-fall');}
 assert.equal(saw,true);assert.equal(memnon.cur,1);assert.ok(ally.cur>0);
 ally.cur=0;
 let status;
 for(let i=0;i<380&&!status;i++)status=stepOnline(b,40);
 assert.equal(status,'loss');assert.equal(memnon.cur,0);
});

test('Ender’s explicit execution can still kill Memnon before his last ally',async()=>{
 const {startSpatial,stepSpatial}=await import('../spatial.mjs');
 const create=(name,id,hp)=>({...catalogFates().find(x=>x.name===name),id,hp,cur:hp,atk:1});
 const memnon=create('Memnon',1,2000),ally=create('Rosary',2,1000),ender=create('Ender',3,1000);
 const b=startSpatial({a:[memnon,ally],e:[ender],done:false,infAllowed:true,therianCombat:true,memnonLastStand:true,signatureScaling:true},()=>.25);
 for(const f of b.a.concat(b.e))f.nextActAt=1e6;
 b.timeMs=50000;
 stepSpatial(b,40);
 assert.ok(b.actions.some(x=>x.kind==='infinite-ender'&&x.to===memnon.id));
 assert.equal(memnon.cur,0);
 assert.ok(ally.cur>0);
});
