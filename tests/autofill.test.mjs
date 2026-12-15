import test from 'node:test';
import assert from 'node:assert/strict';
const {autoFillGods,autoFillStarship}=await import('../autofill.mjs').catch(()=>import('../dist/autofill.mjs'));
const {newSave,claimStarter,grantGodMerchantItem,itemSlots}=await import('../engine.mjs').catch(()=>import('../dist/engine.mjs'));
const {commissionShip,fleetView}=await import('../fleet.mjs').catch(()=>import('../dist/fleet.mjs'));

test('God Auto Fill sets a balanced formation, places exclusive gear on the compatible Fate and does not unequip existing gear',()=>{
 const s=newSave();claimStarter(s);s.team=[];s.formation=[null,null,null];
 grantGodMerchantItem(s,'magic-twin-chalice');
 grantGodMerchantItem(s,'ritual-shield-scroll');
 grantGodMerchantItem(s,'white-war-banner');
 const result=autoFillGods(s),names=s.formation.map(id=>s.owned.find(f=>f.id===id)?.name);
 assert.deepEqual(names,['Greyblade','Chapel','Ivory']);assert.equal(result.gear,3);
 const ivory=s.owned.find(f=>f.name==='Ivory');assert.equal(itemSlots(s,ivory.id)[0].slug,'magic-twin-chalice');
 assert.equal(autoFillGods(s).changed,false);
});

test('Ship Auto Fill uses loose compatible cards and does not touch a second ship',()=>{
 const s=newSave(),f=s.fleet,keys=['relic-starship','pilotlight','relic-starship','pilotlight','healthneedle','wrenchhand','shipserpent','shipserpent','phase-drive','shield-spike','signal-journal'];
 f.items=keys.map((key,i)=>({key,id:i+1,lv:i===0?20:1}));f.seq=keys.length;
 f.carrier.docks[1]={hullId:null};assert.ok(commissionShip(f,1,[2]));assert.ok(commissionShip(f,3,[4]));
 const other=structuredClone(f.ships[1]);const r=autoFillStarship(s,1);
 assert.deepEqual(r,{changed:true,crew:4,parts:1,gear:2});assert.deepEqual(f.ships[1],other);
 const ship=fleetView(f).ships[0];assert.ok(ship.primary.Medic);assert.ok(ship.primary.Engineer);assert.ok(ship.primary.Warfighter);assert.ok(ship.flex[0]);
 assert.equal(autoFillStarship(s,1).changed,false);f.orders[1]={galaxy:'origin'};
 assert.equal(autoFillStarship(s,1).changed,false);
});

test('coverage does not displace substantially stronger God Fates',()=>{
 const s=newSave();claimStarter(s);
 const warrior=s.owned.find(f=>f.name==='Greyblade');
 s.owned.push({...warrior,id:30,atk:12000},{...warrior,id:31,atk:13000},{...warrior,id:32,atk:14000});
 autoFillGods(s);assert.deepEqual(s.team.slice().sort(),[30,31,32]);
});
