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

test('Auto Fill reuses gear from departing Fates, leaves compatible retained gear in place and never touches unrelated reserves',async()=>{
 const {equipItemCopy,itemCopyHolder}=await import('../engine.mjs').catch(()=>import('../dist/engine.mjs'));
 const s=newSave();claimStarter(s);
 const outgoing=s.owned.find(f=>f.name==='Ivory'),warrior=s.owned.find(f=>f.name==='Greyblade');
 warrior.atk=12000;
 const newcomer={...warrior,id:30,atk:13000},second={...warrior,id:31,atk:14000},reserve={...warrior,id:32,atk:1,hp:1};
 s.owned.push(newcomer,second,reserve);
 for(const [f,slug] of [[outgoing,'magic-twin-chalice'],[outgoing,'white-war-banner'],[warrior,'ritual-shield-scroll'],[reserve,'kept-promise-ring']]){
  grantGodMerchantItem(s,slug);
  const copy=s.itemInventory.at(-1);
  if(slug==='white-war-banner')outgoing.lv=20;
  assert.ok(equipItemCopy(s,f.id,itemSlots(s,f.id).indexOf(null),copy.id));
 }
 const [chalice,banner,shield,ring]=s.itemInventory.map(x=>x.id);
 const result=autoFillGods(s);
 assert.equal(result.unequipped,2);
 assert.deepEqual(s.team.slice().sort((a,b)=>a-b),[warrior.id,30,31]);
 assert.ok(!itemSlots(s,outgoing.id).some(Boolean));
 assert.equal(itemCopyHolder(s,chalice),null);
 assert.ok([30,31].includes(itemCopyHolder(s,banner).fate.id));
 assert.equal(itemCopyHolder(s,shield).fate.id,warrior.id);
 assert.equal(itemCopyHolder(s,ring).fate.id,reserve.id);
 assert.equal(s.itemInventory.length,4);
 assert.equal(autoFillGods(s).changed,false);
});

test('Charter Auto Fill preserves locked slots and reuses gear without selling or disturbing cargo',async()=>{
 const {fitShipCard}=await import('../fleet.mjs');
 const s=newSave(),f=s.fleet,rows=[
  ['relic-starship',20],['pilotlight',1],['healthneedle',1],['wrenchhand',1],['shipserpent',1],
  ['phase-drive',1],['signal-journal',1],['bracer',20],['haptic',1],['smuggler',1],
  ['shield-spike',1],['shield-spike',99],['supply-backpack',1],['medkit',1],['relic-handgun',1],
  ['cargo-deck',99],['survey-drones',99],['starship-dock',1]
 ];
 f.items=rows.map(([key,lv],i)=>({id:i+1,key,lv}));f.seq=rows.length;
 assert.ok(commissionShip(f,1,[2,3,4,5]));assert.ok(fitShipCard(f,1,3,7));assert.ok(fitShipCard(f,1,null,6));
 f.ships[0].cargo=[18];f.ships[0].battleCargo=[42];
 const result=autoFillStarship(s,1),ship=fleetView(f).ships[0];
 assert.equal(result.changed,true);
 assert.equal(ship.primary.Pilot.key,'pilotlight');
 assert.equal(ship.primary.Medic.key,'healthneedle');
 assert.equal(ship.primary.Engineer.key,'wrenchhand');
 assert.ok(ship.flex[0]);assert.equal(new Set(ship.crew.map(c=>c.id)).size,5);
 assert.deepEqual(ship.parts.map(c=>c.key).sort(),['phase-drive','survey-drones']);
 assert.equal(ship.crew.flatMap(c=>c.gearSlots).filter(Boolean).length,6);
 assert.equal(new Set(ship.crew.flatMap(c=>c.gearSlots).filter(Boolean).map(c=>c.id)).size,6);
 for(const c of ship.crew)assert.equal(new Set(c.gearSlots.map(g=>g.key)).size,c.gearSlots.length);
 assert.deepEqual(f.ships[0].cargo,[18]);assert.deepEqual(f.ships[0].battleCargo,[42]);
 assert.equal(f.items.length,rows.length);
 assert.equal(autoFillStarship(s,1).changed,false);
});

test('Charter Auto Fill leaves fallen crew and party loadouts untouched',()=>{
 const s=newSave(),f=s.fleet;
 f.items=['relic-starship','pilotlight','healthneedle','bracer','wrenchhand','medkit','haptic'].map((key,i)=>({key,id:i+1,lv:1}));
 assert.ok(commissionShip(f,1,[2,3,5],'Commander',{3:[6]}));
 f.items[2].condition='dead';f.ships[0].partyUntil=2000;
 const before=structuredClone(f);
 assert.equal(autoFillStarship(s,1,1000).changed,false);assert.deepEqual(f,before);
 assert.equal(autoFillStarship(s,1,2001).changed,false);
 assert.equal(fleetView(f).ships[0].primary.Medic.id,3);
 assert.equal(fleetView(f).ships[0].primary.Medic.gear.id,6);
 assert.equal(fleetView(f).ships[0].primary.Engineer.id,5);
});

test('commission popup explains blocking condition next to confirm, even with a hull and pilot picked',async()=>{
 const {readFileSync}=await import('node:fs'),{runInNewContext}=await import('node:vm');
 let app;
 try{app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');}catch{app=readFileSync(new URL('../dist/app.mjs',import.meta.url),'utf8');}
 const draw=app.slice(app.indexOf('function drawCommissionPlan('),app.indexOf('function openCommissionPlan('));
 const selected={Starship:1,Pilot:2},dialog={};
 const render=(dock,locked)=>{
  runInNewContext(draw+'\ndrawCommissionPlan({});',{
   commissionRoles:['Starship','Pilot'],commissionDraft:{...selected},commissionGear:{},commissionAuto:false,
   charterOptions:({slot})=>[{id:selected[slot],name:slot,lv:1}],charterArt:()=>'',charterFateFace:()=>'',
   openCommissionDock:()=>dock,fleetLocked:()=>locked,charterPickerDialog:dialog,
   button:(name,action,_value,_css,disabled)=>'<button data-action="'+action+'"'+(disabled?' disabled':'')+'>'+name+'</button>'
  });
  return dialog.innerHTML;
 };
 assert.match(render(false,false),/No empty Carrier dock.*commission-confirm" disabled/);
 assert.match(render(true,true),/Travel or combat is active.*commission-confirm" disabled/);
 assert.match(render(true,false),/Ready to commission.*commission-confirm">/);
});

test('God Auto Fill reserves the high-rarity Fate for higher-rarity gear when both slots can be filled',()=>{
 const s=newSave();claimStarter(s);
 const guard=s.owned.find(c=>c.name==='Chapel'),warrior=s.owned.find(c=>c.name==='Greyblade');
 s.owned=[guard,warrior];guard.r=1;s.team=[];s.formation=[null,null,null];
 const shield=grantGodMerchantItem(s,'ritual-shield-scroll');shield.lv=99;
 const jewelry=grantGodMerchantItem(s,'barbed-silver-jewelry');jewelry.r=1;
 assert.equal(autoFillGods(s).gear,2);
 assert.equal(itemSlots(s,guard.id)[0]?.id,jewelry.id);
 assert.equal(itemSlots(s,warrior.id)[0]?.id,shield.id);
 assert.equal(autoFillGods(s).changed,false);
});

test('God Auto Fill favors damage and healing recipients for their respective combo gear',()=>{
 const s=newSave();claimStarter(s);
 const warrior=s.owned.find(c=>c.name==='Greyblade'),healer=s.owned.find(c=>c.name==='Ivory'),guard=s.owned.find(c=>c.name==='Chapel');
 grantGodMerchantItem(s,'barbed-silver-jewelry');
 grantGodMerchantItem(s,'bloodied-iron-mask');
 grantGodMerchantItem(s,'ritual-shield-scroll');
 assert.equal(autoFillGods(s).gear,3);
 assert.equal(itemSlots(s,warrior.id)[0]?.slug,'bloodied-iron-mask');
 assert.equal(itemSlots(s,healer.id)[0]?.slug,'barbed-silver-jewelry');
 assert.equal(itemSlots(s,guard.id)[0]?.slug,'ritual-shield-scroll');
});

test('God Auto Fill leaves gear with a favorited Fate even when she is removed from formation',async()=>{
 const {equipItemCopy}=await import('../engine.mjs');
 const s=newSave();claimStarter(s);
 const guard=s.owned.find(c=>c.name==='Chapel'),warrior=s.owned.find(c=>c.name==='Greyblade');
 const shield=grantGodMerchantItem(s,'ritual-shield-scroll');
 assert.ok(equipItemCopy(s,guard.id,0,shield.id));s.favoriteFates=[guard.id];
 for(let id=10;id<13;id++)s.owned.push({...warrior,id,atk:10000});
 assert.equal(autoFillGods(s).unequipped,0);
 assert.ok(!s.team.includes(guard.id));
 assert.equal(itemSlots(s,guard.id)[0]?.id,shield.id);
});

test('God Auto Fill respects the subclass book limit and never equips the same slug twice',async()=>{
 const {equipItemCopy}=await import('../engine.mjs');
 const {SUBCLASS_BOOK}=await import('../god-item-additions.mjs');
 const s=newSave();claimStarter(s);
 const guard=s.owned.find(c=>c.name==='Chapel');
 s.owned=[guard];s.team=[];s.formation=[null,null,null];guard.lv=99;guard.r=8;
 const book=grantGodMerchantItem(s,SUBCLASS_BOOK);
 assert.ok(equipItemCopy(s,guard.id,0,book.id));
 for(const slug of ['magic-twin-chalice','templar-crossbow','templar-crossbow','bloodied-iron-mask','ritual-shield-scroll'])grantGodMerchantItem(s,slug);
 assert.equal(autoFillGods(s).gear,3);
 const slugs=itemSlots(s,guard.id).map(c=>c?.slug);
 assert.equal(slugs[0],SUBCLASS_BOOK);
 assert.equal(new Set(slugs).size,4);
 assert.equal(slugs.filter(x=>['magic-twin-chalice','templar-crossbow'].includes(x)).length,1);
 assert.equal(autoFillGods(s).changed,false);
});

test('Auto Fill Squad click from Fates and Battle saves the loadout once and returns focus',async()=>{
 const {readFileSync}=await import('node:fs'),{runInNewContext}=await import('node:vm');
 const src=new URL('../app.mjs',import.meta.url);
 let appSource;
 try{appSource=readFileSync(src,'utf8');}catch{appSource=readFileSync(new URL('../dist/app.mjs',import.meta.url),'utf8');}
 const code=appSource.slice(appSource.indexOf(" if(action==='auto-fill-gods'"),appSource.indexOf(" if(action==='auto-fill-ship'"));
 for(const tab of ['fates','battle']){
  const s=newSave();claimStarter(s);s.team=[];s.formation=[null,null,null];
  grantGodMerchantItem(s,'ritual-shield-scroll');
  let saves=0,renders=0,focus=0;
  const context={action:'auto-fill-gods',tab,s,fleetLocked:()=>false,rankedPending:false,squadFillNotice:'',
   sound:{cue:()=>{}},save:()=>saves++,render:()=>renders++,app:{querySelector:()=>({focus:()=>focus++})},autoFillGods};
  for(let i=0;i<2;i++)runInNewContext('(()=>{'+code+'})()',context);
  assert.equal(s.team.length,3);
  assert.equal(saves,1);assert.equal(renders,2);assert.equal(focus,2);
  assert.match(context.squadFillNotice,/already set/);
 }
});
