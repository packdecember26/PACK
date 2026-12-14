export const CHARTER_PACK_COST=400;
export const SHIPS=Object.freeze([['vesper','Vesper Skiff'],['wake','Silver Wake'],['reliquary','Reliquary Frigate']]);
export const CREW=Object.freeze([
 ['vela','Vela','Pilot'],['maeve','Maeve','Pilot'],
 ['lumen','Lumen','Medic'],['sable','Sable','Engineer'],['astra','Astra','Warfighter']
]);
export const ROLES=Object.freeze(['Pilot','Medic','Engineer','Warfighter']);
const hullByKey=new Map(SHIPS.map(([key,name])=>[key,{name,role:'Starship',icon:'◇',kind:'ship'}]));
const crewByKey=new Map(CREW.map(([key,name,role])=>[key,{name,role,icon:{Pilot:'✧',Medic:'✚',Engineer:'⚙',Warfighter:'✦'}[role],kind:'crew'}]));
export const fleetItem=(key,id)=>{const item=hullByKey.get(key)??crewByKey.get(key);return item?{...item,key,id}:null;};
export const newFleet=()=>({seq:0,opened:0,items:[],ships:[]});
export function normalizeFleet(raw){
 const f=newFleet(),seen=new Set();
 for(const x of Array.isArray(raw?.items)?raw.items:[]){
  if(!Number.isSafeInteger(x?.id)||x.id<1||seen.has(x.id))continue;
  const item=fleetItem(x.key,x.id);if(!item)continue;seen.add(item.id);f.items.push({id:item.id,key:item.key});f.seq=Math.max(f.seq,item.id);
 }
 if(Number.isSafeInteger(raw?.seq)&&raw.seq>=f.seq)f.seq=raw.seq;
 if(Number.isSafeInteger(raw?.opened)&&raw.opened>=0)f.opened=raw.opened;
 const items=new Map(f.items.map(({key,id})=>[id,fleetItem(key,id)]));
 const used=new Set();
 for(const x of Array.isArray(raw?.ships)?raw.ships:[]){
  if(!x||items.get(x.hull)?.kind!=='ship'||used.has(x.hull)||!Array.isArray(x.crew)||x.crew.length>ROLES.length)continue;
  const members=x.crew.map(id=>items.get(id));
  if(members.some(c=>c?.kind!=='crew'||used.has(c.id))||members.filter(c=>c.role==='Pilot').length!==1||new Set(members.map(c=>c.role)).size!==members.length)continue;
  used.add(x.hull);for(const id of x.crew)used.add(id);
  f.ships.push({hull:x.hull,crew:[...x.crew]});
 }
 return f;
}
export function fleetView(f){
 const items=new Map(f.items.map(({key,id})=>[id,fleetItem(key,id)])),used=new Set(f.ships.flatMap(ship=>[ship.hull,...ship.crew]));
 return {available:[...items.values()].filter(item=>!used.has(item.id)),
  ships:f.ships.map(ship=>({hull:items.get(ship.hull),crew:ship.crew.map(id=>items.get(id))}))};
}
export function openCharterPack(s,rng=Math.random){
 const f=s.fleet;if(!f||s.units<CHARTER_PACK_COST||f.seq>Number.MAX_SAFE_INTEGER-2)return null;
 const pick=pool=>pool[Math.floor(rng()*pool.length)][0];
 const hull=pick(SHIPS),crew=pick(f.opened===0?CREW.filter(c=>c[2]==='Pilot'):CREW);
 const items=[fleetItem(hull,f.seq+1),fleetItem(crew,f.seq+2)];
 s.units-=CHARTER_PACK_COST;f.seq+=2;f.opened++;
 f.items.push(...items.map(({id,key})=>({id,key})));
 return items;
}
export function commissionShip(f,hull,ids){
 if(!Array.isArray(ids)||ids.length<1||ids.length>ROLES.length)return false;
 const available=new Map(fleetView(f).available.map(x=>[x.id,x]));
 if(available.get(hull)?.kind!=='ship')return false;
 const crew=ids.map(id=>available.get(id));
 if(crew.some(c=>c?.kind!=='crew')||crew.filter(c=>c.role==='Pilot').length!==1||new Set(crew.map(c=>c.role)).size!==crew.length)return false;
 f.ships.push({hull,crew:[...ids]});return true;
}
