import test from 'node:test';
import assert from 'node:assert/strict';
import {ROSTER} from '../roster.mjs';
import {abilityDescription} from '../signature-scaling.mjs';
import {NEW_SIGNATURES,highSignatureHit,highSignatureTick,highSignatureDeath,highSignatureRescue} from '../high-signatures.mjs';
import {RANKED_CURRENT_VERSION,createOnlineBattle,stepOnline} from '../online-ranked.mjs';
import {startSpatial,stepSpatial} from '../spatial.mjs';
const unit=(name,side=0,extra={})=>({id:side?4:1,name,side,hp:1000,cur:1000,atk:100,lv:1,ward:1000,...extra});
const world=(source,friend=unit('Sister',0,{id:2,cur:500}),enemy=unit('Mercenary',1))=>
 ({highSignatures:true,fullGoddessScaling:true,timeMs:0,a:[source,friend],e:[enemy]});
function hooks(){
 const out=[];
 return {out,emit:(_b,kind,from,to,value)=>out.push([kind,from.id,to.id,value]),
  heal:(_b,_from,to,n)=>{const gained=Math.min(to.hp-to.cur,n);to.cur+=gained;return gained;},healBlocked:()=>false,
  damage:(from,to,n,kind)=>{out.push([kind,from.id,to.id,n]);to.cur-=n;return to;},targetable:()=>true};
}
test('every native Mythic and above has a signature; all 11 new descriptions scale every value',()=>{
 const roster=ROSTER.filter(([_name,_slug,_klass,r])=>r>=5);
 assert.equal(roster.length,37);
 assert.equal(Object.keys(NEW_SIGNATURES).length,11);
 for(const [name,,,,] of roster)assert.ok(abilityDescription({name}),name);
 for(const name of Object.keys(NEW_SIGNATURES)){
  const a=abilityDescription({name,lv:1}),b=abilityDescription({name,lv:99});
  assert.ok(a.title);assert.ok(a.parts.some(p=>p.scales),name);
  for(const [i,p] of a.parts.entries())if(p.scales)assert.notEqual(p.text,b.parts[i].text,name);
 }
 assert.equal(abilityDescription({name:'Aura'}),null);
});
test('Whisper heals another ally and String strikes again, both respect internal cooldown',()=>{
 const h=hooks(),w=world(unit('Whisper'));
 highSignatureHit(w,w.a[0],w.e[0],10,h);highSignatureHit(w,w.a[0],w.e[0],10,h);
 assert.equal(w.a[1].cur,620);assert.equal(w.a[0].highSignatureAt,6000);
 const s=world(unit('String'));
 highSignatureHit(s,s.a[0],s.e[0],10,h);highSignatureHit(s,s.a[0],s.e[0],10,h);
 assert.equal(s.e[0].cur,935);assert.equal(s.a[0].highSignatureAt,5000);
});
test('all nine Eternals trigger their actual effect, with living/once-only guards',()=>{
 for(const name of ['Everwake','Last Silence','Stillhour','Final Dawn','Endsong','First Breath']){
  const h=hooks(),b=world(unit(name));const e=b.e[0];const a=b.a[1];
  if(name==='Everwake')highSignatureTick(b,h,true);
  else {b.timeMs=10000;highSignatureTick(b,h);}
  assert.ok(h.out.length,name);
  switch(name){
   case 'Everwake':assert.equal(a.celestialShield,450);break;
   case 'Last Silence':assert.equal(e.cur,760);assert.equal(e.sacrilegeUntil,13000);break;
   case 'Stillhour':assert.equal(e.staggerUntil,12000);break;
   case 'Final Dawn':assert.equal(e.cur,850);break;
   case 'Endsong':assert.equal(e.ward,250);assert.equal(e.cur,905);break;
   case 'First Breath':assert.equal(a.cur,980);break;
  }
 }
 const h=hooks(),b=world(unit('Afterlight',0,{cur:200}),unit('Sister',0,{cur:0,id:2}));
 highSignatureDeath(b,b.a[1],h);assert.equal(b.a[0].cur,900);
 const d=world(unit('Deathless'),unit('Nevernight',0,{cur:0,id:2}));
 assert.equal(highSignatureRescue(d,d.a[1]).hp,850);d.a[1].highRescueUsed=true;
 assert.equal(highSignatureRescue(d,d.a[1]).hp,700);d.a[0].highRescueUsed=true;
 assert.equal(highSignatureRescue(d,d.a[1]),null);
});
test('version 17 enables the signatures, never changes a version 16 battle',()=>{
 const lineup=[{id:1,name:'Everwake',r:7,lv:1,slot:0,ascended:false}];
 const make=version=>createOnlineBattle(500,['Everwake'],4321,[[]],version,lineup);
 assert.equal(RANKED_CURRENT_VERSION,17);
 const old=make(16),fresh=make(17);
 assert.equal(old.highSignatures,false);assert.equal(old.a[0].celestialShield??0,0);
 assert.equal(fresh.highSignatures,true);assert.ok(fresh.a[0].celestialShield>0);
 for(const b of [old,fresh]){
  let result;
  for(let turn=0;turn<2500&&!result;turn++)result=stepOnline(b,40);
  assert.ok(result);
 }
});
test('spatial battle emits the new final-dawn action; nevernight actually survives lethal hits once',()=>{
 const f=(name,id,stats)=>({name,id,klass:'Warrior',r:7,lv:1,hp:100000,cur:100000,atk:30,...stats});
 const game=startSpatial({a:[f('Final Dawn',1,{})],e:[f('Greyblade',-1,{})],highSignatures:true,fullGoddessScaling:true},()=>0.5);
 let fired=false;
 for(let i=0;i<200&&!fired;i++){stepSpatial(game,100);fired=game.actions.some(a=>a.kind==='dawn-sunrise');}assert.ok(fired);
 const rescue=startSpatial({a:[f('Nevernight',1,{hp:50,cur:50,atk:1})],e:[f('Greyblade',-1,{atk:1000})],highSignatures:true,fullGoddessScaling:true},()=>0.5);
 let count=0;
 for(let i=0;i<200;i++){const result=stepSpatial(rescue,100);count+=rescue.actions.filter(a=>a.kind==='eternal-rescue').length;if(result)break;}
 assert.equal(count,1);assert.equal(rescue.a[0].cur,0);
});
