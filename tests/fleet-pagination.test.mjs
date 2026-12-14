import test from 'node:test';
import assert from 'node:assert/strict';
import {fleetPage,fleetView,commissionShip,fitShipCard,newFleet,setCarrierStructure} from '../fleet.mjs';
test('Fleet shows at most three ships, in commissioning order',()=>{
 const ships=Array.from({length:8},(_,i)=>({id:i+1}));
 const views=[0,1,2].map(i=>fleetPage(ships,i));
 assert.deepEqual(views.map(p=>p.ships.map(s=>s.id)),[[1,2,3],[4,5,6],[7,8]]);
 assert.deepEqual(views.map(p=>[p.start,p.end,p.total,p.pages]),[[0,3,8,3],[3,6,8,3],[6,8,8,3]]);
 assert.equal(fleetPage(ships,-1).index,0);assert.equal(fleetPage(ships,99).index,2);
 assert.equal(fleetPage(ships,NaN).index,0);
 assert.deepEqual(fleetPage([],4),{index:0,pages:1,total:0,start:0,end:0,ships:[]});
 assert.equal(fleetPage(ships.slice(0,3)).pages,1);
});
test('page boundaries keep hull, part and crew gear together without changing ship state',()=>{
 const f=newFleet();
 for(let i=0;i<4;i++){
  const h=1+i*10;
  for(const [n,key] of ['relic-starship','pilotlight','healthneedle','phase-drive','medkit','starship-dock'].entries())f.items.push({id:h+n,key});
  if(i)assert.ok(setCarrierStructure(f,i,h+5));
  assert.ok(commissionShip(f,h,[h+1,h+2]));assert.ok(fitShipCard(f,h,null,h+3));assert.ok(fitShipCard(f,h,h+2,h+4));
 }
 const snapshot=structuredClone(f),p=fleetPage(fleetView(f).ships,1);
 assert.equal(p.ships.length,1);
 assert.equal(p.ships[0].hull.id,31);assert.equal(p.ships[0].part.id,34);
 assert.equal(p.ships[0].crew[1].id,33);assert.equal(p.ships[0].crew[1].gear.id,35);
 assert.deepEqual(f,snapshot);
});

test('card pickers cap every selection page at nine',async()=>{
 const {choicePage}=await import('../selection.mjs');
 const items=Array.from({length:23},(_,i)=>i+1);
 assert.deepEqual([0,1,2].map(p=>choicePage(items,p).cards.length),[9,9,5]);
 assert.deepEqual(choicePage(items,1).cards,items.slice(9,18));
 assert.equal(choicePage(items,10).page,2);
 assert.deepEqual(choicePage([],3),{page:0,pages:1,start:0,cards:[]});
});

test('Fate pickers show one card per identity and prefer the highest level available copy',async()=>{
 const {choicePage,uniqueChoices}=await import('../selection.mjs');
 const inventory=[{key:'ship',id:1,lv:1},{key:'pilot',id:2,lv:2},{key:'ship',id:3,lv:4},{key:'pilot',id:4,lv:1}];
 const unique=uniqueChoices(inventory,c=>c.key);
 assert.deepEqual(choicePage(unique).cards.map(c=>c.id),[3,2]);
 assert.equal(inventory.length,4);
});

test('duplicates count but show under their identity, sorted by level then acquisition',async()=>{
 const {choicePage,groupFateChoices}=await import('../selection.mjs');
 const rows=[
  ...Array.from({length:11},(_,i)=>({key:'engineer',id:21-i,lv:3})),
  {key:'engineer',id:25,lv:5},{key:'medic',id:1,lv:4}
 ];
 const groups=groupFateChoices(rows,c=>c.key);
 assert.deepEqual(groups.map(g=>[g.key,g.count]),[['engineer',12],['medic',1]]);
 assert.deepEqual(choicePage(groups[0].copies).cards.map(c=>c.id),[25,11,12,13,14,15,16,17,18]);
 assert.deepEqual(choicePage(groups[0].copies,1).cards.map(c=>c.id),[19,20,21]);
});
