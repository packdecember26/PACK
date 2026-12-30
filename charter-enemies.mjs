import {seedOf,galaxyIndex} from './charter.mjs?v=0.1.218';
const source={
 origin:[
  ['Hull Warden','Tank'],['Wreck Jackal','Damage'],['Moth Drone','Damage'],
  ['Dock Marshal','Tank'],['Cable Corsair','Damage'],['Beacon Medic','Support'],
  ['Dust Skimmer','Damage'],['Hollow Frame','Damage'],['Relay Oracle','Support']
 ],
 veil:[
  ['Crimson Sentinel','Tank'],['Sable Scout','Damage'],['Shard Wasp','Damage'],
  ['Breach Enforcer','Tank'],['Flare Rider','Damage'],['Wire Cantor','Support'],
  ['Cinder Husk','Damage'],['Rust Viper','Damage'],['Ashfield Tech','Support']
 ]
};
export const CHARTER_ENEMIES=Object.freeze(Object.entries(source).flatMap(([atlas,rows])=>rows.map(([name,role],tile)=>Object.freeze({name,role,atlas,tile}))));
const byName=new Map(CHARTER_ENEMIES.map(enemy=>[enemy.name,enemy]));
const intro=[
 ['Hull Warden','Wreck Jackal'],['Dock Marshal','Moth Drone','Beacon Medic'],
 ['Crimson Sentinel','Flare Rider','Wire Cantor'],['Breach Enforcer','Rust Viper','Relay Oracle']
];
// A seeded draw without replacement, weighted toward the current galaxy.
// The existing encounter size, roles and combat stats are left untouched.
const regionalTitles={
 3:['Night Bailiff','Gloom Slicer','Null Shepherd','Blind Courier','Gutter Hymn','Hush Warden','Black Static','Stillborn Relay','Morrow Shade'],
 4:['Debt Marshal','Salt Smuggler','Ransom Pilot','Railjack','Sable Fence','Warrant Breaker','Fugitive Saint','Red Ledger','Cinder Runner'],
 5:['Echo Guard','Hollow Sister','Vacuum Cantor','Empty Hands','Lost Register','Pale Echo','Silence Keeper','Glass Witness','Gospel Drone'],
 6:['Ash Queen','Furnace Guard','Crown Hunter','Ember Scout','Pyre Keeper','Brass Maw','Coal Saint','Soot Serpent','Last Spark']
};
export function charterEnemyRoster(rows,galaxy,seed,introStage=null){
 const pool=role=>CHARTER_ENEMIES.filter(e=>e.role===role).map(e=>({e,order:seedOf(seed+e.tile*751+(e.atlas==='veil'?30011:151))}))
  .sort((a,b)=>Number(b.e.atlas===galaxy)-Number(a.e.atlas===galaxy)||a.order-b.order).map(row=>row.e);
 const pools=new Map(['Tank','Damage','Support'].map(role=>[role,pool(role)]));
 const index=galaxyIndex(galaxy),regional=regionalTitles[index];
 const result=rows.map(([legacyName,,role],i)=>byName.get(intro[introStage]?.[i])??pools.get(role)?.shift()??byName.get(legacyName)??CHARTER_ENEMIES[i%CHARTER_ENEMIES.length]);
 return regional?result.map((enemy,i)=>({...enemy,name:regional[((seed>>>0)%regional.length+i)%regional.length]})):result;
}
