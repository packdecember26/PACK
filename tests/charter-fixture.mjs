import {commissionShip,equipStarship} from '../fleet.mjs';
export function testCharterCrew(s,lv=1){
 const keys=['relic-starship','pilotlight','healthneedle','wrenchhand','shipserpent'];
 s.fleet.items=keys.map((key,i)=>({key,id:i+1,lv}));
 if(!commissionShip(s.fleet,1,[2,3,4,5])||!equipStarship(s.fleet,1))throw Error('Could not commission test crew.');
 return s;
}
