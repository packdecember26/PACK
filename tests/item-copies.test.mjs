import test from 'node:test';
import assert from 'node:assert/strict';
import {ITEMS} from '../items.mjs';
import {claimStarter,createBattle,equipItemCopy,itemCopies,itemCopyHolder,itemSlots,itemStacks,itemUpgradeCost,MAX_ITEM_LEVEL,newSave,normalizeSave,unequipItemCopy,upgradeItem} from '../engine.mjs';

function fixture(){
 const s=newSave();claimStarter(s);s.relics=ITEMS.map(i=>i.id);itemCopies(s);
 const a=s.owned[0],b=s.owned[1];a.lv=20;
 const slug='ritual-shield-scroll';
 s.itemInventory.push({id:++s.itemSeq,slug,lv:1});
 const [one,two]=itemCopies(s,slug);
 return {s,a,b,one,two};
}
test('duplicate copies group by slug and equip independently, not on the same Fate',()=>{
 const {s,a,b,one,two}=fixture();
 assert.equal(itemStacks(s).find(x=>x.slug===one.slug).copies.length,2);
 assert.equal(equipItemCopy(s,a.id,1,one.id),true);
 assert.equal(equipItemCopy(s,a.id,0,two.id),false);
 assert.equal(equipItemCopy(s,b.id,0,two.id),true);
 assert.equal(equipItemCopy(s,b.id,0,one.id,a.id,0),false);
 assert.equal(itemSlots(s,a.id)[1].id,one.id);
 assert.equal(unequipItemCopy(s,b.id,0,one.id),false);
 assert.equal(unequipItemCopy(s,b.id,0,two.id),true);
 assert.equal(equipItemCopy(s,b.id,0,one.id,a.id,1),true);
 assert.deepEqual(itemSlots(s,a.id),[null,null]);
 assert.equal(itemCopyHolder(s,one.id).fate.id,b.id);
 assert.equal(itemCopyHolder(s,two.id),null);
});
test('levels are per copy, leave base Fate stats alone, and round-trip with slot indexes',()=>{
 const {s,a,b,one,two}=fixture();s.units=1e8;
 assert.equal(equipItemCopy(s,a.id,1,one.id),true);
 const start=s.units;
 for(let n=1;n<MAX_ITEM_LEVEL;n++)assert.equal(upgradeItem(s,one.id),true);
 assert.equal(start-s.units,itemUpgradeCost({lv:1})*(MAX_ITEM_LEVEL-1)*MAX_ITEM_LEVEL/2);
 assert.equal(upgradeItem(s,one.id),false);
 assert.equal(two.lv,1);
 assert.equal(itemStacks(s).find(c=>c.slug===one.slug).best.id,one.id);
 const loaded=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(itemSlots(loaded,a.id)[0],null);
 assert.equal(itemSlots(loaded,a.id)[1].lv,99);
 const battle=createBattle(loaded,null,()=>.5),fighter=battle.a.find(f=>f.id===a.id);
 const base=loaded.owned.find(f=>f.id===a.id);
 const boost=battle.triangleProfiles.allies.boost;
 assert.equal(fighter.hp,Math.round(base.hp*boost));
 assert.equal(fighter.atk,Math.round(base.atk*boost));
 assert.equal(fighter.heal,Math.round(base.heal*boost));
 assert.equal(base.hp,normalizeSave(JSON.parse(JSON.stringify(s))).owned.find(f=>f.id===a.id).hp);
 assert.equal(itemCopies(loaded,two.slug).find(c=>c.id===two.id).lv,1);
});
