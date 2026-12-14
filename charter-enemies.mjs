import {seedOf} from './charter.mjs?v=0.0.34';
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
export function charterEnemyRoster(rows,galaxy,seed,introStage=null){
 const pool=role=>CHARTER_ENEMIES.filter(e=>e.role===role).map(e=>({e,order:seedOf(seed+e.tile*751+(e.atlas==='veil'?30011:151))}))
  .sort((a,b)=>Number(b.e.atlas===galaxy)-Number(a.e.atlas===galaxy)||a.order-b.order).map(row=>row.e);
 const pools=new Map(['Tank','Damage','Support'].map(role=>[role,pool(role)]));
 return rows.map(([legacyName,,role],i)=>byName.get(intro[introStage]?.[i])??pools.get(role)?.shift()??byName.get(legacyName)??CHARTER_ENEMIES[i%CHARTER_ENEMIES.length]);
}
