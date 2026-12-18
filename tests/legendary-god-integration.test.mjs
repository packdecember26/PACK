import test from 'node:test';
import assert from 'node:assert/strict';
import {LEGENDARY_GOD_ITEMS} from '../legendary-god-items.mjs';
import {itemDescriptionParts} from '../items.mjs';
import {newSave,normalizeSave,grantGodMerchantItem,equipItemCopy} from '../engine.mjs';
import {merchantStock,MERCHANT_HOUR_MS,buyMerchantOffer} from '../merchant.mjs';
import {compactPackSave} from '../cloud-state.mjs';
import {RANKED_CURRENT_VERSION,onlineGearSnapshot,createOnlineBattle,deployedRankedLineup} from '../online-ranked.mjs';
test('all nine Legendary items can be purchased at native rarity, level up, and persist',()=>{
 const s=newSave();s.units=100000;
 const hits=new Map();
 for(let h=0;h<135;h++){
  const now=h*MERCHANT_HOUR_MS;
  for(const offer of merchantStock(s,now).god.filter(o=>o.card.r===4))hits.set(offer.card.id,{offer,now});
 }
 assert.equal(hits.size,9);
 const {offer,now}=hits.get('gilded-aegis'),paid=buyMerchantOffer(s,offer.id,'units',{now});
 assert.equal(paid.card.r,4);
 assert.equal(offer.unitCost,8000);
 assert.equal(compactPackSave(s).legendaryRelicOwned,true);
 assert.equal(normalizeSave(compactPackSave(s)).itemInventory[0].slug,'gilded-aegis');
 for(const c of LEGENDARY_GOD_ITEMS){
  const numbers=itemDescriptionParts({slug:c.id,r:4,lv:1}).filter(p=>/^[0-9]/.test(p.text));
  assert.ok(numbers.length>0&&numbers.every(n=>n.scales),c.id);
 }
});
test('V19 uses Legendary gear and V18 still uses Epic gear without downgrading native Legendary copies',()=>{
 assert.equal(RANKED_CURRENT_VERSION,19);
 const names=['Greyblade','Ivory'],lineup=names.map((name,i)=>({id:i+1,name,r:4,slot:i,lv:99,ascended:true}));
 const gear=[[{slug:'gilded-aegis',lv:1,r:4}],[]];
 assert.equal(onlineGearSnapshot(names,gear,18)[0].length,0);
 assert.equal(onlineGearSnapshot(names,[[{slug:'gilded-aegis',lv:1,r:3}],[]],19)[0].length,0);
 const latest=createOnlineBattle(1200,names,1234,gear,19,lineup);
 assert.ok(latest.legendaryGodItems);
 assert.ok(latest.a[1].ward>0);
 const prior=createOnlineBattle(1200,names,1234,gear,18,lineup);
 assert.equal(prior.legendaryGodItems,false);
 assert.equal(prior.a[1].ward,0);
 const epic=createOnlineBattle(1200,names,1234,[[{slug:'bastion-lens',lv:1,r:3}],[]],18,lineup);
 assert.ok(epic.a[1].celestialShield>0);
});
