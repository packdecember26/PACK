import test from 'node:test';
import assert from 'node:assert/strict';
import {MYTHIC_GOD_ITEMS,mythicGodValues} from '../mythic-god-items.mjs';
import {itemDescriptionParts} from '../items.mjs';
import {newSave,normalizeSave} from '../engine.mjs';
import {merchantStock,MERCHANT_HOUR_MS,buyMerchantOffer} from '../merchant.mjs';
import {compactPackSave} from '../cloud-state.mjs';
import {RANKED_CURRENT_VERSION,onlineGearSnapshot,createOnlineBattle} from '../online-ranked.mjs';
import {mythicRelicStart,mythicRelicHeal,mythicRelicDeath,mythicRelicTick} from '../mythic-god-effects.mjs';
const copy=(slug,lv=1,r=5)=>({slug,lv,r});
const f=(id,side,items=[],more={})=>({id,side,cur:1000,hp:1000,atk:100,x:id*2,ward:0,bonusHp:0,items,itemCopies:items.map(x=>copy(x)),...more});
const emit=()=>{};
const heal=(b,f,e,n)=>{const gain=Math.min(n,e.hp-e.cur);e.cur+=gain;return gain;};
test('nine native Mythic offers cycle, purchase, persist and scale visibly',()=>{
 const s=newSave();s.units=100000;
 const hits=new Map();
 for(let h=0;h<270;h++){
  const now=h*MERCHANT_HOUR_MS,stock=merchantStock(s,now).god;
  if(h%5===0)assert.equal(stock[2].card.r,3);
  if(h%15===7)assert.equal(stock[2].card.r,4);
  for(const offer of stock.filter(o=>o.card.r===5))hits.set(offer.card.id,{offer,now});
 }
 assert.deepEqual(new Set(hits.keys()),new Set(MYTHIC_GOD_ITEMS.map(x=>x.id)));
 for(const {id} of MYTHIC_GOD_ITEMS){
  const parts=itemDescriptionParts(copy(id)).filter(p=>/^\d/.test(p.text));
  assert.ok(parts.length>0&&parts.every(p=>p.scales),id);
  for(const [k,base] of Object.entries(mythicGodValues(copy(id)))){
   const high=mythicGodValues(copy(id,99))[k];assert.ok(['cooldown','delay'].includes(k)?high<base:high>base,id+':'+k);
  }
 }
 const {offer,now}=hits.get('mirror-of-marrow');
 assert.equal(offer.unitCost,15000);
 assert.equal(merchantStock(s,now).god[2].card.id,'mirror-of-marrow');
 assert.equal(buyMerchantOffer(s,offer.id,'units',{now}).card.r,5);
 assert.equal(buyMerchantOffer(s,offer.id,'units',{now}),null);
 const saved=compactPackSave(s);
 assert.equal(saved.mythicRelicOwned,true);
 assert.equal(normalizeSave(saved).itemInventory[0].slug,'mirror-of-marrow');
});
test('V20 runs Mythic gear, V19 cannot activate it, lower-rarity clones are rejected',()=>{
 assert.ok(RANKED_CURRENT_VERSION>=20);
 const names=['Greyblade','Ivory'],lineup=names.map((name,i)=>({id:i+1,name,r:5,slot:i,lv:99,ascended:true}));
 const gear=[[copy('mirror-of-marrow')],[]];
 assert.equal(onlineGearSnapshot(names,gear,19)[0].length,0);
 assert.equal(onlineGearSnapshot(names,[[copy('mirror-of-marrow',1,4)],[]],20)[0].length,0);
 assert.ok(createOnlineBattle(1200,names,1234,gear,20,lineup).a[0].bonusHp>0);
 assert.ok(!createOnlineBattle(1200,names,1234,gear,19,lineup).a[0].bonusHp);
});
test('healing relics respect caps, cooldowns and actual healing; rose only triggers once',()=>{
 const a=f(1,0,['scarlet-rosary','black-rose-vessel']),b=f(2,0,['blood-vow','black-rose-vessel'],{cur:300}),c=f(3,0,[],{cur:400});
 const state={a:[a,b,c],e:[],timeMs:0,mythicGodItems:true};
 mythicRelicHeal(state,a,b,100,emit);
 assert.equal(a.bonusHp,35);assert.equal(b.ward,48);
 mythicRelicHeal(state,a,b,1000,emit);assert.equal(a.bonusHp,35);assert.equal(b.ward,48);
 state.timeMs=10000;mythicRelicHeal(state,a,b,1000,emit);
 assert.equal(a.bonusHp,170);assert.equal(b.ward,190);
 a.cur=0;mythicRelicDeath(state,a,emit);assert.equal(b.bonusHp,330);
 b.cur=0;mythicRelicDeath(state,b,emit);assert.equal(c.bonusHp,0);
});
test('timed relics choose eligible targets once and protected targets cannot be repeatedly staggered',()=>{
 const a=f(1,0,MYTHIC_GOD_ITEMS.map(x=>x.id),{cur:300,ward:250}),ally=f(2,0,[],{nextActAt:15000}),
  healthy=f(3,1,[]),weak=f(4,1,[],{cur:100}),hidden=f(5,1,[],{cur:5,hidden:true});
 const state={a:[a,ally],e:[healthy,weak,hidden],timeMs:12500,mythicGodItems:true};
 const hits=[], hooks={emit,heal,damage:(from,e,n,kind)=>hits.push([e.id,n,kind]),targetable:e=>!e.hidden,distance:(a,b)=>Math.abs(a.x-b.x)};
 mythicRelicStart(state,emit);assert.equal(a.bonusHp,310);
 mythicRelicTick(state,hooks);
 assert.equal(a.cur,490);assert.equal(a.ward,60);assert.equal(ally.nextActAt,13700);
 assert.deepEqual(hits,[[3,104,'scarlet-meridian'],[4,77,'red-lancet']]);
 assert.equal(healthy.staggerUntil,13200);
 mythicRelicTick(state,hooks);assert.equal(hits.length,2);assert.equal(a.cur,490);
});
