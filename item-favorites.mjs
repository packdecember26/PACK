// Gear/parts are unique copies; consumables are favorited as whole stacks.
export const isFavoriteItem=(state,id)=>Array.isArray(state.favoriteItems)&&state.favoriteItems.includes(id);
export const isFavoriteConsumable=(fleet,key)=>Array.isArray(fleet.favoriteConsumables)&&fleet.favoriteConsumables.includes(key);
export function normalizeItemFavorites(raw,valid){
 if(!Array.isArray(raw))return [];
 const allowed=new Set(valid);
 return [...new Set(raw)].filter(id=>allowed.has(id));
}
function toggle(state,field,id){
 const list=Array.isArray(state[field])?state[field]:[];
 const enabled=!list.includes(id);
 state[field]=enabled?[...list,id]:list.filter(x=>x!==id);
 return enabled;
}
export function toggleGodItemFavorite(s,id){
 if(!s.itemInventory?.some(c=>c.id===id))return null;
 return toggle(s,'favoriteItems',id);
}
export function toggleCharterItemFavorite(f,card){
 if(!['gear','part'].includes(card?.kind)||!f.items?.some(c=>c.id===card.id&&c.key===card.key))return null;
 return toggle(f,'favoriteItems',card.id);
}
export function toggleConsumableFavorite(f,key){
 if(typeof key!=='string'||!f.items?.some(c=>c.key===key))return null;
 return toggle(f,'favoriteConsumables',key);
}
