import {charterConsumables} from './fleet.mjs?v=0.1.205';
const items=Object.freeze({'bounty-poster':'railvow','nightclub-stamp':'keelglass'});
export function ownsEncounterCrew(fleet,item){
 const key=Object.hasOwn(items,item)?items[item]:null;
 return Boolean(key&&fleet?.items.some(row=>row.key===key&&row.condition!=='dead'));
}
export function availableEncounterConsumable(fleet,item){
 return ownsEncounterCrew(fleet,item)?charterConsumables(fleet,item)[0]??null:null;
}
export function consumeEncounterItem(fleet,item){
 const copy=availableEncounterConsumable(fleet,item);
 if(!copy)return false;
 fleet.items=fleet.items.filter(row=>row.id!==copy.id);
 return true;
}
