import test from 'node:test';
import assert from 'node:assert/strict';
import {EPIC_GOD_ITEMS,epicGodValues} from '../epic-god-items.mjs';
import {ITEMS,itemDescriptionParts} from '../items.mjs';
import {newSave,normalizeSave,discoverVoyageItem,grantGodMerchantItem} from '../engine.mjs';
import {merchantStock,MERCHANT_HOUR_MS,buyMerchantOffer} from '../merchant.mjs';
import {compactPackSave} from '../cloud-state.mjs';
import {RANKED_CURRENT_VERSION,onlineGearSnapshot,createOnlineBattle,stepOnline} from '../online-ranked.mjs';
import {startSpatial,stepSpatial} from '../spatial.mjs';
import {epicRelicTick,epicRelicDeath,epicRelicHeal,epicRelicHit} from '../epic-god-effects.mjs';

test('nine native Epic relics, distinct slugs with every numeric detail level-scaled',()=>{
 assert.equal(EPIC_GOD_ITEMS.length,9);assert.equal(new Set(EPIC_GOD_ITEMS.map(c=>c.id)).size,9);
 for(const c of EPIC_GOD_ITEMS){
  const copy={slug:c.id,lv:1,r:3},p=itemDescriptionParts(copy);
  assert.ok(p.some(s=>s.scales),c.id);
  const all=p.filter(s=>/^[0-9]/.test(s.text));assert.ok(all.every(s=>s.scales),c.id);
  const max={...copy,lv:99};
  assert.ok(Object.keys(epicGodValues(copy)).every(k=>epicGodValues(copy)[k]!==epicGodValues(max)[k]),c.id);
 }
});
test('Epic items rotate through the Merchant and persist without entering expedition loot',()=>{
 const s=newSave();s.units=50000;
 const seen=new Map();
 for(let hour=0;hour<45;hour++){
  const now=hour*MERCHANT_HOUR_MS;
  for(const offer of merchantStock(s,now).god.filter(o=>o.card.r===3))seen.set(offer.card.id,{offer,now});
 }
 assert.equal(seen.size,9);
 const {offer,now}=seen.get('bastion-lens'),bought=buyMerchantOffer(s,offer.id,'units',{now});
 assert.ok(bought);const reloaded=normalizeSave(compactPackSave(s));
 assert.deepEqual(reloaded.itemInventory.map(c=>[c.slug,c.r]),[['bastion-lens',3]]);
 assert.equal(compactPackSave(s).epicRelicOwned,true);
 for(const c of ITEMS.filter(c=>(c.r??0)<3))grantGodMerchantItem(s,c.id);
 for(let i=0;i<80;i++)assert.ok((discoverVoyageItem(s,'origin',i%2===0)?.r??0)<3);
});
const f=(id,slug,extra={})=>({id,name:'Fate '+id,klass:'Warrior',role:'Damage',hp:100,cur:100,atk:100,lv:1,
 items:slug?[slug]:[],itemCopies:slug?[{slug,r:3,lv:1}]:[],...extra});
const setup=(a,e,epicGodItems=true)=>startSpatial({a,e,epicGodItems},()=>0);
test('real battle start lends a shield to a different ally; pre-Epic modes do not trigger it',()=>{
 const a=f(1,'bastion-lens'),b=f(2,null,{hp:150,cur:150}),c=f(3),enemy=f(-1);
 const live=setup([a,b,c],[enemy]);
 assert.equal(a.celestialShield??0,0);assert.equal(b.celestialShield,32);assert.equal(c.celestialShield??0,0);
 assert.ok(live.actions.some(x=>x.kind==='bastion-lens'));
 const disabled=setup([f(4,'bastion-lens'),f(5)],[f(-2)],false);
 assert.equal(disabled.a[1].celestialShield??0,0);
});
test('Epic defensive, attack and support effects respect target/cooldown/once limits',()=>{
 const wearer=f(1,'choir-needle'),other=f(2,'mourning-lantern'),target=f(-1),b=setup([wearer,other],[target]);
 const emit=(b,key,from,to,n)=>b.actions.push({key,from:from.id,to:to.id,n});
 epicRelicHeal(b,wearer,other,emit);assert.equal(other.celestialShield,13);
 other.celestialShield=0;epicRelicHeal(b,wearer,other,emit);assert.equal(other.celestialShield,0);
 b.timeMs=9000;epicRelicHeal(b,wearer,other,emit);assert.equal(other.celestialShield,13);
 wearer.cur=0;other.cur=45;epicRelicDeath(b,wearer,emit);assert.equal(other.bonusHp,20);
 other.bonusHp=0;epicRelicDeath(b,wearer,emit);assert.equal(other.bonusHp,0);
 const chisel=f(3,'severance-chisel');const strike=setup([chisel],[f(-2)]),armored=strike.e[0];armored.ward=50;
 epicRelicHit(strike,chisel,armored,1,emit);assert.equal(armored.ward,20);
 epicRelicHit(strike,chisel,armored,1,emit);assert.equal(armored.ward,20);
});
test('timed relics enter real spatial combat, never revive and do not fire twice',()=>{
 const moth=f(1,'mothglass-brooch'),black=f(2,'black-sun-reliquary'),quiet=f(3,'quiet-orbit'),target=f(-1);
 const b=setup([moth,black,quiet],[target]);
 for(const x of [moth,black,quiet,target])x.nextActAt=1e6;
 black.cur=25;quiet.rootUntil=3000;
 stepSpatial(b,50);assert.equal(black.cur,49);assert.ok(quiet.rootUntil<=b.timeMs);
 black.cur=25;
 for(let i=0;i<9;i++)stepSpatial(b,1000);
 assert.equal(black.cur,35);
 assert.ok(b.actions.some(x=>x.kind==='mothglass-brooch'));
});
test('Ranked v18 accepts equipped Epic relics while older versions and downgraded snapshots reject them',()=>{
 assert.equal(RANKED_CURRENT_VERSION,18);
 const names=['Greyblade'],lineup=[{id:1,name:names[0],r:3,slot:1,lv:99,ascended:true}];
 const gear=[[{slug:'black-sun-reliquary',lv:1,r:3}]];
 assert.equal(onlineGearSnapshot(names,gear,17)[0].length,0);
 assert.equal(onlineGearSnapshot(names,gear,18)[0].length,1);
 assert.equal(onlineGearSnapshot(names,[[{...gear[0][0],r:1}]],18)[0].length,0);
 const b=createOnlineBattle(1200,names,1234,gear,18,lineup);assert.ok(b.epicGodItems);
 assert.ok(b.a[0].itemCopies.some(c=>c.slug==='black-sun-reliquary'));
 const prior=createOnlineBattle(1200,names,1234,gear,17,lineup);assert.equal(prior.epicGodItems,false);
 assert.ok((prior.a[0].itemCopies??[]).length===0);
});

test('Amber Hour Key shortens a real wait, and Carrion Astrolabe does not strike twice',()=>{
 const wearer=f(1,'amber-hour-key'),aux=f(2,'carrion-astrolabe'),enemy=f(-1,null,{hp:900,cur:900});
 const b=setup([wearer,aux],[enemy]);
 wearer.cur=30;wearer.nextActAt=1000;
 const hits=[];
 const hooks={emit(){},heal(){return 0;},targetable:()=>true,distance:()=>35,damage:(from,to,raw,kind)=>hits.push([from.id,to.id,raw,kind])};
 b.timeMs=200;epicRelicTick(b,hooks);assert.equal(wearer.nextActAt,520);
 b.timeMs=4199;epicRelicTick(b,hooks);assert.equal(hits.length,0);
 b.timeMs=4200;epicRelicTick(b,hooks);assert.deepEqual(hits,[[2,-1,58,'carrion-astrolabe']]);
 b.timeMs=20000;epicRelicTick(b,hooks);assert.equal(hits.length,1);
});
