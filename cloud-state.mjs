import {isOriginalEternal,isSeasonZeroTherian} from './roster.mjs?v=0.1.201';
import {isAstralGodItem} from './astral-god-items.mjs?v=0.1.188';
import {isMythicGodItem} from './mythic-god-items.mjs?v=0.1.187';
import {isLegendaryGodItem} from './legendary-god-items.mjs?v=0.1.186';
import {isEpicGodItem} from './epic-god-items.mjs?v=0.1.185';
import {NEW_CHARTER_GEAR} from './charter-gear-release.mjs?v=0.1.184';
import {CHARTER_RELEASE_CREW} from './charter-crew-release.mjs?v=0.1.183';
import {NEW_CHARTER_PARTS} from './charter-parts-release.mjs?v=0.1.182';
import {CHARTER_CARRIER_VARIANTS} from './fleet.mjs?v=0.1.189';
import {PLANET_STRUCTURES,planetCardKey} from './colonies.mjs?v=0.1.182';
const newPlanetKeys=new Set(PLANET_STRUCTURES.filter(c=>c.rarity!=='Common').map(c=>c.key));
const newFleetKeys=new Set([...NEW_CHARTER_GEAR.map(c=>c.key),...CHARTER_RELEASE_CREW.map(c=>c.key),...NEW_CHARTER_PARTS.map(c=>c.key),
 ...CHARTER_CARRIER_VARIANTS.map(([k])=>k),...[...newPlanetKeys].map(planetCardKey)]);
const newCharterContent=state=>[state.fleet?.items,state.fleet?.memorial].some(rows=>Array.isArray(rows)&&rows.some(row=>newFleetKeys.has(row?.key)))||
 (Array.isArray(state.colonies)&&state.colonies.some(p=>Array.isArray(p?.plots)&&p.plots.some(plot=>newPlanetKeys.has(plot?.key))));
const cleanName=name=>typeof name==='string'&&/^[A-Za-z][A-Za-z0-9_-]{2,19}$/.test(name)&&!['admin','pack','moderator','anonymous'].includes(name.toLowerCase());
export const validCommanderName=cleanName;
export const accountSaveKey=(guestKey,id)=>guestKey+':account:'+id;
export function decodeAccountSave(raw){
 try{const r=JSON.parse(raw);if(r?.state&&Number.isSafeInteger(r.revision)&&r.revision>=0)return r;}catch{}
 return null;
}
export function startupSave(remote,local,guest,fresh){
 if(!remote?.found)return {state:local?.state??guest??fresh,revision:0,dirty:true,conflict:null};
 const cloud={state:remote.state,revision:remote.revision};
 if(!local?.dirty)return {...cloud,dirty:false,conflict:null};
 if(local.revision===cloud.revision)return {...local,conflict:null};
 return {...local,conflict:cloud};
}
export function cloudError(error){
 const code=error?.code;
 if(code==='email_address_not_authorized'||code==='over_email_send_rate_limit'||code==='unexpected_failure')return 'PACK can’t send that confirmation email right now. No progress has been changed.';
 if(code==='23505')return 'That commander name is taken. Choose another.';
 if(code==='email_not_confirmed')return 'Confirm your email first, then sign in.';
 if(code==='invalid_credentials')return 'Email or password is incorrect.';
 if(code==='weak_password')return 'Choose a stronger password.';
 if(error?.details==='PACK_CHARTER_CLIENT_OUTDATED')return 'Update PACK or use the web game to save your new Charter collection.';
 if(error?.details==='PACK_EPIC_RELIC_CLIENT_OUTDATED')return 'Update PACK or use the web game to save your Epic God Items.';
 if(error?.details==='PACK_SEASON_ZERO_THERIAN_CLIENT_OUTDATED')return 'Update PACK or use the web game to save the new Season 0 Therians.';
 if(error?.details==='PACK_ORIGINAL_ETERNAL_CLIENT_OUTDATED')return 'Update PACK or use the web game to save your original Eternal Fates.';
 if(error?.details==='PACK_ASTRAL_RELIC_CLIENT_OUTDATED')return 'Update PACK or use the web game to save your Celestial and Eternal God Items.';
 if(error?.details==='PACK_MYTHIC_RELIC_CLIENT_OUTDATED')return 'Update PACK or use the web game to save your Mythic God Items.';
 if(error?.details==='PACK_LEGENDARY_RELIC_CLIENT_OUTDATED')return 'Update PACK or use the web game to save your Legendary God Items.';
 if(code==='22023')return 'That could not be saved. Check the details and try again.';
 return 'Couldn’t reach PACK online. Your browser progress is unchanged.';
}


export function compactPackSave(state){
 const out={...structuredClone(state),infiniteSaveVersion:1,seasonZeroTherianSaveVersion:1,seasonZeroTherianOwned:Array.isArray(state.owned)&&state.owned.some(f=>isSeasonZeroTherian(f?.name)),originalEternalSaveVersion:1,originalEternalOwned:Array.isArray(state.owned)&&state.owned.some(f=>isOriginalEternal(f?.name)),charterReleaseVersion:1,charterReleaseOwned:newCharterContent(state),epicRelicSaveVersion:1,epicRelicOwned:Array.isArray(state.itemInventory)&&state.itemInventory.some(c=>isEpicGodItem(c?.slug)),astralRelicSaveVersion:1,astralRelicOwned:Array.isArray(state.itemInventory)&&state.itemInventory.some(c=>isAstralGodItem(c?.slug)),mythicRelicSaveVersion:1,mythicRelicOwned:Array.isArray(state.itemInventory)&&state.itemInventory.some(c=>isMythicGodItem(c?.slug)),legendaryRelicSaveVersion:1,legendaryRelicOwned:Array.isArray(state.itemInventory)&&state.itemInventory.some(c=>isLegendaryGodItem(c?.slug))};
 // Combat values are derived from name, rarity, level and ascension on load.
 // Keep every actual card, copy ID, equipped slot, and extra persisted field.
 if(Array.isArray(out.owned))out.owned=out.owned.map(({hp,atk,heal,symbol,role,klass,...card})=>card);
 return out;
}
export const isPackSaveSizeError=error=>/PACK save exceeds/i.test(error?.message??'')||error?.status===413;
