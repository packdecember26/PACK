import {charterConsumables,fleetCard} from './fleet.mjs?v=0.1.205';
const items=Object.freeze({'bounty-poster':'railvow','nightclub-stamp':'keelglass'});
export function encounterCrew(fleet,item){
 const key=Object.hasOwn(items,item)?items[item]:null;
 if(!key)return null;
 const row=fleet?.items.reduce((best,row)=>row.key===key&&row.condition!=='dead'&&(!best||(row.lv??1)>(best.lv??1))?row:best,null);
 return row?fleetCard(fleet,row.id):null;
}
export const ownsEncounterCrew=(fleet,item)=>Boolean(encounterCrew(fleet,item));
export function availableEncounterConsumable(fleet,item){
 return ownsEncounterCrew(fleet,item)?charterConsumables(fleet,item)[0]??null:null;
}
export function consumeEncounterItem(fleet,item){
 const copy=availableEncounterConsumable(fleet,item);
 if(!copy)return false;
 fleet.items=fleet.items.filter(row=>row.id!==copy.id);
 return true;
}
