import {normalizeBlueTwentyOne} from './blue-twenty-one.mjs?v=0.1.224';
import {normalizeVowrailBounty} from './vowrail-bounty.mjs?v=0.1.224';
import {isFavoriteItem,isFavoriteConsumable,normalizeItemFavorites} from './item-favorites.mjs?v=0.1.200';
import {equipmentSaleQuote,sameEquipmentSale,orderedEquipmentSales} from './equipment-sale.mjs?v=0.1.86';
import {normalizeItemMarket,normalizeMarketSales,charterMarketKey,consumableMarketKey,marketSellValue,recordMarketSale} from './item-market.mjs?v=0.1.222';
import {fusionValue,saleAdjustmentFields,adjustedSale,fusedSaleAdjustment,levelFusionPlan} from './fusion-value.mjs?v=0.1.219';
import {exactTenQuote,UPGRADE_BATCH} from './batch-upgrade.mjs?v=0.1.46';
import {ASCENSION_COSTS,ASCENSION_RARITIES,GOD_ASCENSION_BONUS,itemRarity} from './ascension.mjs?v=0.1.188';
import {grantProgressXP,normalizeProgressXP} from './gem-progress.mjs?v=0.1.217';
import {battleSpeed} from './battle-speed.mjs?v=0.1.20';
import {colonyState,colonyBonuses,hasPlanetStructure,packExperience,packStock,takeBankedPack,findSideCharterPack} from './colonies.mjs?v=0.1.218';
import {BANDIT_CHANCE,BANDIT_ELIMINATION,banditByName,banditByKey,banditByPortrait} from './bandits.mjs?v=0.1.218';
import {charterEnemyRoster} from './charter-enemies.mjs?v=0.1.218';
import {carrierBoard,circuitSolved,DERELICT_REWARD_MULTIPLIER} from './carrier-terminal.mjs?v=0.1.218';
import {normalizeRanked,rankedOpponent,rankedProfile,rankedChallengeProfile,rankedEliteProfile,rankedInactivity,settleLocalRanked,rankedRewards,rankedReceipts,quickMatchRewards} from './ranked.mjs?v=0.1.216';
import {ITEMS,itemById,canEquipItem,validGodItemSlots} from './items.mjs?v=0.1.189';
import {detourState,combatDetour,resolveCombatDetour,carrierDetour,finishCarrierDetour} from './route-detours.mjs?v=0.1.224';
import {crewStatScale,findCrewSpecialLoot,findDerelictStardust,bountyPosterMultiplier,charterBoostExpiry,starshipPerks,DEFAULT_ACCOUNT_NAME,newFleet,normalizeFleet,syncCarrierLevel,orderSpareShip,releaseSpareShip,settleSpareShips,settleMoraleRetirements,PASSIVE_REWARD,voyageStats,activeStarship,findShipCargo,grantDerelictCache,shipUnitShare,creditShipUnits,claimFleetUnits,shipLogistics,recordCharterVictory,settleCrewCasualties,destroyLostStarship,shipHasPilot,shipRepairUntil,fleetCard,collectBandit,banditBonuses,recordShipExpedition,shipRetirementLoadout,removeRetiredShip,charterCardSaleValue,charterConsumableSale,RETIRE_UNITS_PER_VOYAGE} from './fleet.mjs?v=0.1.224';
import {voyageState,newRouteSeed,systemWaypoint,clearWaypoint,seedOf,voyageOf,selectGalaxy,galaxyUnlocked,galaxyIndex,galaxyDifficulty,galaxyRewardMultiplier,facesGods,GOD_POINT,FIRST_SILVER_GOD,discoveredGalaxies,galaxyId,markDefeat,ORIGIN_LENGTH} from './charter.mjs?v=0.1.218';
import {ROSTER,rarityPools,battleRarityPool,standardPackFateAt,standardOrdinaryPools,standardPackPools,STANDARD_THERIAN_CHANCE,canonicalFateName,THERIAN_TYPE,therianFirst,isTherian,godRarityRank,previousGodRarity,isOriginalEternal} from './roster.mjs?v=0.1.215';
import {CLASS,classOf} from './classes.mjs?v=0.1.215';
import {fighterRole,startSpatial,stepSpatial} from './spatial.mjs?v=0.1.223';
import {rollsShipDuel} from './starship-combat.mjs?v=0.1.35';
export {fighterRole};
export const SAVE_KEY='pack-clean-001';
export const PACK_COST=1000;
export const STARTING_UNITS=5000;
export const MAX_FATE_LEVEL=99;
export const INFINITE_RARITY=8, ETERNAL_RARITY=7;
// One ticket is 0.000000001% per Standard draw. Only Common absorbs rounding/reserved share.
export const STANDARD_PACK_TICKETS=100_000_000_000;
export const INFINITE_DROP_TICKETS=1000, ETERNAL_DROP_TICKETS=10;
export const INFINITE_DROP_PERCENT=100*INFINITE_DROP_TICKETS/STANDARD_PACK_TICKETS;
export const R=[
 ['Common',64.9899-INFINITE_DROP_PERCENT-100*ETERNAL_DROP_TICKETS/STANDARD_PACK_TICKETS,'#a1a1a1',1],['Uncommon',23,'#bababa',1.5],['Rare',9,'#d0d0d0',2.4],['Epic',2.5,'#e6e6e6',4],['Legendary',.5,'#f9f9f9',7],
 ['Mythic',.01,'#ff9aae',11],['Celestial',.0001,'#90f4ff',18],['Eternal',100*ETERNAL_DROP_TICKETS/STANDARD_PACK_TICKETS,'#fff7ff',30],['Infinite',INFINITE_DROP_PERCENT,'#d5eaff',50]
];
export const STANDARD_PACK_WEIGHTS=Object.freeze(R.map(([,odds])=>Math.round(odds*STANDARD_PACK_TICKETS/100)));
const effectiveStandardWeights=STANDARD_PACK_WEIGHTS.slice();
for(let tier=1;tier<effectiveStandardWeights.length;tier++)if(!standardOrdinaryPools[tier].length){
 const therianWeight=standardPackPools[tier].length?Math.round(STANDARD_PACK_WEIGHTS[tier]*STANDARD_THERIAN_CHANCE):0;
 effectiveStandardWeights[0]+=effectiveStandardWeights[tier]-therianWeight;
 effectiveStandardWeights[tier]=therianWeight;
}
export const STANDARD_PACK_DROP_PERCENTS=Object.freeze(effectiveStandardWeights.map(weight=>100*weight/STANDARD_PACK_TICKETS));
const SYMBOL={Cleric:'✟',Assassin:'♠',Priestess:'✧',Warrior:'†',Knight:'☾',Guardian:'♜',Paladin:'♛',Templar:'✥',Healer:'✧'};
export const N=ROSTER.map(([name,,klass])=>[name,SYMBOL[klass],CLASS[klass][1]==='Flanker'?'Damage':CLASS[klass][1]]);
export const CHARTER=[
 {name:'Rust Gate',hint:'Your first fight. Take the squad you pulled.',reward:160,xp:30,enemy:[['Gate Guard','◆','Tank',86,13],['Scrapper','✦','Damage',65,16]]},
 {name:'Glass Yard',hint:'Heavy hits from two directions. A Tank can keep the squad standing.',reward:200,xp:35,enemy:[['Glass Knight','◆','Tank',106,13],['Razor','✦','Damage',68,14],['Gleam','✧','Support',55,7,7]]},
 {name:'Ash Relay',hint:'A Support keeps allies alive. Try a different lead if you get stuck.',reward:250,xp:40,enemy:[['Cinder Guard','◆','Tank',118,14],['Ash Hunter','✦','Damage',72,16],['Ember','✧','Support',57,8,8]]},
 {name:'Black Meridian',hint:'A light patrol is guarding the way into deep space.',reward:340,xp:50,enemy:[['Meridian Warden','♜','Tank',130,16],['Void Fang','✦','Damage',75,18],['Veil','✧','Support',58,9,8]]}
];
const veilSeed=origin=>seedOf(origin^0x8f114a61)||1;
export const newSave=()=>{const seed=newRouteSeed();return {accountName:DEFAULT_ACCOUNT_NAME,anonymousCommander:true,battleSpeed:1,units:STARTING_UNITS,gems:0,merchant:null,itemMarket:{},marketSales:{},starterClaimed:false,starterBalanceVersion:1,xp:0,level:1,ranked:normalizeRanked(),owned:[],equipment:{},itemInventory:[],favoriteItems:[],itemLoadout:{},itemSeq:0,relics:[],relicStops:0,relicDry:0,fleet:newFleet(),colonies:[],packsOwned:{standard:0,charter:0},detours:{},team:[],formation:[null,null,null],seq:0,wins:0,opened:0,cleared:0,innerSeen:null,innerBlocked:null,galaxy:'origin',extraVoyages:{},voyage:voyageState({seed,legacyThrough:-1}),veilVoyage:voyageState({seed:veilSeed(seed),legacyThrough:-1})};};
export function chosenUsername(input){
 const name=typeof input==='string'?input.normalize('NFKC').trim():'';
 return /^\p{L}[\p{L}\p{N}_-]{2,19}$/u.test(name)?name:null;
}
const int=(v,f=0)=>Number.isSafeInteger(v)&&v>=0?v:f;
function migrateStartingUnits(v){
 const starterOnly=v.owned.length===3&&v.opened===3&&new Set(v.owned.map(f=>f?.name)).size===3&&v.owned.every(f=>['Chapel','Greyblade','Ivory'].includes(f?.name)&&f.r===0&&f.lv===1);
 if(v.starterBalanceVersion!==1&&v.units===1000&&v.level===1&&v.xp===0&&!(v.wins>0)&&!(v.cleared>0)&&!(v.fleet?.opened>0)&&!v.fleet?.ships?.length&&((v.opened===0&&!v.owned.length)||starterOnly))return STARTING_UNITS;
 return int(v.units,STARTING_UNITS);
}
export function normalizeSave(v,{highRarityPower=true}={}){
 if(!v||!Array.isArray(v.owned)||!Array.isArray(v.team))return newSave();
 const s=newSave(), seen=new Set();
 s.gems=int(v.gems);
 s.itemMarket=normalizeItemMarket(v.itemMarket);
 s.marketSales=normalizeMarketSales(v.marketSales);
 s.merchant=Number.isSafeInteger(v.merchant?.hour)&&Array.isArray(v.merchant?.sold)?{hour:v.merchant.hour,revisions:Object.fromEntries(['charter','god','consumables'].flatMap(shop=>{
  const n=v.merchant.revisions?.[shop];return Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(v.merchant.hour+n)?[[shop,n]]:[];
 })),sold:[...new Set(v.merchant.sold.filter(id=>typeof id==='string'&&id.length<=90))].slice(0,9)}:null;
 s.ranked=normalizeRanked(v.ranked);
 s.onlineRankAuto=v.onlineRankAuto!==false;
 s.onlineGods=Array.isArray(v.onlineGods)?v.onlineGods.filter(x=>typeof x==='string'&&x.length<=40).slice(0,3):[];
 s.onlineRankReceipts=rankedReceipts(v.onlineRankReceipts);
 s.anonymousCommander=v.anonymousCommander!==false;
 s.battleSpeed=battleSpeed(v.battleSpeed);
 s.owned=v.owned.flatMap(f=>{
  const i=N.findIndex(x=>x[0]===canonicalFateName(f?.name));
  if(i<0||!Number.isSafeInteger(f.id)||f.id<1||seen.has(f.id)||!Number.isInteger(f.r)||!R[f.r])return [];
  const originalTier=ROSTER[i][3];
  if(isOriginalEternal(ROSTER[i][0])&&f.r!==ETERNAL_RARITY)return [];
  // Infinite is a true card tier: no ordinary card can become Infinite via a save,
  // and an Infinite design must never be downgraded to an Eternal design.
  if((originalTier===INFINITE_RARITY)!==(f.r===INFINITE_RARITY))return [];
  seen.add(f.id);return [{...cardStats(i,f.r,f.id,Math.min(MAX_FATE_LEVEL,Math.max(1,int(f.lv,1))),f.r>0&&f.r<=ETERNAL_RARITY&&f.lv===MAX_FATE_LEVEL&&f.ascended===true,highRarityPower),...saleAdjustmentFields(f)}];
 });
 s.equipment=v.itemLoadout?{}:normalizeEquipment(v.equipment,s.owned);
 s.relics=[...new Set([...(Array.isArray(v.relics)?v.relics:[]),...Object.keys(s.equipment)])].filter(id=>itemById.has(id));
 normalizeItemCopies(s,v);
 s.favoriteItems=normalizeItemFavorites(v.favoriteItems,s.itemInventory.map(c=>c.id));
 s.relicStops=int(v.relicStops);s.relicDry=Math.min(4,int(v.relicDry));
 s.team=[...new Set(v.team)].filter(id=>seen.has(id)).slice(0,3);
 setSquadSlots(s,squadSlots({...s,formation:v.formation}));
 for(const k of ['units','xp','level','seq','wins','opened','cleared'])s[k]=int(v[k],s[k]);
 normalizeProgressXP(s);
 s.seq=s.owned.reduce((max,f)=>Math.max(max,f.id),s.seq);
 s.opened=Math.max(s.owned.length,s.opened);s.cleared=Math.min(CHARTER.length,s.cleared);
 s.favoriteFates=Array.isArray(v.favoriteFates)?[...new Set(v.favoriteFates)].filter(id=>seen.has(id)):[];
 s.skipSaleConfirmation=Array.isArray(v.skipSaleConfirmation)?[...new Set(v.skipSaleConfirmation)].filter(r=>Number.isInteger(r)&&r>=0&&r<R.length):[];
 s.units=migrateStartingUnits(v);
 s.starterClaimed=typeof v.starterClaimed==='boolean'?v.starterClaimed:(s.opened>0||s.owned.length>0);
 if(s.cleared===CHARTER.length)s.voyage=voyageState(v.voyage);
 else{
  if(v.voyage?.seed)s.voyage=voyageState({seed:v.voyage.seed,legacyThrough:v.voyage.legacyThrough});
  if(v.innerSeen===s.cleared)s.innerSeen=s.cleared;
  if(s.innerSeen!==null&&v.innerBlocked===s.cleared)s.innerBlocked=s.cleared;
 }
 s.veilVoyage=voyageState(v.veilVoyage??{seed:veilSeed(s.voyage.seed),legacyThrough:-1});
 s.legacyVeilAccess=v.legacyVeilAccess===true||Boolean(s.veilVoyage.legs||s.veilVoyage.arrived||v.galaxy==='veil'||v.detours?.veil||v.fleet?.passiveExplored?.veil||Object.values(v.fleet?.orders??{}).some(order=>order?.galaxy==='veil'));
 for(const [id,route] of Object.entries(v.extraVoyages??{}).sort(([a],[b])=>galaxyIndex(a)-galaxyIndex(b)))if(galaxyIndex(id)>=2&&galaxyUnlocked(s,id))s.extraVoyages[id]=voyageState(route);
 selectGalaxy(s,v.galaxy);
 const name=[v.accountName,v.profile?.name,v.username].find(x=>typeof x==='string'&&x.trim());
 s.accountName=name?.trim().slice(0,80)||DEFAULT_ACCOUNT_NAME;
 s.fleet=normalizeFleet(v.fleet,s.accountName);
 const blue=normalizeBlueTwentyOne(v.blueTwentyOne,s.fleet);if(blue)s.blueTwentyOne=blue;
 if(typeof v.blueTwentyOneStop==='string'&&/^[a-z0-9-]+:\d{1,16}:\d{1,16}$/.test(v.blueTwentyOneStop))s.blueTwentyOneStop=v.blueTwentyOneStop;
 const bounty=normalizeVowrailBounty(v.vowrailBounty,s.fleet);if(bounty)s.vowrailBounty=bounty;
 if(typeof v.vowrailLastStop==='string'&&/^[a-z0-9-]+:\d{1,16}:\d{1,16}$/.test(v.vowrailLastStop))s.vowrailLastStop=v.vowrailLastStop;
 s.colonies=colonyState(v.colonies,s.accountName);
 s.packsOwned={standard:packStock(v,'standard'),charter:packStock(v,'charter')};
 syncCarrierLevel(s.fleet,s.level);
 for(const [hull,order] of Object.entries(s.fleet.orders))if(!galaxyUnlocked(s,order.galaxy))releaseSpareShip(s.fleet,Number(hull));
 s.detours=detourState(v.detours);
 s.derelictHacked=v.derelictHacked===true||Object.values(s.detours).some(route=>
  [route,...route.history].some(stop=>stop.nodes.some(node=>node.kind==='derelict'&&stop.completed.includes(node.id))));
 s.ignoreBanditSurrenders=v.ignoreBanditSurrenders===true;
 const captive=v.banditEncounter;
 if(!s.ignoreBanditSurrenders&&banditByKey.has(captive?.key)&&s.fleet.ships.some(ship=>ship.hull===captive.hull))
  s.banditEncounter={key:captive.key,hull:captive.hull,...(typeof captive.alias==='string'&&/^[A-Za-z ]{1,40}$/.test(captive.alias)?{alias:captive.alias}:{})};
 if(Number.isInteger(v.derelictTrial)&&v.derelictTrial>=0&&v.derelictTrial<=2)s.derelictTrial=v.derelictTrial;
 return s;
}
function cardStats(i,r,id,lv=1,ascended=false,highRarityPower=true){
 const [name,symbol,role]=N[i],therian=ROSTER[i][4]===THERIAN_TYPE,boost=(therian?10:1)*(highRarityPower&&r>=5?10:1),statRarity=Math.min(R.length-1,r+(ROSTER[i][5]===undefined?0:ROSTER[i][5]-ROSTER[i][3])),m=R[statRarity][3]*(1+.24*(lv-1))*(ascended?GOD_ASCENSION_BONUS:1);
 return {id,name,symbol,role,klass:classOf({name,role}),r,lv,...(ascended?{ascended:true}:{}),...(therian?{type:THERIAN_TYPE,...(statRarity!==r?{statRarity}:{})}:{}),hp:boost*Math.round(m*(role==='Tank'?180:100)),atk:boost*Math.round(m*(role==='Damage'?40:20)),heal:role==='Support'?boost*Math.round(m*25):0};
}
function realityReplacement(f,roll,rareExpanded,legendaryExpanded,eternalExpanded,highRarityPower){
 const r=previousGodRarity(f.r??0),pool=battleRarityPool(r,rareExpanded,legendaryExpanded,eternalExpanded);
 if(!pool?.length)return null;
 return cardStats(pool[Math.min(pool.length-1,Math.floor(roll*pool.length))],r,f.id,f.lv??1,false,highRarityPower);
}
export function catalogFates(){
 return ROSTER.map((f,index)=>cardStats(index,f[3],-(100+index)));
}
export function roll(rng=Math.random){
 let x=Math.min(STANDARD_PACK_TICKETS-1,Math.max(0,Math.floor(rng()*STANDARD_PACK_TICKETS)));
 for(let i=0;i<STANDARD_PACK_WEIGHTS.length;i++){x-=STANDARD_PACK_WEIGHTS[i];if(x<0)return i;}
 return 0;
}
export const team=s=>s.team.map(id=>s.owned.find(f=>f.id===id)).filter(Boolean);
const SPAWN_ORDER=[1,0,2];
export function squadSlots(s){
 const ids=new Set(team(s).map(f=>f.id)),slots=Array(3).fill(null);
 for(let i=0;i<3;i++){const id=s.formation?.[i];if(ids.delete(id))slots[i]=id;}
 for(const id of ids){const next=SPAWN_ORDER.find(i=>slots[i]===null);if(next!==undefined)slots[next]=id;}
 return slots;
}
function setSquadSlots(s,slots){
 s.formation=slots;s.team=SPAWN_ORDER.map(i=>slots[i]).filter(id=>id!==null);
}
export function toggleSquadFate(s,id){
 const slots=squadSlots(s),index=slots.indexOf(id);
 if(index>=0){slots[index]=null;setSquadSlots(s,slots);return true;}
 const next=SPAWN_ORDER.find(i=>slots[i]===null);
 if(next===undefined||!s.owned.some(f=>f.id===id))return false;
 slots[next]=id;setSquadSlots(s,slots);return true;
}
export function shiftSquadFate(s,id,direction){
 if(direction!==-1&&direction!==1)return false;
 const slots=squadSlots(s),at=slots.indexOf(id),next=at+direction;
 if(at<0||next<0||next>=slots.length)return false;
 [slots[at],slots[next]]=[slots[next],slots[at]];setSquadSlots(s,slots);return true;
}
export const starterAvailable=s=>typeof s.starterClaimed==='boolean'?!s.starterClaimed:(s.opened===0&&s.owned.length===0);
function collect(s,cards){
 s.owned.push(...cards);s.opened+=cards.length;
 for(const f of cards)if(s.team.length<3)toggleSquadFate(s,f.id);
 return cards;
}
export function claimStarter(s){
 if(!starterAvailable(s))return null;
 const cards=['Chapel','Greyblade','Ivory'].map(name=>cardStats(N.findIndex(f=>f[0]===name),0,++s.seq));
 s.starterClaimed=true;
 return collect(s,cards);
}
export function openPack(s,tier=0,rng=Math.random,source='units'){
 if(tier!==0||!['units','gems'].includes(source)||!Number.isSafeInteger(s.seq+1)||(source==='units'&&!packStock(s,'standard')&&s.units<PACK_COST))return null;
 const r=roll(rng),chosen=standardPackFateAt(r,rng());
 if(source==='units'&&!takeBankedPack(s,'standard'))s.units-=PACK_COST;
 grantProgressXP(s,packExperience(s,10),{awardGems:source!=='gems'});
 return collect(s,[cardStats(chosen,ROSTER[chosen][3],++s.seq)]);
}
// Retain single-draw and starter compatibility; bulk purchases are no longer accepted.
export function openPacks(s,n,free=false,rng=Math.random){
 return free?(n===3?claimStarter(s):null):(n===1?openPack(s,0,rng):null);
}
export const ITEM_SLOT_LEVELS=Object.freeze([1,20,50,99]);
const levelSlotCount=f=>ITEM_SLOT_LEVELS.filter(lvl=>lvl<=(f?.lv??1)).length;
export const itemSlotCount=f=>isTherian(f)?0:levelSlotCount(f);
// Recover items from old assignments before validating the modern loadout. This
// also recovers items from old Therian saves without letting them stay equipped.
function normalizeEquipment(assignments,owned){
 const byId=new Map(owned.map(f=>[f.id,f])),assigned=new Map();
 const result={};
 for(const item of ITEMS){
  const id=assignments?.[item.id],f=byId.get(id),used=assigned.get(id)??0;
  if(f&&used<levelSlotCount(f)){result[item.id]=id;assigned.set(id,used+1);}
 }
 return result;
}
export const MAX_ITEM_LEVEL=99;
export const fateCanEquipItem=(f,copy,loadout=[])=>Boolean(f&&copy&&!isTherian(f)&&validGodItemSlots(classOf(f),[...loadout,copy],f.r??0).at(-1));
const allowedSlots=(f,copies)=>validGodItemSlots(classOf(f),copies,f.r??0);
export const itemUpgradeCost=copy=>80*copy.lv;
export function grantGodMerchantItem(s,slug){
 if(!itemById.has(slug)||!Number.isSafeInteger((s.itemSeq??0)+1))return null;
 const copy=addItemCopy(s,slug);
 if(!s.relics.includes(slug))s.relics.push(slug);
 return copy;
}
function addItemCopy(s,slug){
 const r=itemRarity({slug}),copy={id:++s.itemSeq,slug,lv:1,...(r?{r}:{})};s.itemInventory.push(copy);return copy;
}
function ensureItemCopies(s){
 for(const slug of s.relics??[])if(itemById.has(slug)&&!s.itemInventory.some(c=>c.slug===slug))addItemCopy(s,slug);
}
function syncLegacyEquipment(s){
 s.equipment={};
 for(const f of s.owned)for(const copy of itemSlots(s,f.id))if(copy&&!(copy.slug in s.equipment))s.equipment[copy.slug]=f.id;
}
function normalizeItemCopies(s,v){
 const ids=new Set();
 s.itemInventory=(Array.isArray(v.itemInventory)?v.itemInventory:[]).flatMap(c=>{
  if(!c||!Number.isSafeInteger(c.id)||c.id<1||ids.has(c.id)||!itemById.has(c.slug))return [];
  const r=itemRarity({slug:c.slug,r:c.lv===MAX_ITEM_LEVEL?c.r:undefined});
  ids.add(c.id);return [{id:c.id,slug:c.slug,lv:Math.min(MAX_ITEM_LEVEL,Math.max(1,int(c.lv,1))),...(r?{r}:{}),...saleAdjustmentFields(c)}];
 });
 s.itemSeq=s.itemInventory.reduce((max,c)=>Math.max(max,c.id),int(v.itemSeq));
 for(const {slug} of s.itemInventory)if(!s.relics.includes(slug))s.relics.push(slug);
 ensureItemCopies(s);
 const used=new Set();
 for(const f of s.owned){
  if(isTherian(f))continue;
  let slots=v.itemLoadout?.[f.id];
  if(!v.itemLoadout)slots=Object.keys(s.equipment).filter(slug=>s.equipment[slug]===f.id).map(slug=>s.itemInventory.find(c=>c.slug===slug)?.id);
  if(!Array.isArray(slots))continue;
  const raw=Array.from({length:itemSlotCount(f)},(_,i)=>used.has(slots[i])?null:s.itemInventory.find(c=>c.id===slots[i]));
  const accepted=allowedSlots(f,raw).map(copy=>copy?.id??null);
  for(const id of accepted)if(id)used.add(id);
  if(accepted.some(Boolean))s.itemLoadout[f.id]=accepted;
 }
 syncLegacyEquipment(s);
}
export function itemCopies(s,slug){
 ensureItemCopies(s);
 const cargo=new Set((s.fleet?.ships??[]).flatMap(x=>x.battleCargo??[]));
 return s.itemInventory.filter(c=>!cargo.has(c.id)&&(!slug||c.slug===slug)).sort((a,b)=>itemRarity(b)-itemRarity(a)||b.lv-a.lv||a.id-b.id);
}
export function itemStacks(s){
 const bySlug=new Map();
 for(const copy of itemCopies(s)){
  const key=copy.slug+':'+itemRarity(copy);
  if(!bySlug.has(key))bySlug.set(key,[]);
  bySlug.get(key).push(copy);
 }
 return [...bySlug.values()].map(copies=>({slug:copies[0].slug,best:copies[0],copies}));
}
export function itemSlots(s,fateId){
 const f=s.owned.find(f=>f.id===fateId);if(!f)return [];
 return allowedSlots(f,Array.from({length:itemSlotCount(f)},(_,i)=>s.itemInventory.find(c=>c.id===s.itemLoadout?.[fateId]?.[i])));
}
export function canSeatGodItem(s,fateId,slot,copy){
 const fate=s.owned.find(f=>f.id===fateId),slots=itemSlots(s,fateId);
 if(!fate||!copy||!Number.isInteger(slot)||slot<0||slot>=slots.length||
  slots.some((c,i)=>i!==slot&&c?.slug===copy.slug))return false;
 slots[slot]=copy;return allowedSlots(fate,slots)[slot]?.id===copy.id;
}
export function itemCopyHolder(s,copyId){
 for(const fate of s.owned){
  const slot=s.itemLoadout?.[fate.id]?.indexOf(copyId)??-1;
  if(slot>=0&&itemSlots(s,fate.id)[slot]?.id===copyId)return {fate,slot};
 }
 return null;
}
export function equipItemCopy(s,fateId,slot,copyId,fromFateId=null,fromSlot=null){
 const slots=itemSlots(s,fateId),holder=itemCopyHolder(s,copyId),copy=itemCopies(s).find(c=>c.id===copyId);
 if(!copy||slots[slot]?.id===copyId||!canSeatGodItem(s,fateId,slot,copy))return false;
 if((holder?.fate.id??null)!==fromFateId||(holder?.slot??null)!==fromSlot)return false;
 if(holder)s.itemLoadout[fromFateId][fromSlot]=null;
 (s.itemLoadout[fateId]??=[])[slot]=copyId;
 for(const id of new Set([fateId,fromFateId]))if(id!==null)s.itemLoadout[id]=itemSlots(s,id).map(c=>c?.id??null);
 syncLegacyEquipment(s);return true;
}
export function unequipItemCopy(s,fateId,slot,copyId){
 if(!Number.isInteger(slot)||itemSlots(s,fateId)[slot]?.id!==copyId||!copyId)return false;
 s.itemLoadout[fateId][slot]=null;s.itemLoadout[fateId]=itemSlots(s,fateId).map(c=>c?.id??null);syncLegacyEquipment(s);return true;
}
export function itemSaleValue(copy){
 const lv=copy?.lv;
 if(!itemById.has(copy?.slug)||!Number.isInteger(lv)||lv<1||lv>MAX_ITEM_LEVEL)return 0;
 return adjustedSale(Math.floor(500*(lv+9)/10*1.25**itemRarity(copy)),copy);
}
export function shipRetirementQuote(s,hull,now=Date.now()){
 const loadout=shipRetirementLoadout(s.fleet,hull,now);
 if(!loadout||s.banditEncounter?.hull===hull||loadout.cards.some(c=>isFavoriteItem(s.fleet,c.id)||c.kind==='consumable'&&isFavoriteConsumable(s.fleet,c.key))||loadout.godCargo.some(id=>isFavoriteItem(s,id)))return null;
 const rows=loadout.cards.map(c=>({id:c.id,name:c.name,kind:c.kind,lv:c.lv,
  value:c.kind==='consumable'?marketSellValue(charterConsumableSale(c.key,s.fleet.items.find(x=>x.id===c.id)?.finderLevel),s.marketSales,consumableMarketKey(c.key),now):marketSellValue(charterCardSaleValue(c),s.marketSales,charterMarketKey(c),now)}));
 const held=new Set(Object.values(s.itemLoadout??{}).flat());
 for(const id of loadout.godCargo){
  const c=s.itemInventory.find(x=>x.id===id),item=c&&itemById.get(c.slug);
  if(!item||held.has(id))return null;
  rows.push({id,name:item.name,kind:'god-cargo',lv:c.lv,value:marketSellValue(itemSaleValue(c),s.marketSales,'god:'+c.slug,now)});
 }
 const contents=rows.reduce((n,row)=>n+row.value,0),bonus=loadout.expeditions*RETIRE_UNITS_PER_VOYAGE,total=contents+bonus+loadout.unclaimed;
 if(!Number.isSafeInteger(total)||!Number.isSafeInteger(s.units+total))return null;
 return {hull,callSign:loadout.callSign,rows,contents,bonus,expeditions:loadout.expeditions,unclaimed:loadout.unclaimed,total};
}
export function retireStarship(s,review,now=Date.now()){
 const quote=review&&shipRetirementQuote(s,review.hull,now);
 if(!quote||JSON.stringify(quote)!==JSON.stringify(review))return null;
 const plan=shipRetirementLoadout(s.fleet,quote.hull,now);
 const sold=new Set(plan.godCargo);
 for(const card of plan.cards)recordMarketSale(s,card.kind==='consumable'?consumableMarketKey(card.key):charterMarketKey(card),1,now);
 for(const card of s.itemInventory)if(sold.has(card.id))recordMarketSale(s,'god:'+card.slug,1,now);
 if(sold.size){
  const slugs=new Set(s.itemInventory.filter(c=>sold.has(c.id)).map(c=>c.slug));
  s.itemInventory=s.itemInventory.filter(c=>!sold.has(c.id));
  s.relics=s.relics.filter(slug=>!slugs.has(slug)||s.itemInventory.some(c=>c.slug===slug));
 }
 removeRetiredShip(s.fleet,plan);
 s.units+=quote.total;return quote;
}
export function itemSaleStack(s,id,now=Date.now()){
 const copies=itemCopies(s),copy=copies.find(c=>c.id===id);
 if(!copy)return [];
 const held=new Set(Object.values(s.itemLoadout??{}).flat());
 const protectedIds=new Set([...held,...(s.favoriteItems??[])]);
 return orderedEquipmentSales(protectedIds.has(id)?null:copy,copies.filter(c=>c.slug===copy.slug&&itemRarity(c)===itemRarity(copy)&&c.id!==id&&!protectedIds.has(c.id)),c=>marketSellValue(itemSaleValue(c),s.marketSales,'god:'+c.slug,now));
}
export function looseItemSaleValue(s,id){return itemSaleStack(s,id).find(row=>row.id===id)?.value??0;}
export function sellItemBatch(s,id,quote,now=Date.now()){
 const current=equipmentSaleQuote(itemSaleStack(s,id,now),quote?.rows?.length);
 if(!sameEquipmentSale(current,quote)||!Number.isSafeInteger(s.units+current.value))return 0;
 const sold=new Set(current.rows.map(c=>c.id)),slug=s.itemInventory.find(c=>c.id===id).slug;
 s.itemInventory=s.itemInventory.filter(c=>!sold.has(c.id));
 if(!s.itemInventory.some(c=>c.slug===slug))s.relics=s.relics.filter(key=>key!==slug);
 s.units+=current.value;
 recordMarketSale(s,'god:'+slug,sold.size,now);
 return current.value;
}
export function sellItemCopy(s,id,expected){
 return sellItemBatch(s,id,{rows:[{id,value:expected}],value:expected});
}
export function upgradeItem(s,copyId){
 const copy=itemCopies(s).find(c=>c.id===copyId);
 if(!copy||copy.lv>=MAX_ITEM_LEVEL||s.units<itemUpgradeCost(copy))return false;
 s.units-=itemUpgradeCost(copy);copy.lv++;return true;
}
export function itemFusePlan(s,id,count=Infinity){
 const copy=itemCopies(s).find(c=>c.id===id);
 if(!copy)return {copy:null,spares:[],next:0};
 const held=new Set(Object.values(s.itemLoadout??{}).flat());
 const donors=copy.lv<MAX_ITEM_LEVEL?itemCopies(s,copy.slug).filter(c=>c.id!==id&&c.lv<MAX_ITEM_LEVEL&&itemRarity(c)===itemRarity(copy)&&!isFavoriteItem(s,c.id)&&!held.has(c.id)):[];
 const {spares,level:next}=levelFusionPlan(copy,donors,MAX_ITEM_LEVEL,count);
 return {copy,spares,next,saleAfter:fusionValue(itemSaleValue,copy,spares)};
}
export function fuseItem(s,id,count){
 if(count!==1&&count!==Infinity)return 0;
 const {copy,spares,next,saleAfter}=itemFusePlan(s,id,count);
 if(!spares.length)return 0;
 const consumed=new Set(spares.map(c=>c.id));
 s.itemInventory=s.itemInventory.filter(c=>!consumed.has(c.id));
 copy.saleAdjustment=fusedSaleAdjustment(saleAfter,next,copy,itemSaleValue);copy.lv=next;return spares.length;
}
export const ownsItem=(s,id)=>s.relics?.includes(id)??false;
// Only call after a new stop resolves; unique templates precede repeat copies.
export function discoverVoyageItem(s,galaxy,side=false){
 const count=s.relicStops??0;
 const roll=seedOf((voyageOf(s,galaxy).seed^Math.imul(count+1,0x9e3779b1))>>>0)>>>0;
 s.relicStops=count+1;
 if(count&&(s.relicDry??0)<4&&roll%100>=(side?35:15)){
  s.relicDry=(s.relicDry??0)+1;return null;
 }
 // Preserve the old equipment opportunity cadence, then keep just one
 // third of those opportunities. Restart the cadence even on an omitted
 // reward so extra pity attempts cannot offset the scarcity change.
 s.relicDry=0;
 if(seedOf((roll^0x22db8751)>>>0)%3!==0)return null;
 const voyageCatalog=ITEMS.filter(item=>(item.r??0)<=2);
 const missing=voyageCatalog.filter(item=>!ownsItem(s,item.id));
 const choices=missing.length?missing:voyageCatalog;
 const byRarity=[0,1,2].map(r=>choices.filter(item=>(item.r??0)===r)),weights=[75,20,5];
 const total=weights.reduce((n,w,r)=>n+(byRarity[r].length?w:0),0);
 let rollRarity=seedOf((roll^0xef7ebd1d)>>>0)%total,grade=0;
 for(;grade<2;grade++)if(byRarity[grade].length&&(rollRarity-=weights[grade])<0)break;
 const pool=byRarity[grade],item=pool[seedOf((roll^0x85ebca6b)>>>0)%pool.length];
 if(!ownsItem(s,item.id))(s.relics??=[]).push(item.id);
 const copy=addItemCopy(s,item.id);
 return {...item,copyId:copy.id,lv:copy.lv,r:itemRarity(copy),duplicate:!missing.length};
}
export function equippedItems(s,f){
 return itemSlots(s,f.id).filter(Boolean).map(copy=>({...itemById.get(copy.slug),copyId:copy.id,lv:copy.lv,r:itemRarity(copy)}));
}
export const equippedItem=(s,f)=>equippedItems(s,f)[0]??null;
export function itemHolder(s,slug){
 return itemCopies(s,slug).map(c=>itemCopyHolder(s,c.id)?.fate).find(Boolean)??null;
}
export function equipItem(s,id,slug,from=null){
 const fate=s.owned.find(f=>f.id===id),copy=itemCopies(s,slug).find(c=>fateCanEquipItem(fate,c)&&(itemCopyHolder(s,c.id)?.fate.id??null)===from);
 const slots=itemSlots(s,id);if(!copy||!slots.length||from===id)return false;
 const free=slots.indexOf(null),slot=free>=0?free:slots.length===1?0:-1;
 const holder=itemCopyHolder(s,copy.id);
 return equipItemCopy(s,id,slot,copy.id,from,holder?.slot??null);
}
export function unequipItem(s,id,slug){
 const slot=itemSlots(s,id).findIndex(c=>c?.slug===slug);
 return slot>=0&&unequipItemCopy(s,id,slot,itemSlots(s,id)[slot].id);
}
export const isFavoriteFate=(s,id)=>Array.isArray(s.favoriteFates)&&s.favoriteFates.includes(id);
export function toggleFavoriteFate(s,id){
 if(!s.owned.some(f=>f.id===id))return null;
 if(!Array.isArray(s.favoriteFates))s.favoriteFates=[];
 if(isFavoriteFate(s,id)){s.favoriteFates=s.favoriteFates.filter(v=>v!==id);return false;}
 s.favoriteFates.push(id);return true;
}
export const confirmsFateSale=(s,r)=>!Array.isArray(s.skipSaleConfirmation)||!s.skipSaleConfirmation.includes(r);
export function setFateSaleConfirmation(s,r,confirm){
 if(!Number.isInteger(r)||!R[r])return false;
 const old=Array.isArray(s.skipSaleConfirmation)?s.skipSaleConfirmation:[];
 s.skipSaleConfirmation=confirm?old.filter(x=>x!==r):[...new Set([...old,r])];
 return true;
}
export const FATE_SALE_BASE=Object.freeze([500,750,1000,2000,4000,12000,60000,300000,1000000]);
export function fateSaleValue(f){
 const base=FATE_SALE_BASE[f?.r],lv=f?.lv;
 return base&&Number.isInteger(lv)&&lv>=1&&lv<=MAX_FATE_LEVEL?adjustedSale(Math.floor(base*(lv+9)/10),f):0;
}
export function sellFate(s,id,expectedValue,{removeFromTeam=false}={}){
 const index=s.owned.findIndex(f=>f.id===id),f=s.owned[index],value=fateSaleValue(f);
 if(isFavoriteFate(s,id)||!value||value!==expectedValue||!Number.isSafeInteger(s.units+value)||(!removeFromTeam&&s.team.includes(id)))return 0;
 s.owned.splice(index,1);
 s.team=s.team.filter(member=>member!==id);setSquadSlots(s,squadSlots(s));
 if(s.itemLoadout)delete s.itemLoadout[id];
 syncLegacyEquipment(s);s.units+=value;
 return value;
}
export function fateSaleStack(s,id){
 const f=s.owned.find(c=>c.id===id);
 if(!f)return [];
 const deployed=new Set(s.team),favorites=new Set(s.favoriteFates??[]),legacyEquipped=new Set(Object.values(s.equipment??{}));
 const unused=copiesOf(s,f).filter(c=>!deployed.has(c.id)&&!favorites.has(c.id)&&!s.itemLoadout?.[c.id]?.some(Boolean)&&!legacyEquipped.has(c.id));
 return orderedEquipmentSales(null,unused,fateSaleValue);
}
export function sellFateBatch(s,id,quote){
 const current=equipmentSaleQuote(fateSaleStack(s,id),quote?.rows?.length);
 if(!sameEquipmentSale(current,quote)||!Number.isSafeInteger(s.units+current.value))return 0;
 const sold=new Set(current.rows.map(c=>c.id));
 s.owned=s.owned.filter(c=>!sold.has(c.id));
 s.units+=current.value;
 return current.value;
}
// God Fate economy uses rarity order, not storage IDs (Infinite is below Eternal).
export const upgradeCost=f=>80*f.lv*3**godRarityRank(f.r);
const godFateAscensionCosts=Object.freeze([100_000,500_000,2_500_000,12_500_000,62_500_000,312_500_000]);
function withLevel(f,lv){return {...cardStats(N.findIndex(x=>x[0]===f.name),f.r,f.id,lv,f.ascended===true),...saleAdjustmentFields(f)};}
export function upgrade(s,id){
 const i=s.owned.findIndex(f=>f.id===id);if(i<0)return false;
 const f=s.owned[i],cost=upgradeCost(f);if(f.lv>=MAX_FATE_LEVEL||s.units<cost)return false;
 s.units-=cost;s.owned[i]=withLevel(f,f.lv+1);return true;
}
export function fateUpgradeQuote(s,id,{item=false,max=false,count=1}={}){
 const card=(item?itemCopies(s):s.owned).find(c=>c.id===id);
 if(!card)return null;
 const from=card.lv,cap=item?MAX_ITEM_LEVEL:MAX_FATE_LEVEL,price=item?itemUpgradeCost:upgradeCost;
 if(count===UPGRADE_BATCH&&!max)return {id,item,max,count,from,...exactTenQuote(from,cap,s.units,lv=>price({...card,lv}))};
 let to=from,cost=0;
 while(to<cap&&(max||to===from)){
  const nextCost=price({...card,lv:to});
  if(cost+nextCost>s.units)break;
  cost+=nextCost;to++;
 }
 return {id,item,max,from,to,cost};
}
export function applyFateUpgrade(s,review){
 if(!review)return false;
 const quote=fateUpgradeQuote(s,review.id,review);
 if(!quote||quote.from===quote.to||quote.from!==review.from||quote.to!==review.to||quote.cost!==review.cost)return false;
 if(quote.item){
  const copy=s.itemInventory.find(c=>c.id===quote.id);copy.lv=quote.to;
 }else{
  const i=s.owned.findIndex(c=>c.id===quote.id);s.owned[i]=withLevel(s.owned[i],quote.to);
 }
 s.units-=quote.cost;return true;
}
// Keep the previous engine export for callers and older regression tests.
export const train=upgrade, trainingCost=upgradeCost;
export function fateAscensionQuote(s,id,{item=false}={}){
 const before=(item?itemCopies(s):s.owned).find(c=>c.id===id);
 if(!before||before.lv!==(item?MAX_ITEM_LEVEL:MAX_FATE_LEVEL))return null;
 // Infinite and Eternal are draw-only tiers; item ascension keeps its own ladder.
 const from=item?itemRarity(before):before.r,cost=(item?ASCENSION_COSTS:godFateAscensionCosts)[from];
 if(!Number.isInteger(from)||from<0||from>=ETERNAL_RARITY||!cost)return null;
 const to=from+1;
 const after=item?{...before,r:to}:{...cardStats(N.findIndex(x=>x[0]===before.name),to,id,before.lv,true),...saleAdjustmentFields(before)};
 const holder=item?itemCopyHolder(s,id):null,unequips=Boolean(holder&&!canSeatGodItem(s,holder.fate.id,holder.slot,after));
 return {id,item,from,to,cost,before,after,affordable:s.units>=cost,holder,unequips};
}
export function applyFateAscension(s,review){
 if(!review)return false;
 const q=fateAscensionQuote(s,review.id,review);
 if(!q?.affordable||q.from!==review.from||q.to!==review.to||q.cost!==review.cost||q.unequips!==review.unequips||q.holder?.fate.id!==review.holder?.fate.id||q.holder?.slot!==review.holder?.slot)return false;
 if(q.item){
  if(q.unequips&&!unequipItemCopy(s,q.holder.fate.id,q.holder.slot,q.id))return false;
  Object.assign(s.itemInventory.find(c=>c.id===q.id),q.after);
 }
 else s.owned[s.owned.findIndex(f=>f.id===q.id)]=q.after;
 s.units-=q.cost;return true;
}
const matches=(a,b)=>a.name===b.name&&a.r===b.r&&Boolean(a.ascended)===Boolean(b.ascended);
export function copiesOf(s,f){
 return s.owned.filter(c=>matches(c,f)).sort((a,b)=>b.lv-a.lv||a.id-b.id);
}
export function collectionStacks(s){
 const stacks=new Map();
 for(const f of s.owned){
  const key=f.name+':'+f.r+':'+Number(Boolean(f.ascended));
  if(!stacks.has(key))stacks.set(key,[]);
  stacks.get(key).push(f);
 }
 return [...stacks.values()].map(cards=>cards.sort((a,b)=>b.lv-a.lv||a.id-b.id)).sort((a,b)=>godRarityRank(b[0].r)-godRarityRank(a[0].r)||therianFirst(a[0],b[0])||Number(Boolean(b[0].ascended))-Number(Boolean(a[0].ascended))||b[0].lv-a[0].lv||a[0].id-b[0].id);
}
export function mergePlan(s,id,limit=Infinity){
 const f=s.owned.find(c=>c.id===id);if(!f)return {f:null,copies:[],deployed:0,next:0};
 const matchesOther=copiesOf(s,f).filter(c=>c.id!==id);
 const spare=matchesOther.filter(c=>c.lv<MAX_FATE_LEVEL&&!s.team.includes(c.id)&&!isFavoriteFate(s,c.id));
 const {spares:copies,level:next}=levelFusionPlan(f,spare,MAX_FATE_LEVEL,limit===1?1:Infinity);
 return {f,copies,deployed:matchesOther.filter(c=>s.team.includes(c.id)).length,favorites:matchesOther.filter(c=>isFavoriteFate(s,c.id)).length,next,saleAfter:fusionValue(fateSaleValue,f,copies)};
}
export function mergeDuplicates(s,id,expectedIds,limit=Infinity){
 const plan=mergePlan(s,id,limit);if(!plan.copies.length||!Array.isArray(expectedIds)||expectedIds.length!==plan.copies.length||expectedIds.some((n,i)=>n!==plan.copies[i].id))return false;
 const consumed=new Set(expectedIds);
 for(const fateId of consumed)delete s.itemLoadout[fateId];
 syncLegacyEquipment(s);
 // Team membership and the survivor's identity stay intact.
 s.owned=s.owned.filter(x=>!consumed.has(x.id)).map(x=>x.id===id?withLevel({...x,saleAdjustment:fusedSaleAdjustment(plan.saleAfter,plan.next,x,fateSaleValue)},plan.next):x);
 return plan.copies.length;
}
// A collection-wide fusion only uses untouched level-1 remainders. Leveled
// copies can be combined deliberately in their own reviewed fusion, never
// consumed by a collection-wide cleanup. Grow protected targets first, then
// the strongest (oldest on ties) copy; retain all max-level cards.
export function collectionFusionPlan(s,category){
 if(category!=='fates'&&category!=='items')return [];
 const items=category==='items',cap=items?MAX_ITEM_LEVEL:MAX_FATE_LEVEL;
 const protectedIds=new Set(items?[...(s.favoriteItems??[]),...s.owned.flatMap(f=>(s.itemLoadout?.[f.id]??[]).slice(0,itemSlotCount(f)))]:[...s.team,...(s.favoriteFates??[])]);
 const groups=items?itemStacks(s).map(g=>g.copies):collectionStacks(s),plan=[];
 for(const group of groups){
  if(group.length<2)continue;
  const targets=group.filter(c=>c.lv<cap).sort((a,b)=>Number(protectedIds.has(b.id))-Number(protectedIds.has(a.id))||b.lv-a.lv||a.id-b.id);
  const donors=targets.filter(c=>c.lv===1&&!protectedIds.has(c.id)).sort((a,b)=>a.id-b.id);
  let at=0;const consumed=new Set(),kept=new Set();
  for(const target of targets){
   if(consumed.has(target.id))continue;
   kept.add(target.id);
   const spares=[];let level=target.lv,saleAfter=(items?itemSaleValue:fateSaleValue)(target);
   while(at<donors.length&&level<cap){
    const c=donors[at++];
    if(kept.has(c.id))continue;
    consumed.add(c.id);spares.push({id:c.id,lv:c.lv});level+=c.lv;
    saleAfter=Math.min(Number.MAX_SAFE_INTEGER,saleAfter+Math.floor((items?itemSaleValue:fateSaleValue)(c)/2));
   }
   if(spares.length)plan.push({id:target.id,key:items?target.slug:target.name,from:target.lv,to:level,saleAfter,spares});
   if(at>=donors.length)break;
  }
 }
 return plan;
}
export function fuseCollection(s,category,reviewed){
 if(!Array.isArray(reviewed)||!reviewed.length)return 0;
 const plan=collectionFusionPlan(s,category);
 if(JSON.stringify(plan)!==JSON.stringify(reviewed))return 0;
 const consumed=new Set(plan.flatMap(p=>p.spares.map(c=>c.id))),levels=new Map(plan.map(p=>[p.id,p]));
 if(category==='items'){
  s.itemInventory=s.itemInventory.filter(c=>!consumed.has(c.id)).map(c=>levels.has(c.id)?{...c,lv:levels.get(c.id).to,saleAdjustment:fusedSaleAdjustment(levels.get(c.id).saleAfter,levels.get(c.id).to,c,itemSaleValue)}:c);
 }else{
  for(const id of consumed)delete s.itemLoadout[id];
  s.owned=s.owned.filter(c=>!consumed.has(c.id)).map(c=>levels.has(c.id)?withLevel({...c,saleAdjustment:fusedSaleAdjustment(levels.get(c.id).saleAfter,levels.get(c.id).to,c,fateSaleValue)},levels.get(c.id).to):c);
 }
 syncLegacyEquipment(s);return consumed.size;
}
export function fateStatsAt(_s,f,lv=f.lv){
 const stats=lv===f.lv?f:withLevel(f,lv);
 return {hp:stats.hp,atk:stats.atk,heal:stats.heal};
}
function expeditionCrew(s){
 const ship=activeStarship(s.fleet);if(!ship||!shipHasPilot(s.fleet,ship.hull.id)||shipRepairUntil(s.fleet,ship.hull.id))return [];
 const frontline=c=>c.role==='Warfighter'||c.role==='Bandit';
 const party=ship.crew.filter(c=>c.condition!=='dead').sort((a,b)=>Number(frontline(b))-Number(frontline(a)));
 const aura=banditBonuses(s.fleet,ship.hull.id),colony=colonyBonuses(s);
 const now=Date.now();
 return party.map((c,i)=>{
  const factor=crewStatScale(s.fleet,c.id,now);
  const hp=Math.round((c.base?.health??62)*(100+aura.health+colony.health)/100*factor),atk=Math.round((c.base?.attack??5)*(100+aura.attack+colony.attack)/100*factor);
  return {id:-101-i,name:c.name,r:0,displayRarity:ASCENSION_RARITIES.indexOf(c.rarity),lv:c.lv,role:'Damage',klass:'Warrior',hp,cur:c.condition==='wounded'?Math.ceil(hp/2):hp,atk,
   crewDefense:Math.min(75,((c.base?.defense??0)+aura.armor+colony.armor)*factor),crewId:c.id,crewRole:c.role,crewKey:c.key,crewGear:c.gear?.key,crewPerks:c.gear?.perks,
   crewGearPerks:Object.fromEntries(c.gearSlots.filter(Boolean).map(g=>[g.key,g.perks??{}])),crewArt:c.art,
   ...(c.bandit?{charterEnemy:{atlas:c.atlas,tile:c.tile}}:{})};
 });
}
function charterEnemyStats(hp,atk,heal,stage,depth,difficulty){
 // Charter is tuned to crew stats, not the much stronger Battle champions.
 // Region/route progress drives difficulty; empty squads and stronger crews
 // never change which enemies a given encounter rolls.
 const intro=Number.isInteger(stage),n=Math.max(0,depth);
 const hpScale=intro?.23+n*.055:.34;
 const atkScale=intro?.10+n*.035:.19;
 return [Math.max(7,Math.round(hp*hpScale))*difficulty,Math.max(1,Math.round(atk*atkScale))*difficulty,Math.round(heal*.20)*difficulty];
}
const rankedKits={
 Guardian:['ritual-shield-scroll','kept-promise-ring','tattered-black-cloak','yellow-funeral-flowers'],
 Paladin:['ritual-shield-scroll','white-war-banner','kept-promise-ring','yellow-funeral-flowers'],
 Knight:['kept-promise-ring','ritual-shield-scroll','barbed-silver-jewelry','white-war-banner'],
 Warrior:['bloodied-iron-mask','white-war-banner','kept-promise-ring','tattered-black-cloak'],
 Assassin:['tattered-black-cloak','bloodied-iron-mask','white-war-banner','ritual-shield-scroll'],
 Templar:['templar-crossbow','ritual-shield-scroll','kept-promise-ring','white-war-banner'],
 Healer:['barbed-silver-jewelry','magic-twin-chalice','yellow-funeral-flowers','ritual-shield-scroll'],
 Priestess:['barbed-silver-jewelry','yellow-funeral-flowers','ritual-shield-scroll','white-war-banner'],
 Cleric:['yellow-funeral-flowers','barbed-silver-jewelry','ritual-shield-scroll','white-war-banner']
};
const challengerClasses=[['Guardian','Paladin','Knight'],['Warrior','Assassin','Templar'],['Healer','Cleric','Priestess']];
const challengerKits=[
 ['faithpiece','ritual-shield-scroll','kept-promise-ring','sacrilege-whip','decorated-muleta','tattered-black-cloak'],
 ['shadow-powder','black-glass-eyes','ashen-blindfold','bloodied-iron-mask','decorated-muleta','white-war-banner'],
 ['necromancy-skull','sun-wax','earthnectar','barbed-silver-jewelry','yellow-funeral-flowers','tattered-black-cloak']
];
function challengeOpposition(profile,rng,rareExpanded,legendaryExpanded,eternalExpanded,highRarityPower){
 // Always bring a defender, a striker and, from Silver onward, a support.
 const apex=profile.apex?['Darktitan','Vampire','Blackregent'][Math.floor(rng()*3)]:null;
 return profile.tiers.map((r,i)=>{
  const indices=battleRarityPool(r,rareExpanded,legendaryExpanded,eternalExpanded),matching=indices.filter(j=>challengerClasses[i].includes(ROSTER[j][2]));
  const pool=matching.length?matching:indices;
  const isApex=i===1&&apex!==null;
  const pick=rng();
  const elite=profile.apex?(i===0?(pick<.75?'Frontline':'Divinity'):i===2?(pick<.75?'Moonlife':'Splitter'):null):null;
  const ix=isApex||elite?N.findIndex(row=>row[0]===(isApex?apex:elite)):pool[Math.floor(pick*pool.length)];
  const f=cardStats(ix,r,-(i+1),profile.level,profile.level===99&&r>=5,highRarityPower);
  const preferred=f.klass==='Templar'?['templar-crossbow','godsteel-arrowhead']:f.klass==='Healer'?['magic-twin-chalice']:[];
  const counters=profile.apex&&i===0?['sacrilege-whip']:[];
  const slugs=[...new Set([...preferred,...counters,...challengerKits[i],...(rankedKits[f.klass]??[])])]
   .filter(slug=>canEquipItem(slug,f.klass)&&itemRarity({slug})<=r)
   .slice(0,Math.min(profile.gear,itemSlotCount(f)));
  const itemCopies=slugs.map((slug,j)=>({id:-(i*4+j+1),slug,lv:profile.gearLevel,
   r:profile.gearLevel===99?Math.min(r,profile.gearTier):itemRarity({slug})}));
  const power=isApex?profile.apexScale:profile.strength;
  const hp=Math.max(1,Math.round(f.hp*power)),atk=Math.max(1,Math.round(f.atk*power));
  return {...f,hp,atk,heal:Math.round(f.heal*power),cur:hp,items:slugs,itemCopies};
 });
}
const opposingShips=['Raider Skiff','Crimson Corsair',null,'Dark Corsair','Outlaw Interceptor','Hollow Marauder','Ashen Dreadship'];
function expeditionDuel(s,details,rng){
 const ship=activeStarship(s.fleet),{integrity,damage,travel,handling}=ship.hull.base;
 const depth=Math.max(0,details.detourLeg??details.frontier??details.stage??0),region=galaxyIndex(details.galaxy);
 const difficulty=details.difficulty;
 const novice=Number.isInteger(details.stage),nav=voyageStats(s.fleet).navigation;
 const hp=Math.round((novice?58+depth*9:86)*difficulty),atk=Math.round((novice?7+depth:11)*difficulty);
 const a=[{id:-101,name:ship.callSign??ship.hull.name,shipArt:ship.hull.art,shipHullKey:ship.hull.key,starship:true,displayRarity:ASCENSION_RARITIES.indexOf(ship.hull.rarity),hapticRepair:ship.crew.some(c=>c.key==='haptic'&&c.condition!=='dead'),role:'Damage',hp:integrity,cur:integrity,atk:damage,travel:travel+nav,handling,r:0}];
 const e=[{id:-1,name:opposingShips[region]??'Raider Skiff',shipArt:'relic-starship.webp',starship:true,role:'Damage',hp,cur:hp,atk,travel:92+region*4,handling:89+region*7,r:0}];
 return startSpatial({...details,a,e,shipDuel:true,banditPool:[],name:details.name+' · Starship Combat',done:false,log:'The two starships close in.',won:false,reward:0,xp:0},rng);
}
export function createBattle(s,stage=null,rng=Math.random,id=s.galaxy??'origin',options={}){
 const charter=stage!==null&&stage!=='ranked'&&stage!=='unranked',slots=charter?null:squadSlots(s);
 const rareExpanded=options.rareRosterExpansion??!options.rankedGearByFate,legendaryExpanded=options.legendaryRosterExpansion??!options.rankedGearByFate;
 const eternalExpanded=options.originalEternals??!options.rankedGearByFate;
 const highRarityPower=options.highRarityPower!==false;
 const replaceReality=(f,roll)=>realityReplacement(f,roll,rareExpanded,legendaryExpanded,eternalExpanded,highRarityPower);
 const a=charter?expeditionCrew(s):team(s).map(f=>{const copies=stage==='ranked'&&Array.isArray(options.rankedGearByFate?.[f.id])?options.rankedGearByFate[f.id]:itemSlots(s,f.id).filter(Boolean),items=copies.map(c=>c.slug);
 return {...f,cur:f.hp,startSlot:slots.indexOf(f.id),...(items.length?{item:items[0],items,itemCopies:copies.map(c=>({...c}))}:{})};});
 if(!a.length)return null;
 if(stage==='ranked'||stage==='unranked'){
  const ranked=rankedOpponent(options.opponentElo??(stage==='ranked'?rankedInactivity(s.ranked).elo:s.ranked?.elo),rng),challenge=stage==='unranked'||options.rankedChallenge===true;
  const profile=(stage==='ranked'&&options.rankedElite===true?rankedEliteProfile:challenge?rankedChallengeProfile:rankedProfile)(ranked.opponent);
  const patrols=[['Chapel','Greyblade','Ivory'],['Faith','Mercenary','Crimson'],['Rosary','Eclipse','Sister']];
  const legacyOpposition=()=>patrols[Math.min(patrols.length-1,Math.floor(rng()*patrols.length))].slice(0,profile.squadSize).map((name,i)=>{
   const f=cardStats(N.findIndex(row=>row[0]===name),0,-(i+1),profile.level);
   const items=(rankedKits[f.klass]??[]).filter(slug=>canEquipItem(slug,f.klass)).slice(0,Math.min(profile.gear,itemSlotCount(f)));
   const itemCopies=items.map((slug,j)=>({id:-(i*4+j+1),slug,lv:profile.gearLevel}));
   const hp=Math.max(1,Math.round(f.hp*profile.strength)),atk=Math.max(1,Math.round(f.atk*profile.strength));
   return {...f,hp,atk,heal:Math.round(f.heal*profile.strength),cur:hp,items,itemCopies};
  });
  const e=challenge?challengeOpposition(profile,rng,rareExpanded,legendaryExpanded,eternalExpanded,highRarityPower):legacyOpposition();
  if(challenge)ranked.enemyRarity=R[Math.max(...profile.tiers)][0];
  ranked.enemyLevel=profile.level;ranked.enemyGear=e.reduce((sum,f)=>sum+f.items.length,0);
  return startSpatial({a,e,stage,galaxy:null,triangleBalance:options.triangleBalance??!options.rankedGearByFate,originalEternals:eternalExpanded,highSignatures:options.highSignatures??!options.rankedGearByFate,infReplacement:replaceReality,infAllowed:options.infiniteSignatures!==false,legacyRitualScroll:options.legacyRitualScroll===true,therianCombat:options.therianCombat??true,memnonLastStand:options.memnonLastStand!==false,basicActionKits:options.basicActionKits===true,healerFollow:options.healerFollow??stage==='unranked',classRedesign:options.classRedesign??!options.rankedGearByFate,fullGoddessScaling:options.fullGoddessScaling??!options.rankedGearByFate,signatureScaling:options.signatureScaling??!options.rankedGearByFate,itemAbilityScaling:options.itemAbilityScaling,releaseRelics:options.releaseRelics??!options.rankedGearByFate,epicGodItems:options.epicGodItems??!options.rankedGearByFate,legendaryGodItems:options.legendaryGodItems??!options.rankedGearByFate,mythicGodItems:options.mythicGodItems??!options.rankedGearByFate,astralGodItems:options.astralGodItems??!options.rankedGearByFate,ranked:stage==='ranked'?ranked:null,name:stage==='ranked'?'Ranked':'Unranked',done:false,log:'',won:false,reward:0,xp:0},rng);
 }
 const frontier=stage==='frontier',branch=stage==='detour';
 const galaxy=frontier||branch?id:stage===null?null:'origin',v=frontier?voyageOf(s,id):null;
 const combat=branch?combatDetour(s,id):null;
 if(branch&&!combat)return null;
 if(frontier&&(!galaxyUnlocked(s,id)||id==='origin'&&s.cleared<ORIGIN_LENGTH||!v?.arrived))return null;
 const destination=frontier?systemWaypoint(v,v.legs,id):null;
 if(frontier&&destination.kind!=='hostile')return null;
 if(!frontier&&!branch&&stage!==null&&(!Number.isInteger(stage)||stage<0||stage>=CHARTER.length||stage>s.cleared))return null;
 let rows=branch?combat.enemy:frontier?destination.enemy:stage===null?Array.from({length:Math.min(a.length,2+(rng()>.55?1:0))},(_,i)=>{
  const r=rng()<.12?1:0,pool=rarityPools[r];const f=cardStats(pool[Math.floor(rng()*pool.length)],r,i+1);return [f.name,f.symbol,f.role,f.hp,f.atk,f.heal,r];
 }):CHARTER[stage].enemy;
 const godEncounter=charter&&facesGods(galaxy);
 const difficulty=charter?galaxyDifficulty(s,galaxy):1;
 const details={stage,galaxy,difficulty,godEncounter,crewHull:charter?s.fleet.activeHull:null,
  frontier:destination?.index,detourLeg:combat?.leg,detourNode:combat?.node,
  name:branch?combat.name:frontier?destination.name:stage===null?'Quick Match':CHARTER[stage].name};
 if(charter&&!godEncounter&&rollsShipDuel(rng()))return expeditionDuel(s,details,rng);
 if(godEncounter){
  const godNames=frontier&&destination.index===0?[FIRST_SILVER_GOD]:['Chapel','Mercenary','Crimson','Greyblade','Eclipse','Faith','Rosary','Ivory','Sister'];
  const offset=(branch?combat.leg+combat.node:destination.index)%godNames.length;
  rows=Array.from({length:Math.min(3,rows.length)},(_,i)=>{
   const god=cardStats(N.findIndex(row=>row[0]===godNames[(offset+i)%godNames.length]),0,-i-1);
   return [god.name,god.symbol,god.role,god.hp,god.atk,god.heal];
  });
 }
 const depth=branch?combat.leg:frontier?destination.index:stage;
 const identities=charter&&!godEncounter?charterEnemyRoster(rows,galaxy,branch?seedOf(voyageOf(s,id).seed+combat.leg*31+combat.node*2897):destination?.seed??0,Number.isInteger(stage)?stage:null):[];
 const e=rows.map(([name,symbol,role,hp,atk,heal=0,r=0],i)=>{
  const identity=identities[i];
  const [health,attack,healing]=godEncounter?[hp*GOD_POINT*difficulty,atk*GOD_POINT*difficulty,heal*GOD_POINT*difficulty]:charter?charterEnemyStats(hp,atk,heal,stage,depth,difficulty):[hp,atk,heal];
  return {id:-(i+1),name:identity?.name??name,symbol,role,r,lv:1,godFate:godEncounter,hp:health,cur:health,atk:attack,heal:healing,
   ...(identity?{charterEnemy:identity}:{}),
   ...(charter&&/ash|ember|cinder|flare|scorch/i.test(name)?{kindles:true}:{})};
 });
 const banditPool=[],banditAliases={};
 for(const enemy of identities){
  const bandit=banditByName.get(enemy.name)??banditByPortrait.get(enemy.atlas+':'+enemy.tile);
  if(!bandit)continue;
  banditPool.push(bandit.key);
  if(enemy.name!==bandit.name)banditAliases[bandit.key]=enemy.name;
 }
 return startSpatial({...details,a,e,triangleBalance:!charter&&options.triangleBalance!==false,originalEternals:!charter,highSignatures:options.highSignatures??true,infReplacement:replaceReality,infAllowed:options.infiniteSignatures!==false,legacyRitualScroll:options.legacyRitualScroll===true,therianCombat:options.therianCombat??true,memnonLastStand:options.memnonLastStand!==false,basicActionKits:options.basicActionKits===true,classRedesign:!charter,fullGoddessScaling:options.fullGoddessScaling??true,signatureScaling:true,banditPool,banditAliases,done:false,log:'',won:false,reward:0,xp:0},rng);
}
export function grant(s,units,xp){
 s.units+=units;grantProgressXP(s,xp);
 if(s.fleet)syncCarrierLevel(s.fleet,s.level);
}
export const fleetExplored=(s,galaxy)=>Object.hasOwn(s.fleet?.passiveExplored??{},galaxy)?s.fleet.passiveExplored[galaxy]:0;
export const totalGalaxyExplored=(s,galaxy)=>Math.min(Number.MAX_SAFE_INTEGER,(voyageOf(s,galaxy)?.legs??0)+(galaxy==='origin'?s.cleared:0)+fleetExplored(s,galaxy));
export function tickFleetExpeditions(s,now=Date.now(),rng,{deferRetirementHull=null}={}){
 let units=0,xp=0;
 const explored=settleSpareShips(s.fleet,now,id=>galaxyUnlocked(s,id),(count,hull,at)=>{
  const bonus=voyageStats(s.fleet,hull,at);
  const carry=s.fleet.passiveCarry[hull]??={units:0,xp:0};
  const rewardScale=galaxyRewardMultiplier(s.fleet.orders[hull]?.galaxy);
  const perks=starshipPerks(s.fleet,hull);
  const centsUnits=carry.units+Math.floor(count*PASSIVE_REWARD.units*rewardScale*(100+bonus.salvage)*(100+(perks.surveyUnits??0))/100);
  const centsXp=carry.xp+count*PASSIVE_REWARD.xp*rewardScale*(100+bonus.survey);
  creditShipUnits(s.fleet,hull,Math.floor(centsUnits/100),at);xp+=Math.floor(centsXp/100);
  carry.units=centsUnits%100;carry.xp=centsXp%100;
 },rng);
 if(explored)grant(s,0,xp);
 // Flush every existing and newly earned ship balance exactly once, including cache rewards.
 units=claimFleetUnits(s);
 const retired=settleMoraleRetirements(s.fleet,now,{deferHull:deferRetirementHull??s.banditEncounter?.hull??null});
 return {explored,units,xp,...(retired.length?{retired}:{})};
}
export function commandStarship(s,hull,galaxy,now=Date.now(),rng=Math.random){
 if(!galaxyUnlocked(s,galaxy)||!s.fleet||s.fleet.activeHull===hull||!s.fleet.ships.some(ship=>ship.hull===hull)||s.fleet.orders?.[hull]?.galaxy===galaxy||!Number.isSafeInteger(now)||now<0)return false;
 tickFleetExpeditions(s,now,rng);
 return orderSpareShip(s.fleet,hull,galaxy,now);
}
export function recallStarship(s,hull,now=Date.now(),rng=Math.random){
 if(!Number.isSafeInteger(hull)||!s.fleet?.orders?.[hull]||!Number.isSafeInteger(now)||now<0)return false;
 tickFleetExpeditions(s,now,rng);return !s.fleet.orders[hull]||releaseSpareShip(s.fleet,hull);
}
export function voyageReward(s,reward,bonus=voyageStats(s.fleet),side=false,galaxy=s.galaxy,noncombat=false){
 if(!reward)return reward;
 const colony=colonyBonuses(s),scale=galaxyRewardMultiplier(galaxy);
 const perks=starshipPerks(s.fleet);
 const active=s.fleet?.ships.find(x=>x.hull===s.fleet.activeHull);
 const monkeyBonus=side&&active?.crew.some(id=>{const crew=fleetCard(s.fleet,id);return crew?.key==='monkey'&&crew.condition!=='dead';})?10:0;
 const hullBonus=monkeyBonus+(noncombat?(perks.surveyUnits??0):0)+(side?0:(perks.mainUnits??0));
 return {...reward,units:Math.floor(reward.units*(100+hullBonus)/100*scale*(100+bonus.salvage+colony.salvage+(side?(bonus.sideSalvage??0)+colony.sideSalvage:0))/100),xp:Math.floor(reward.xp*scale*(100+bonus.survey+colony.survey)/100)};
}
function voyageMilestones(s,before,result){
 const after=discoveredGalaxies(s);
 if(after>before)result.newGalaxy=galaxyId(after);
 return result;
}
export function resolveSurvey(s,idx,outcome,id=s.galaxy??'origin',rng=Math.random){
 if(outcome!=='survey'&&outcome!=='salvage')return null;
 const before=discoveredGalaxies(s),result=voyageReward(s,clearWaypoint(s,idx,outcome,id),undefined,false,id,true);
 if(result){recordShipExpedition(s.fleet,s.fleet.activeHull,id);settleVoyageReward(s,result,id,false,rng);voyageMilestones(s,before,result);}
 return result;
}
export function settleVoyageReward(s,reward,galaxy,side=false,rng=Math.random,hull=s.fleet.activeHull,loot=true){
 reward.paidUnits=shipUnitShare(s.fleet,hull,reward.units);
 grant(s,reward.paidUnits,reward.xp);
 if(!loot)return reward;
 reward.item=discoverVoyageItem(s,galaxy,side);
 reward.crewGear=s.fleet.activeHull===hull?findShipCargo(s.fleet,hull,side,rng):null;
 reward.specialLoot=findCrewSpecialLoot(s.fleet,hull,rng);
 if(side&&s.fleet.activeHull===hull)reward.charterPack=findSideCharterPack(s,rng);
 return reward;
}
export function banditSurrenderChance(galaxy){
 const depth=galaxyIndex(galaxy);
 return depth<0||facesGods(galaxy)?0:BANDIT_CHANCE/(2**depth);
}
export function offerBanditEncounter(s,b,rng=Math.random,now=Date.now()){
 if(s.ignoreBanditSurrenders||s.banditEncounter||!b.won||!b.galaxy||b.crewHull==null||b.crewHull!==s.fleet.activeHull||!b.banditPool?.length||b.godEncounter)return null;
 const chance=banditSurrenderChance(b.galaxy)*(charterBoostExpiry(s.fleet,'black-flag',now)?2:1);if(!chance||rng()>=chance)return null;
 const pool=[...new Set(b.banditPool)].filter(key=>banditByKey.has(key));if(!pool.length)return null;
 const key=pool[Math.min(pool.length-1,Math.max(0,Math.floor(rng()*pool.length)))];
 const alias=b.banditAliases?.[key];
 return s.banditEncounter={key,hull:b.crewHull,...(alias?{alias}:{})};
}
export const banditEliminationUnits=s=>BANDIT_ELIMINATION.units*bountyPosterMultiplier(s.fleet);
export function resolveBanditEncounter(s,choice,expectedKey){
 const pending=s.banditEncounter;
 if(!pending||pending.key!==expectedKey||!banditByKey.has(pending.key))return null;
 let reward;
 if(choice==='eliminate')reward={paidUnits:banditEliminationUnits(s),xp:BANDIT_ELIMINATION.xp};
 else if(choice==='recruit'||choice==='recruit-return'){
  const fate=collectBandit(s.fleet,pending.hull,pending.key,{returnIfFull:choice==='recruit-return',citadel:hasPlanetStructure(s,'citadel')});
  if(!fate)return null;reward={...fate,paidUnits:0,xp:0};
 }else return null;
 delete s.banditEncounter;
 grant(s,reward.paidUnits,reward.xp);return reward;
}
function applyBattleVoyage(s,b,loot,rng){
 const now=Date.now();
 const bounty=b.won&&b.banditPool?.length?bountyPosterMultiplier(s.fleet,now):1;
 const flag=b.won&&charterBoostExpiry(s.fleet,'black-flag',now)?1.5:1;
 const units=Math.floor(b.reward*bounty*flag);
 const reward=settleVoyageReward(s,{units,xp:b.xp},b.galaxy,b.stage==='detour',rng,b.crewHull,loot);
 Object.assign(b,{paidUnits:reward.paidUnits,item:reward.item,crewGear:reward.crewGear,specialLoot:reward.specialLoot,charterPack:reward.charterPack,cargoReturned:reward.cargoReturned});
 if(b.won)b.banditEncounter=offerBanditEncounter(s,b,rng,now);
}
export function advanceBattle(s,b,ms,rng=Math.random){
 if(!b||b.done)return false;
 const result=stepSpatial(b,ms);if(!result)return false;
 b.done=true;b.won=result==='win';
 if(b.crewHull!=null){
  const ship=s.fleet.ships.find(row=>row.hull===b.crewHull);
  const primaryDefeat=Boolean(!b.won&&ship&&s.fleet.activeHull===b.crewHull);
  if(primaryDefeat){
   b.casualties=ship.crew.map(id=>fleetCard(s.fleet,id)).filter(Boolean).map(c=>({name:c.name,condition:'dead'}));
  }else if(!b.shipDuel){
   b.casualties=settleCrewCasualties(s.fleet,b.crewHull,b.a);
  }
  const lost=new Set(ship?.battleCargo??[]);
  const godCargo=lost.size?s.itemInventory.filter(c=>lost.has(c.id)):[];
  if(!b.shipDuel||primaryDefeat)b.lostShip=destroyLostStarship(s.fleet,b.crewHull,{primaryDefeat,godCargo});
  if(b.lostShip&&godCargo.length){
   const slugs=new Set(godCargo.map(c=>c.slug));
   s.itemInventory=s.itemInventory.filter(c=>!lost.has(c.id));
   // Only keep a discovery marker if an actual copy remains, so legacy migration cannot respawn lost cargo.
   s.relics=s.relics.filter(slug=>!slugs.has(slug)||s.itemInventory.some(c=>c.slug===slug));
  }
 }
 if(b.won&&b.crewHull!=null)recordCharterVictory(s.fleet,b.crewHull);
 if(b.stage==='unranked'){
  const reward=quickMatchRewards(b.won);
  b.reward=reward.units;b.xp=reward.xp;
  grant(s,b.reward,b.xp);if(b.won)s.wins++;
  return true;
 }
 if(b.stage==='ranked'){
  const change=settleLocalRanked(s.ranked,b.ranked,b.won);
  s.ranked=change.record;b.ranked=change.result;
  const {units,xp}=rankedRewards(b.won);b.reward=units;b.xp=xp;
  grant(s,units,xp);if(b.won)s.wins++;
  return true;
 }
 if(b.stage==='detour'){
  const raw=resolveCombatDetour(s,b.galaxy,b.detourLeg,b.detourNode,b.won);
  const reward=b.won?voyageReward(s,raw,undefined,true,b.galaxy):raw;
  b.detourReward=reward;b.reward=reward?.units??0;b.xp=reward?.xp??0;
  applyBattleVoyage(s,b,Boolean(b.won&&reward),rng);if(b.won&&reward){recordShipExpedition(s.fleet,b.crewHull,b.galaxy);s.wins++;}
  return true;
 }
 const before=discoveredGalaxies(s);
 if(b.stage==='frontier'){
  if(!b.won)markDefeat(s,b.frontier,b.galaxy);
  const result=b.won?voyageReward(s,clearWaypoint(s,b.frontier,'hostile',b.galaxy),undefined,false,b.galaxy):{units:10,xp:5};
  b.reward=result?.units??0;b.xp=result?.xp??0;
  applyBattleVoyage(s,b,Boolean(b.won&&result),rng);if(b.won&&result){recordShipExpedition(s.fleet,b.crewHull,b.galaxy);s.wins++;voyageMilestones(s,before,b);}
  return true;
 }
 const first=b.won&&b.stage!==null&&b.stage===s.cleared;
 if(first){s.cleared++;s.innerSeen=null;s.innerBlocked=null;voyageMilestones(s,before,b);}
 if(!b.won&&b.stage===s.cleared&&s.innerSeen===s.cleared)s.innerBlocked=s.cleared;
 b.reward=b.won?(first?CHARTER[b.stage].reward:b.stage===null?150:85):10;
 b.xp=b.won?(first?CHARTER[b.stage].xp:25):5;
 if(b.stage===null){const q=quickMatchRewards(b.won);b.reward=q.units;b.xp=q.xp;}
 if(first){const boosted=voyageReward(s,{units:b.reward,xp:b.xp},undefined,false,'origin');b.reward=boosted.units;b.xp=boosted.xp;}
 if(b.crewHull!=null){if(b.won)recordShipExpedition(s.fleet,b.crewHull,b.galaxy);applyBattleVoyage(s,b,first,rng);}else grant(s,b.reward,b.xp);
 if(b.won)s.wins++;
 return true;
}

// A half-second beat for deterministic tests; the UI advances in much smaller steps.
export const battleRound=(s,b)=>advanceBattle(s,b,500);
export function resolveCarrierCache(s,paths,{id=s.galaxy,automatic=false,rng=Math.random}={}){
 const site=carrierDetour(s,id),hull=s.fleet.activeHull;
 const multiplier=automatic?1:2;
 if(!site||!shipHasPilot(s.fleet,hull)||shipRepairUntil(s.fleet,hull)||s.fleet.seq>Number.MAX_SAFE_INTEGER-4*multiplier)return null;
 if(site.mode!==(automatic?'automatic':'manual')||(!automatic&&!circuitSolved(carrierBoard(site.seed),paths)))return null;
 const reward=finishCarrierDetour(s,id,site.leg,site.node,true);
 if(!reward)return null;
 s.derelictHacked=true;recordShipExpedition(s.fleet,hull,id);
 const gross=voyageReward(s,{units:reward.units*20,xp:reward.xp*2},undefined,true,id,true);
 gross.units*=DERELICT_REWARD_MULTIPLIER*multiplier;gross.xp*=DERELICT_REWARD_MULTIPLIER*multiplier;
 const cache=grantDerelictCache(s.fleet,hull,rng,Date.now(),gross.units,multiplier);
 grant(s,cache?.paidUnits??0,gross.xp);
 const charterPack=findSideCharterPack(s,rng,multiplier),specialLoot=findCrewSpecialLoot(s.fleet,hull,rng,multiplier);
 const bonusStardust=findDerelictStardust(s.fleet,hull,rng,multiplier);
 return {...reward,...gross,...cache,charterPack,specialLoot,bonusStardust};
}
