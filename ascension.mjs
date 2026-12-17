import {innateGodItemRarity} from './god-item-additions.mjs?v=0.1.175';
// These are Unit sinks. Ascension never changes pack odds or takes any Gems.
export const ASCENSION_RARITIES=Object.freeze(['Common','Uncommon','Rare','Epic','Legendary','Mythic','Celestial','Eternal']);
export const ASCENSION_COSTS=Object.freeze([100000,250000,750000,2000000,6000000,20000000,75000000]);
export const GOD_ASCENSION_BONUS=1.10;
export const itemRarity=copy=>Math.max(innateGodItemRarity(copy?.slug??copy?.id),
 Number.isInteger(copy?.r)&&copy.r>=0&&copy.r<ASCENSION_RARITIES.length?copy.r:0);
