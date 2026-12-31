import {isOriginalEternal} from './roster.mjs?v=0.1.215';
import {isAstralGodItem,astralGodRarity} from './astral-god-items.mjs?v=0.1.188';
import {isMythicGodItem} from './mythic-god-items.mjs?v=0.1.187';
import {isLegendaryGodItem} from './legendary-god-items.mjs?v=0.1.186';
import {isEpicGodItem} from './epic-god-items.mjs?v=0.1.185';
import {RELEASE_RELICS} from './uncommon-relics.mjs?v=0.1.215';
import {isTherian,isRareExpansionFate,isLegendaryExpansionFate,isSeasonZeroTherian} from './roster.mjs?v=0.1.215';
import {newSave,normalizeSave,team,squadSlots,itemSlots,catalogFates,MAX_FATE_LEVEL,createBattle} from './engine.mjs?v=0.1.224';
import {itemById,canEquipItem} from './items.mjs?v=0.1.189';
import {stepSpatial,MAX_FIGHT_MS} from './spatial.mjs?v=0.1.223';
import {normalizeRanked,settleRanked} from './ranked.mjs?v=0.1.216';

import {itemRarity} from './ascension.mjs?v=0.1.188';

const LEGACY_ITEMS=new Set([
 'magic-twin-chalice','yellow-funeral-flowers','barbed-silver-jewelry',
 'kept-promise-ring','templar-crossbow','ritual-shield-scroll',
 'white-war-banner','bloodied-iron-mask','tattered-black-cloak'
]);
const catalog=new Map(catalogFates().map(f=>[f.name,f]));
const candidates=[...catalog.values()].filter(f=>f.r===0&&!isTherian(f));
export const DEPLOYED_RANKED_VERSION=4,RANKED_UPGRADE_VERSION=5,RANKED_CLASS_VERSION=6,RANKED_CHALLENGE_VERSION=7,RANKED_INFINITE_VERSION=8,RANKED_ALLY_SCROLL_VERSION=9,RANKED_THERIAN_VERSION=10,RANKED_BASIC_ACTION_VERSION=11,RANKED_GODDESS_ABILITY_VERSION=12,RANKED_RARE_ROSTER_VERSION=13,RANKED_LEGENDARY_ROSTER_VERSION=14,RANKED_ELITE_VERSION=15,RANKED_RELEASE_RELICS_VERSION=16,RANKED_HIGH_SIGNATURES_VERSION=17,RANKED_EPIC_RELICS_VERSION=18,RANKED_LEGENDARY_RELICS_VERSION=19,RANKED_MYTHIC_RELICS_VERSION=20,RANKED_ASTRAL_RELICS_VERSION=21,RANKED_ORIGINAL_ETERNALS_VERSION=22,RANKED_SEASON_ZERO_THERIAN_VERSION=23,RANKED_MEMNON_LAST_STAND_VERSION=24,RANKED_HEALER_FOLLOW_VERSION=25,RANKED_HIGH_RARITY_POWER_VERSION=26,RANKED_TRIANGLE_VERSION=27,RANKED_CURRENT_VERSION=RANKED_TRIANGLE_VERSION;
export function deployedRankedLineup(state,version=DEPLOYED_RANKED_VERSION){
 const slots=squadSlots(state);
 return team(state).map(f=>({id:f.id,name:f.name,r:f.r,slot:slots.indexOf(f.id),...(version>=RANKED_UPGRADE_VERSION?{lv:f.lv,ascended:f.ascended===true}:{})}));
}
export function exactDeployedRankedLineup(lineup,version=DEPLOYED_RANKED_VERSION){
 return Array.isArray(lineup)&&lineup.length>=1&&lineup.length<=3&&
  lineup.every(f=>f&&Number.isSafeInteger(f.id)&&f.id>0&&catalog.has(f.name)&&(!isOriginalEternal(f.name)||version>=RANKED_ORIGINAL_ETERNALS_VERSION&&f.r===7)&&(!isSeasonZeroTherian(f.name)||version>=RANKED_SEASON_ZERO_THERIAN_VERSION)&&(!isRareExpansionFate(f.name)||version>=RANKED_RARE_ROSTER_VERSION&&f.r>=2)&&(!isLegendaryExpansionFate(f.name)||version>=RANKED_LEGENDARY_ROSTER_VERSION&&f.r>=4)&&Number.isInteger(f.r)&&f.r>=0&&f.r<=(version>=RANKED_INFINITE_VERSION?8:7)&&(f.r===8)===(catalog.get(f.name).r===8)&&Number.isInteger(f.slot)&&f.slot>=0&&f.slot<=2&&
    (version<RANKED_UPGRADE_VERSION||(Number.isInteger(f.lv)&&f.lv>=1&&f.lv<=MAX_FATE_LEVEL&&typeof f.ascended==='boolean'&&
      (!f.ascended||f.r>0&&f.lv===MAX_FATE_LEVEL))))&&
  new Set(lineup.map(f=>f.id)).size===lineup.length&&new Set(lineup.map(f=>f.slot)).size===lineup.length;
}
export const sameDeployedRankedLineup=(a,b,version=DEPLOYED_RANKED_VERSION)=>exactDeployedRankedLineup(a,version)&&exactDeployedRankedLineup(b,version)&&a.length===b.length&&
 a.every((f,i)=>f.id===b[i].id&&f.name===b[i].name&&f.r===b[i].r&&f.slot===b[i].slot&&
   (version<RANKED_UPGRADE_VERSION||f.lv===b[i].lv&&f.ascended===b[i].ascended));
export const ONLINE_GODS=Object.freeze(candidates.map(f=>Object.freeze({name:f.name,klass:f.klass})));
const valid=new Set(ONLINE_GODS.map(f=>f.name));
// Never fill an empty slot. Rank still uses its normalized Common roster.
export function rankedGods(names){
 return Array.isArray(names)?names.slice(0,3).filter(n=>valid.has(n)):[];
}
export const exactRankedGods=names=>Array.isArray(names)&&names.length>=1&&names.length<=3&&names.every(n=>valid.has(n));
export function rankedLineup(deployed,preferred){
 const actual=rankedGods(deployed);
 return exactRankedGods(preferred)&&preferred.length===actual.length?preferred.slice():actual;
}
export function matchRng(seed){
 let key=seed>>>0;
 return ()=>((key=(Math.imul(key,1664525)+1013904223)>>>0)/4294967296);
}
export function onlineLoadoutFromSave(raw,version=1){
 const state=normalizeSave(raw);
 const deployed=team(state);
 const lineup=version>=DEPLOYED_RANKED_VERSION?deployedRankedLineup(state,version):null;
 return {...(lineup?{lineup}:{}),gods:lineup?lineup.map(f=>f.name):deployed.map(f=>ONLINE_GODS.find(g=>g.klass===f.klass)?.name),
  gear:deployed.map(f=>itemSlots(state,f.id).filter(c=>c&&(version>=RANKED_RELEASE_RELICS_VERSION||!RELEASE_RELICS.includes(c.slug))&&(version>=RANKED_EPIC_RELICS_VERSION||!isEpicGodItem(c.slug))&&(version>=RANKED_LEGENDARY_RELICS_VERSION||!isLegendaryGodItem(c.slug))&&(version>=RANKED_MYTHIC_RELICS_VERSION||!isMythicGodItem(c.slug))&&(version>=RANKED_ASTRAL_RELICS_VERSION||!isAstralGodItem(c.slug))).map(copy=>({
   slug:copy.slug,lv:copy.lv,r:version>=2?itemRarity(copy):copy.r??0
  })))};
}
export function onlineGearSnapshot(names,gear,version=1){
 return names.map((name,i)=>{
  if(version>=RANKED_THERIAN_VERSION&&isTherian(catalog.get(name)))return [];
  const klass=version>=DEPLOYED_RANKED_VERSION?catalog.get(name)?.klass:ONLINE_GODS.find(g=>g.name===name)?.klass;
  const seen=new Set();
  const valid=(Array.isArray(gear?.[i])?gear[i]:[]).slice(0,4).flatMap((c,j)=>{
   if(!c||!itemById.has(c.slug)||(version<2&&!LEGACY_ITEMS.has(c.slug))||(version<RANKED_RELEASE_RELICS_VERSION&&RELEASE_RELICS.includes(c.slug))||(isEpicGodItem(c.slug)&&(version<RANKED_EPIC_RELICS_VERSION||c.r<3))||(isLegendaryGodItem(c.slug)&&(version<RANKED_LEGENDARY_RELICS_VERSION||c.r<4))||(isMythicGodItem(c.slug)&&(version<RANKED_MYTHIC_RELICS_VERSION||c.r<5))||(isAstralGodItem(c.slug)&&(version<RANKED_ASTRAL_RELICS_VERSION||c.r<astralGodRarity(c.slug)))||seen.has(c.slug)||!Number.isInteger(c.lv)||c.lv<1||c.lv>99||!Number.isInteger(c.r)||c.r<0||c.r>7)return [];
   seen.add(c.slug);
   return [{id:-(50+i*4+j),slug:c.slug,lv:c.lv,r:c.r}];
  });
  const book=version>=2&&valid.find(c=>c.slug==='subclassing-textbook'&&c.r>=2&&canEquipItem(c.slug,klass));
  let offClass=book?(book.lv===99?3:1):0;
  return valid.filter(c=>canEquipItem(c.slug,klass)||(offClass>0&&Boolean(offClass--)));
 });
}
export function createOnlineBattle(elo,names,seed,gear=null,version=1,lineup=null){
 const s=newSave(),exact=version>=DEPLOYED_RANKED_VERSION,upgraded=version>=RANKED_UPGRADE_VERSION;
 if(exact?(!exactDeployedRankedLineup(lineup,version)||lineup.length!==names?.length||!lineup.every((f,i)=>f.name===names[i])):
  !exactRankedGods(names))throw Error('Choose one to three eligible Gods');
 s.ranked=normalizeRanked({elo});
 if(exact){
  // Rebuild stats through the same formula used on loading any Fate.
  // V4 replays still use their original normalized base stats.
  s.owned=upgraded?normalizeSave({owned:lineup,team:lineup.map(f=>f.id)},{highRarityPower:version>=RANKED_HIGH_RARITY_POWER_VERSION}).owned:lineup.map(({id,name,r})=>{
   const fate=catalog.get(name),base=candidates.find(c=>c.klass===fate.klass);
   return {...fate,id,r,lv:1,hp:base.hp,atk:base.atk,heal:base.heal};
  });
  s.team=lineup.map(f=>f.id);
  s.formation=Array(3).fill(null);
  for(const f of lineup)s.formation[f.slot]=f.id;
 }else{
  s.owned=names.map((name,index)=>({...candidates.find(f=>f.name===name),id:index+1}));
  s.team=[2,1,3].filter(id=>id<=names.length);s.formation=[names.length>=2?2:null,1,names.length>=3?3:null];
 }
 const gearByFate=Object.fromEntries(onlineGearSnapshot(names,gear,version).map((copies,i)=>[s.owned[i].id,copies]));
 return createBattle(s,'ranked',matchRng(seed),undefined,{rankedGearByFate:gearByFate,triangleBalance:version>=RANKED_TRIANGLE_VERSION,itemAbilityScaling:version>=3,releaseRelics:version>=RANKED_RELEASE_RELICS_VERSION,epicGodItems:version>=RANKED_EPIC_RELICS_VERSION,legendaryGodItems:version>=RANKED_LEGENDARY_RELICS_VERSION,mythicGodItems:version>=RANKED_MYTHIC_RELICS_VERSION,astralGodItems:version>=RANKED_ASTRAL_RELICS_VERSION,originalEternals:version>=RANKED_ORIGINAL_ETERNALS_VERSION,highSignatures:version>=RANKED_HIGH_SIGNATURES_VERSION,signatureScaling:upgraded,fullGoddessScaling:version>=RANKED_GODDESS_ABILITY_VERSION,rareRosterExpansion:version>=RANKED_RARE_ROSTER_VERSION,legendaryRosterExpansion:version>=RANKED_LEGENDARY_ROSTER_VERSION,classRedesign:version>=RANKED_CLASS_VERSION,rankedChallenge:version>=RANKED_CHALLENGE_VERSION,rankedElite:version>=RANKED_ELITE_VERSION,infiniteSignatures:version>=RANKED_INFINITE_VERSION,legacyRitualScroll:version<RANKED_ALLY_SCROLL_VERSION,therianCombat:version>=RANKED_THERIAN_VERSION,memnonLastStand:version>=RANKED_MEMNON_LAST_STAND_VERSION,basicActionKits:version>=RANKED_BASIC_ACTION_VERSION,healerFollow:version>=RANKED_HEALER_FOLLOW_VERSION,highRarityPower:version>=RANKED_HIGH_RARITY_POWER_VERSION});
}
export const ONLINE_TICK=40;
export function stepOnline(b,ms){
 b.onlineDebt=(b.onlineDebt??0)+ms;
 b.actions=[];
 const history=[];
 while(b.onlineDebt>=ONLINE_TICK){
  b.onlineDebt-=ONLINE_TICK;
  const status=stepSpatial(b,ONLINE_TICK);
  history.push(...b.actions);
  if(status){b.actions=history;return status;}
 }
 b.actions=history;return null;
}
export function scoreOnlineBattle(data){
 const record=normalizeRanked(data),b=createOnlineBattle(record.elo,data.gods,data.seed,data.gear,data.loadoutVersion,data.lineup);
 let status=null;
 for(let ms=0;ms<=MAX_FIGHT_MS+3040&&!status;ms+=ONLINE_TICK)status=stepOnline(b,ONLINE_TICK);
 if(!status)throw Error('Ranked match did not finish');
 const won=status==='win',change=settleRanked(record,b.ranked,won);
 return {won,record:change.record,ranked:change.result};
}
