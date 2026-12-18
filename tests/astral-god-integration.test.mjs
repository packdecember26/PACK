import test from 'node:test';
import assert from 'node:assert/strict';
import {CELESTIAL_GOD_ITEMS,ETERNAL_GOD_ITEMS,ASTRAL_GOD_ITEMS,astralGodValues} from '../astral-god-items.mjs';
import {ITEMS,itemDescriptionParts} from '../items.mjs';
import {newSave,normalizeSave} from '../engine.mjs';
import {merchantStock,MERCHANT_HOUR_MS,buyMerchantOffer} from '../merchant.mjs';
import {compactPackSave} from '../cloud-state.mjs';
import {onlineGearSnapshot,createOnlineBattle,scoreOnlineBattle} from '../online-ranked.mjs';
import {astralStart,astralHeal,astralDeath,astralTick} from '../astral-god-effects.mjs';
const copy=(slug,lv=1,r=6)=>({slug,lv,r});
const f=(id,side,items=[],more={})=>({id,side,cur:1000,hp:1000,atk:100,x:id*2,ward:0,bonusHp:0,items,itemCopies:items.map(x=>copy(x)),...more});
const emit=()=>{};
const heal=(b,f,e,n)=>{const gain=Math.max(0,Math.min(n,e.hp-e.cur));e.cur+=gain;return gain;};
const options=(damage=()=>{})=>({emit,heal,damage,targetable:e=>!e.hidden,distance:(a,b)=>Math.abs(a.x-b.x)});
test('all eight valid item rarities have nine native cards and all upper-tier numbers scale',()=>{
 assert.equal(new Set(ITEMS.map(x=>x.id)).size,ITEMS.length);
 for(let r=0;r<=7;r++)assert.equal(ITEMS.filter(x=>(x.r??0)===r).length,9,String(r));
 assert.equal(CELESTIAL_GOD_ITEMS.length,9);assert.equal(ETERNAL_GOD_ITEMS.length,9);
 for(const {id,r} of ASTRAL_GOD_ITEMS){
  const parts=itemDescriptionParts(copy(id,1,r)).filter(x=>/^\d/.test(x.text));
  assert.ok(parts.length>0&&parts.every(x=>x.scales),id);
  for(const [k,base] of Object.entries(astralGodValues(copy(id,1,r)))){
   const high=astralGodValues(copy(id,99,r))[k];assert.ok(['cooldown','delay'].includes(k)?high<base:high>base,id+':'+k);
  }
 }
});
test('Astral shelves rotate all 18, without stealing prior shelves, and purchases persist',()=>{
 const state=newSave();state.units=200000;const got=new Map();
 for(let h=0;h<540;h++){
  const now=h*MERCHANT_HOUR_MS,third=merchantStock(state,now).god[2];
  if(third.card.r>=6)got.set(third.card.id,{offer:third,now});
  if(h%5===0)assert.equal(third.card.r,3);
  if(h%15===7)assert.equal(third.card.r,4);
  if(h%30===13)assert.equal(third.card.r,5);
 }
 assert.deepEqual(new Set(got.keys()),new Set(ASTRAL_GOD_ITEMS.map(x=>x.id)));
 for(const [id,r,cost] of [['twin-lunar-spindle',6,30000],['unwritten-reliquary',7,60000]]){
  const {offer,now}=got.get(id);
  const transaction=buyMerchantOffer(state,offer.id,'units',{now});
  assert.equal(transaction.card.r,r);assert.equal(offer.unitCost,cost);
 }
 const saved=compactPackSave(state);
 assert.ok(saved.astralRelicOwned);
 assert.deepEqual(normalizeSave(saved).itemInventory.map(c=>c.r),[6,7]);
});
test('V21 uses genuine Ascension-tier gear without changing versions 19 or 20',()=>{
 const gods=['Greyblade','Ivory'],lineup=gods.map((name,i)=>({id:i+1,name,r:7,slot:i,lv:99,ascended:true}));
 const gear=[[copy('twin-lunar-spindle')],[]];
 assert.equal(onlineGearSnapshot(gods,gear,20)[0].length,0);
 assert.equal(onlineGearSnapshot(gods,[[copy('unwritten-reliquary',1,6)],[]],21)[0].length,0);
 assert.ok(createOnlineBattle(1200,gods,1234,gear,21,lineup).a.some(a=>a.ward>0));
 assert.ok(!createOnlineBattle(1200,gods,1234,gear,20,lineup).a.some(a=>a.ward>0));
 for(const loadoutVersion of [19,20]){
  const inputs={elo:1200,gods,seed:918,lineup,loadoutVersion};
  assert.deepEqual(scoreOnlineBattle({...inputs,gear}),scoreOnlineBattle({...inputs,gear:[[],[]]}));
 }
});
test('Celestial sustain transfers heal, armor, wait, and protects cooldowns',()=>{
 const a=f(1,0,['northstar-compass','moon-of-glass','eclipse-tripod','chalice-of-orbit','sky-sextant','twin-lunar-spindle']);
 const b=f(2,0,['pearl-crescent'],{hp:900,cur:340,rootUntil:13000,nextActAt:15000});
 const c=f(3,0,[],{hp:1100,cur:780});
 const e=f(4,1,[],{ward:500});
 const state={a:[a,b,c],e:[e],timeMs:12000,astralGodItems:true};
 astralStart(state,emit);assert.equal(b.ward,270);assert.equal(c.bonusHp,253);
 astralTick(state,options());
 assert.equal(b.cur,502);assert.equal(b.rootUntil,12000);assert.equal(b.nextActAt,13860);assert.ok(e.disarmUntil>12000);assert.equal(e.ward,380);assert.equal(a.ward,120);
 astralHeal(state,a,b,162,options());assert.ok(c.ward>0);
 const before=b.nextActAt;b.cur=400;
 astralHeal(state,a,b,100,options());assert.ok(b.nextActAt<before);
 const after=b.nextActAt;astralHeal(state,a,b,100,options());assert.equal(b.nextActAt,after);
});
test('Eternal relics spend actual resources, do not chain heal, and do not double-strike one target',()=>{
 const a=f(1,0,['last-hourglass','fracture-stone','deathless-bell','unwritten-reliquary','teardrop-of-dawn','thorns-of-absence'],{cur:150,ward:100,bonusHp:300,nextActAt:15000,staggerUntil:11000});
 const b=f(2,0,['ungiven-universe'],{cur:200}),c=f(3,0,[],{cur:200});
 const e=f(4,1,[],{ward:500,atk:150});
 const calls=[];
 const state={a:[a,b,c],e:[e],timeMs:10000,astralGodItems:true};
 const h=options((f,e,n,k)=>calls.push([k,n]));
 const realHeal=h.heal;h.heal=(b,f,e,n)=>{const gain=realHeal(b,f,e,n);if(gain)astralHeal(b,f,e,gain,h);return gain;};
 astralHeal(state,a,b,100,h);assert.equal(c.cur,243);
 astralHeal(state,a,b,100,h);assert.equal(c.cur,243);
 astralTick(state,h);
 assert.equal(a.cur,640);assert.equal(a.ward,70);assert.equal(b.ward,30);assert.equal(a.nextActAt,11750);
 assert.deepEqual(calls,[['deathless-bell',128],['unwritten-reliquary',116]]);
 assert.equal(e.staggerUntil,11300);
 const overhealth=b.bonusHp;assert.ok(overhealth>0);
 astralTick(state,h);assert.equal(calls.length,2);assert.equal(b.bonusHp,overhealth);
});
test('fall and wounded-strike relics trigger against correct teams only once',()=>{
 const a=f(1,0,['ivory-eclipse','starwake-lantern'],{cur:0});
 const b=f(2,0,['deadstar-balance'],{cur:300,rootUntil:10000});
 const c=f(3,0,[],{cur:200});
 const e=f(4,1,['void-circuit'],{cur:300,atk:180});
 const state={a:[a,b,c],e:[e],timeMs:9000,astralGodItems:true};
 const calls=[],h=options((f,e,n,k)=>calls.push([k,e.id,n]));
 astralDeath(state,a,h);assert.equal(b.cur,503);assert.equal(c.cur,432);assert.equal(e.cur,620);assert.equal(b.bonusHp,310);assert.equal(b.rootUntil,9000);
 e.cur=250;astralTick(state,h);astralTick(state,h);assert.deepEqual(calls,[['deadstar-balance',4,105]]);
 astralDeath(state,a,h);assert.equal(e.cur,250);
});
