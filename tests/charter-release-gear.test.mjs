import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave} from '../engine.mjs';
import {openCharterPack,fleetItem,charterMerchantKeys,charterCardDropChance} from '../fleet.mjs';
import {merchantStock,buyMerchantOffer,MERCHANT_HOUR_MS} from '../merchant.mjs';
import {NEW_CHARTER_GEAR,GEAR_RARITY_PERCENT} from '../charter-gear-release.mjs';
import {startSpatial,stepSpatial} from '../spatial.mjs';
import {compactPackSave} from '../cloud-state.mjs';

test('eight native gear cards cover the four missing tiers, upgrade progressively and stay out of packs',()=>{
 assert.equal(NEW_CHARTER_GEAR.length,8);
 assert.equal(Object.values(GEAR_RARITY_PERCENT).reduce((a,b)=>a+b),100);
 const s=newSave();
 for(const gear of NEW_CHARTER_GEAR){
  assert.equal(NEW_CHARTER_GEAR.filter(c=>c.rarity===gear.rarity).length,2);
  assert.ok(charterMerchantKeys.includes(gear.key));
  assert.equal(charterCardDropChance(gear.key),Infinity);
  const base=fleetItem(gear.key,1,1),max=fleetItem(gear.key,1,99);
  assert.notEqual(base.description,max.description);
  if(base.perks)assert.ok(max.perks.releaseGearPower>base.perks.releaseGearPower);
  else for(const [stat,n] of Object.entries(base.stats))assert.ok(max.stats[stat]>n);
  s.fleet.items=[{id:1,key:gear.key}];assert.ok(compactPackSave(s).charterReleaseOwned);
 }
 s.fleet.items=[];s.units=5000;
 assert.deepEqual(openCharterPack(s,()=>0).map(c=>c.key),['relic-starship','pilotlight']);
});
test('the hourly Charter Merchant can offer each card and charges once for a real purchase',()=>{
 const s=newSave(),seen=new Map();
 for(let hour=10;hour<2000;hour++){
  const now=hour*MERCHANT_HOUR_MS;
  for(const offer of merchantStock(s,now).charter)if(offer.card.releaseGear&&!seen.has(offer.card.key))seen.set(offer.card.key,{offer,now});
 }
 assert.equal(seen.size,8);
 const {offer,now}=seen.get('last-light-casket');
 s.units=30000;const before=s.units;
 const purchase=buyMerchantOffer(s,offer.id,'units',{now});
 assert.equal(purchase.card.key,'last-light-casket');
 assert.equal(s.units,before-offer.unitCost);
 assert.equal(buyMerchantOffer(s,offer.id,'units',{now}),null);
});
const unit=(id,extra={})=>({id,name:'Crew '+id,klass:'Warrior',role:'Damage',crewRole:'Medic',hp:100,cur:100,atk:8,lv:1,...extra});
const wearing=(id,...keys)=>unit(id,{crewGearPerks:Object.fromEntries(keys.map(key=>[key,fleetItem(key,1).perks]))});
const create=(crew,galaxy='origin')=>{
 const b=startSpatial({a:crew,e:[unit(-1,{crewRole:null})],galaxy},()=>0);
 for(const f of [...b.a,...b.e])f.nextActAt=999999;
 return b;
};
test('Softseal adds starting overhealth only in Charter combat, without stacking Supply Backpack',()=>{
 const soft=wearing(1,'softseal-harness','supply-backpack'), ally=unit(2);create([soft,ally]);
 assert.equal(soft.bonusHp,18);assert.equal(ally.bonusHp,10);
 const noCharter=wearing(4,'softseal-harness');create([noCharter],null);assert.equal(noCharter.bonusHp??0,0);
});
test('Rescue Flare activates once per squad and does not save fallen crew',()=>{
 const medic=wearing(1,'rescue-flare'),backup=wearing(2,'rescue-flare'),ally=unit(3),dead=unit(4);
 const b=create([medic,backup,ally,dead]);ally.cur=30;dead.cur=0;
 stepSpatial(b,250);assert.equal(ally.cur,56);assert.equal(dead.cur,0);
 ally.cur=30;stepSpatial(b,250);assert.equal(ally.cur,30);
});
test('Widowglass deploys once; Last-Light treats survivors on first fall only',()=>{
 const owner=wearing(1,'widowglass-lattice','last-light-casket'),ally=unit(2),fallen=unit(3),second=unit(4),third=unit(5);
 const b=create([owner,ally,fallen,second,third]);
 ally.cur=20;second.cur=30;third.cur=40;
 for(let i=0;i<24;i++)stepSpatial(b,250);
 assert.equal(ally.bonusHp,20);assert.equal(second.bonusHp,20);
 fallen.cur=0;stepSpatial(b,250);
 assert.equal(ally.cur,44);assert.equal(second.cur,54);assert.equal(third.cur,40);assert.equal(fallen.cur,0);
 stepSpatial(b,250);assert.equal(ally.cur,44);
});
