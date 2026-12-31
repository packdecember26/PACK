import {acceptGlobalMarket,resetGlobalMarket,globalMarketReady} from './item-market.mjs?v=0.1.222';
import {createDeveloperRewardMonitor} from './developer-reward.mjs?v=0.1.219';
import {PACK_RELEASE,createReleaseMonitor} from './release.mjs?v=0.1.224';
import {activeBlueTwentyOne,offerBlueTwentyOne,startBlueTwentyOneFromStamp,dealBlueTwentyOne,hitBlueTwentyOne,standBlueTwentyOne,foldBlueTwentyOne,leaveBlueTwentyOne,blueStakeLimit,normalizeBlueTwentyOne} from './blue-twenty-one.mjs?v=0.1.224';
import {mountBlueTwentyOne} from './blue-twenty-one-ui.mjs?v=0.1.224';
import {encounterCrew} from './charter-encounter-items.mjs?v=0.1.224';
import {mountVowrailAssignment,restoreVowrailAssignment} from './vowrail-assignment.mjs?v=0.1.213';
import {activeVowrailBounty,offerVowrailBounty,collectVowrailBounty,vowrailBountyUnits,startVowrailBountyFromPoster,normalizeVowrailBounty} from './vowrail-bounty.mjs?v=0.1.224';
import {isFavoriteItem,isFavoriteConsumable,toggleGodItemFavorite,toggleCharterItemFavorite,toggleConsumableFavorite} from './item-favorites.mjs?v=0.1.200';
import {CHARTER_FRAME_FRONT,CHARTER_FRAME_BACK,charterFrameFront,charterFrameViewer} from './charter-frame.mjs?v=0.1.200';
import {charterCardStats} from './charter-card-stats.mjs?v=0.1.224';
import {basicActionCopy} from './basic-action-copy.mjs?v=0.1.154';
import {fateCard3D,spinFateCard} from './fate-card-3d.mjs?v=0.1.146';
import {enableCardViewerDrag} from './card-viewer-drag.mjs?v=0.1.170';
import {battleMvpMarkup} from './battle-mvp.mjs?v=0.1.215';
import {applyTimeSkip,quoteTimeSkip,timeSkipCost,timeSkipRate} from './time-skip.mjs?v=0.1.224';
import {createScreenPages} from './screen-pages.mjs?v=0.1.215';
import {inventoryMarketBadge,inventoryMarketHour} from './consumable-market.mjs?v=0.1.179';
import {equipmentSaleQuote} from './equipment-sale.mjs?v=0.1.86';
import {packConsumableBonuses,charterUpgradeDiscountPercent,charterDiscountTargets} from './consumable-bonuses.mjs?v=0.1.224';
import {abilityDescription} from './signature-scaling.mjs?v=0.1.215';
import {UPGRADE_BATCH} from './batch-upgrade.mjs?v=0.1.46';
import {xpForNextLevel} from './gem-progress.mjs?v=0.1.217';
import {maxLoadoutUpgradeQuote,applyMaxLoadoutUpgrade} from './loadout-upgrade.mjs?v=0.1.224';
import {PACK_BUY_PREF_KEY,packBuyPreference,readPackBuyPreferences,BULK_PACK_PRESETS,bulkPackQuote,prepareBulkPacks,bulkPackSaveFits,rarestBulkPulls,sortPackPulls,bulkPullSaleQuote,sellBulkPulls} from './bulk-packs.mjs?v=0.1.224';
import {ASCENSION_RARITIES,GOD_ASCENSION_BONUS,itemRarity} from './ascension.mjs?v=0.1.188';
import {autoFillGods,autoFillStarship,charterAutoScore} from './autofill.mjs?v=0.1.224';
import {combatTriangle} from './combat-triangle.mjs?v=0.1.224';
import {merchantStock,merchantHour,refreshMerchant,MERCHANT_REFRESH_GEMS,buyMerchantOffer} from './merchant.mjs?v=0.1.224';
import {createConstructionPerk,constructionReadyWithPurchase} from './construction-perk.mjs?v=0.1.176';
import {readGlobalMarket,gemWalletBalance,takeDeveloperGemReward,redeemGemCode,instantConstructionStatus,requestGemCheckout,publicCommander,pingPresence,readPresence,charterTestPending} from './online-client.mjs?v=0.1.224';
import {presenceController,formatPlayerPresence,PRESENCE_REFRESH} from './player-presence.mjs?v=0.1.142';
import {accountController} from './account-ui.mjs?v=0.1.224';
import {createTomeGuide} from './tome-guide.mjs?v=0.1.203';
import {RANKED_CURRENT_VERSION,deployedRankedLineup,exactDeployedRankedLineup,sameDeployedRankedLineup,createOnlineBattle,stepOnline} from './online-ranked.mjs?v=0.1.224';
import {validCommanderName,cloudError,compactPackSave} from './cloud-state.mjs?v=0.1.224';
import {BATTLE_SPEEDS,battleSpeed,nextBattleSpeed} from './battle-speed.mjs?v=0.1.20';
import {godPortraitChoices,displayFate,profilePreferences,leaderboardPortraitSlug} from './profile-display.mjs?v=0.1.215';
import {rewardCard,rewardCardGrid} from './reward-card.mjs?v=0.1.207';
import {wholeStat,wholePercent} from './display-stats.mjs?v=0.1.6';
import {VACANT_PLANET_CHANCE,PLANET_STRUCTURES,PLANET_BUILD_MS,planetStructure,planetStructureReady,planetStructureCopies,discoverPlanet,colonizePlanet,installPlanetStructure,colonyBonuses,colonyYield,collectColonyYield} from './colonies.mjs?v=0.1.218';
import {banditByKey,BANDIT_ELIMINATION} from './bandits.mjs?v=0.1.218';
import {arrivalClock} from './arrival-clock.mjs?v=0.0.81';
import {carrierBoard,pairAt,pairPowered,circuitSolved,startCircuit,extendCircuit,straightCircuitCells} from './carrier-terminal.mjs?v=0.1.218';
import {choicePage,choiceRarity,rankedFateChoices,CHOICE_PAGE_SIZE,groupFateChoices} from './selection.mjs?v=0.1.215';
import {rankOf,rankReveal,rankedRewards,rankedRewardReceipt,currentPlacement,rankedInactivity} from './ranked.mjs?v=0.1.216';
import {godItemCard,godItemStats} from './god-item-card.mjs?v=0.1.215';
import {ITEMS,itemById,itemDescriptionParts,itemEffectStats} from './items.mjs?v=0.1.189';
import {VOYAGE_MS,currentDetour,pastDetours,detectDetour,visitDetour,surveyDetour,closeDetour,chartObjectiveCommand,carrierDetour,finishCarrierDetour,nextSideObjective,stageDerelictTrials} from './route-detours.mjs?v=0.1.224';
import {charterPackCost,charterPackOdds,charterPackRarityOdds,starshipPerks,TIMED_CHARTER_BOOSTS,charterBoostExpiry,VOYAGE_STAT_LABELS,voyageStats,derelictTerminalMode,setShipCrew,fitShipCard,beginCarrierInstallation,settleCarrierInstallations,CARRIER_INSTALL_MS,CARRIER_MAX_LEVEL,CARRIER_STRUCTURE_LEVEL_MS,settleCarrierStructureUpgrades,CARRIER_EXPANSION_MS,beginCarrierExpansion,settleCarrierExpansion,carrierExpansionQuote,carrierStructure,carrierUpgradePlan,upgradeCarrierStructure,carrierSalvagePlan,destroyCarrierStructure,ROLES,SHIP_SLOT_LEVELS,shipExtraSlots,charterCrewFits,fleetView,shipLogistics,fleetClaimable,claimFleetUnits,charterConsumables,charterConsumableFirst,charterConsumableStacks,charterConsumablePicker,charterConsumableUseLimit,quoteCharterConsumableUse,applyCharterConsumableUse,charterConsumableSale,charterConsumableSaleStack,charterConsumableMarketPercent,charterConsumableResaleValue,sellCharterConsumableBatch,settleMaracaParties,fleetPage,FLEET_PAGE_SIZE,commissionShip,activeStarship,equipStarship,starshipStatus,shipActivity,carrierView,hasLegacyCharter,updateLegacyCharter,charterJumpStatus,recordCharterArrival,checkMechanicalFailure,CARRIER_REPAIR_MS,shipRepairUntil,shipHasPilot,layCrewToRest,LAY_TO_REST_XP,memorialFates,fleetItem,fleetCard,MAX_CHARTER_LEVEL,CREW_GEAR_LEVELS,crewGearSlotCount,charterCardUpgradeCost,charterUpgradeQuote,upgradeCharterCard,charterAscensionQuote,applyCharterAscension,charterFusePlan,fuseCharterCard,charterCardSaleValue,fleetSaleValue,sellFleetCard,fleetEquipmentSaleStack,sellFleetEquipmentBatch,recordShipExpedition,shipSuccessfulExpeditions,RETIRE_UNITS_PER_VOYAGE} from './fleet.mjs?v=0.1.224';
import {classifyPulls,milestoneCopy} from './reveal-milestones.mjs?v=0.1.215';
import {markArrival,systemWaypoint,voyageMiles,galaxyMeta,galaxyId,unlockedGalaxyIds,facesGods,galaxyDifficulty,discoveredGalaxies,openExpeditions,galaxyUnlocked,selectGalaxy,voyageOf} from './charter.mjs?v=0.1.218';
import {starMap,worldAppearance,exposedVista,routeGeometry,detourNodePoint,skyProgress,CHART_SLIDE_MS} from './star-map.mjs?v=0.1.218';
import {REMATCH_SECONDS,rematchClock,rematchMode,autoBattleEnabled,stopAutoBattle} from './rematch.mjs?v=0.1.125';
import {createSound} from './sound.mjs?v=0.1.224';
import {revealCinematic,openingSteps,createOpeningPlayback,accelerateOpeningAnimations,LIFT_MS,FLIP_MS} from './opening.mjs?v=0.1.147';
import {rarityRevealMarkup} from './rarity-reveal.mjs?v=0.1.147';
import {byFateName,byFateSlug,RARITY_BORDER,THERIAN_TYPE,isTherian,therianFirst,STANDARD_THERIAN_CHANCE,GOD_RARITY_ORDER,godRarityRank} from './roster.mjs?v=0.1.215';
import {CLASS,classOf} from './classes.mjs?v=0.1.215';
import {SAVE_KEY,R,STANDARD_PACK_DROP_PERCENTS,CHARTER,newSave,normalizeSave,chosenUsername,team,squadSlots,toggleSquadFate,shiftSquadFate,fighterRole,starterAvailable,claimStarter,MAX_FATE_LEVEL,fateSaleValue,sellFate,fateSaleStack,sellFateBatch,isFavoriteFate,toggleFavoriteFate,confirmsFateSale,setFateSaleConfirmation,upgradeCost,fateUpgradeQuote,applyFateUpgrade,fateAscensionQuote,applyFateAscension,copiesOf,collectionStacks,collectionFusionPlan,fuseCollection,mergePlan,mergeDuplicates,settleVoyageReward,equippedItems,itemSlotCount,ITEM_SLOT_LEVELS,itemCopies,itemStacks,itemSlots,itemCopyHolder,fateCanEquipItem,canSeatGodItem,equipItemCopy,unequipItemCopy,itemUpgradeCost,itemFusePlan,fuseItem,itemSaleValue,itemSaleStack,sellItemBatch,fateStatsAt,MAX_ITEM_LEVEL,createBattle,advanceBattle,resolveSurvey,resolveCarrierCache,banditEliminationUnits,resolveBanditEncounter,shipRetirementQuote,retireStarship,voyageReward,grant,commandStarship,recallStarship,tickFleetExpeditions,fleetExplored,totalGalaxyExplored} from './engine.mjs?v=0.1.224';
import {arenaMarkup,paintArena,enemyFateDetails} from './arena.mjs?v=0.1.224';
import {fateArt,fatePortraitPath} from './fate-art.mjs?v=0.1.166';
const app=document.querySelector('#app'),menu=document.querySelector('#menu-toggle'),sections=document.querySelector('#sections');
const bulkFuseDialog=document.querySelector('#bulk-fuse-dialog');
const godCardViewer=document.querySelector('#god-card-viewer');
let godCardOpener=null;
const endGodCardDrag=enableCardViewerDrag(godCardViewer.querySelector('.god-card-viewer-stage'));
godCardViewer.addEventListener('close',()=>{
 if(godCardViewer.open)return;
 endGodCardDrag();
 godCardViewer.querySelector('.god-card-viewer-stage').replaceChildren();
 godCardOpener?.focus({preventScroll:true});godCardOpener=null;
});
godCardViewer.querySelector('[data-card-art]').addEventListener('click',e=>viewFateArtwork(e.currentTarget));
function viewGodCard(f,opener){
 if(!f||godCardViewer.open)return;
 godCardViewer.querySelector('h2').classList.remove('fate-title-charter');
 godCardViewer.querySelector('h2').textContent=f.name;
 godCardViewer.querySelector('.god-card-viewer-stage').innerHTML=cardFace(f,{variant:'detail'});
 godCardViewer.querySelector('[data-card-art]').hidden=!byFateName.has(f.name);
 godCardOpener=opener;godCardViewer.showModal();
}
// Charter and God Fates share the same exhibition and swipe controller.
document.addEventListener('click',e=>{
 const opener=e.target.closest('[data-view-charter-card]');
 if(!opener||godCardViewer.open)return;
 const template=opener.querySelector('template');
 if(!template)return;
 const heading=godCardViewer.querySelector('h2');
 heading.classList.add('fate-title-charter');heading.textContent=opener.dataset.viewCharterCard;
 godCardViewer.querySelector('.god-card-viewer-stage').replaceChildren(template.content.cloneNode(true));
 godCardViewer.querySelector('[data-card-art]').hidden=true;
 godCardOpener=opener;godCardViewer.showModal();
});
let bulkReview=null,bulkNotice=null;
const artworkDialog=document.querySelector('#fate-artwork-dialog');
let artworkOpener=null;
artworkDialog.addEventListener('close',()=>{
 artworkDialog.querySelector('img').removeAttribute('src');
 artworkOpener?.focus({preventScroll:true});artworkOpener=null;
});
function viewFateArtwork(opener){
 const card=s.owned.find(c=>c.id===inspectId),portrait=byFateName.get(card?.name);
 const item=itemCopies(s).find(c=>c.id===itemInspectId),itemArt=item&&itemById.get(item.slug);
 if(!portrait&&!itemArt)return;
 const name=portrait?.name??itemArt.name,folder=portrait?'fates':'items',slug=portrait?.slug??itemArt.id;
 const art=artworkDialog.querySelector('img');
 artworkDialog.querySelector('h2').textContent=name;
 art.alt=name+' artwork';
 art.onerror=()=>{art.onerror=null;art.src='./assets/'+(portrait?fatePortraitPath(slug):folder+'/'+slug+'.webp');};
 art.src='./assets/'+(portrait?fatePortraitPath(slug,true):folder+'-full/'+slug+'.webp');
 artworkOpener=opener;artworkDialog.showModal();
}
const bonusesDialog=document.querySelector('#inventory-bonuses-dialog');
const fateDialog=document.querySelector('#fate-dialog'),packSettings=document.querySelector('#pack-settings-dialog'),packOddsDialog=document.querySelector('#pack-odds-dialog');
const usernameDialog=document.querySelector('#username-dialog');
const profileDialog=document.querySelector('#profile-dialog'),resetDialog=document.querySelector('#reset-dialog');
const homeBackdrop=document.querySelector('#home-backdrop');
let profilePicker=null,portraitChoices=[],renaming=false;
const charterPickerDialog=document.querySelector('#charter-picker-dialog');
const banditDialog=document.querySelector('#bandit-dialog');
const rewardDialog=document.querySelector('#expedition-reward-dialog');
const expeditionGalaxyDialog=document.querySelector('#expedition-galaxy-dialog');
const expeditionOptionsDialog=document.querySelector('#expedition-options-dialog');
const expeditionControls=document.querySelector('#expedition-controls');
const expeditionStop=expeditionControls.querySelector('[data-action="stop-expedition"]');
// This dock is deliberately outside #app, which is rebuilt during jumps and fights.
function dockExpeditionOptionsPress(e){
 const btn=e.target.closest?.('button[data-action="expedition-options"]');
 if(!btn||btn.disabled||expeditionControls.hidden||!expeditionMode)return;
 if(e.type==='pointerdown'&&(e.isPrimary===false||e.button!==0))return;
 e.preventDefault();
 openExpeditionOptions();
}
expeditionControls.addEventListener('pointerdown',dockExpeditionOptionsPress);
expeditionControls.addEventListener('click',dockExpeditionOptionsPress);
// Accept the stop press before an arrival or modal transition can steal the synthesized click.
const expeditionStopTarget='button[data-action="stop-expedition"],button[data-action="pause-bandit-expedition"],button[data-terminal-action="stop"],button[data-reward-action="stop"]';
function stopExpeditionPress(e){
 const btn=e.target.closest?.(expeditionStopTarget);
 if(!btn||btn.disabled||!expeditionMode||btn===expeditionStop&&expeditionControls.hidden)return;
 if(e.type==='pointerdown'&&(e.isPrimary===false||e.button!==0))return;
 e.preventDefault();e.stopImmediatePropagation();closeExpeditionWindow();
}
document.addEventListener('pointerdown',stopExpeditionPress,true);
document.addEventListener('click',stopExpeditionPress,true);
function closeExpeditionOptions(){
 if(expeditionOptionsDialog.open)expeditionOptionsDialog.close();
}
expeditionOptionsDialog.addEventListener('close',()=>{
 const opener=expeditionControls.hidden?app.querySelector('[data-action="expedition-options"]'):expeditionControls.querySelector('[data-action="expedition-options"]');
 opener?.focus({preventScroll:true,focusVisible:false});
});
const terminalDialog=document.querySelector('#carrier-terminal-dialog');
const vowrailDialog=document.querySelector('#vowrail-dialog'),blueDialog=document.querySelector('#blue21-dialog');
let disposeBlue=null,blueReceiptTimer=null;
const BLUE_RECEIPT_MS=2800;
let disposeVowrail=null,vowrailResult=null;
const vowrailPortraits=Array.from({length:9},(_,i)=>'./assets/vowrail/street-'+i+'.png');
const charterCardDialog=document.querySelector('#charter-card-dialog');
function syncExpeditionDecision(){
 const blocking=[terminalDialog,banditDialog].some(dialog=>dialog.open&&dialog.classList.contains('expedition-decision-inline'));
 app.inert=blocking;
}
function showExpeditionDecision(dialog){
 const inline=expeditionMode==='auto'&&!expeditionControls.hidden;
 dialog.classList.toggle('expedition-decision-inline',inline);
 if(inline)dialog.show();else dialog.showModal();
 syncExpeditionDecision();
}
for(const dialog of [terminalDialog,banditDialog]){
 dialog.addEventListener('close',syncExpeditionDecision);
 dialog.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&expeditionMode&&dialog.classList.contains('expedition-decision-inline')){
   e.preventDefault();closeExpeditionWindow();
  }
 });
}
let charterCardFocus=null;
const sound=createSound(globalThis,()=>refreshVoiceControls());
const reduceMotion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let warp=null,warpFrame,navNotice='';
const voyageArrival=arrivalClock(finishWarp);
let autoExpedition=false,expeditionMode='',expeditionBattle=null,expeditionReward=null;
const SIDE_QUEST_PREF='pack-charter-auto-side-quests';
let autoSideQuests=true,skipHacking=false,terminalState=null;
const HACK_PREF='pack-charter-skip-hacking';
const MINIGAME_PREF='pack-charter-skip-minigames', POPUP_PREF='pack-charter-hide-auto-popups';
let skipExpeditionMinigames=false,hideExpeditionPopups=false;
try{autoSideQuests=localStorage.getItem(SIDE_QUEST_PREF)!=='0';skipHacking=localStorage.getItem(HACK_PREF)==='1';skipExpeditionMinigames=localStorage.getItem(MINIGAME_PREF)==='1';hideExpeditionPopups=localStorage.getItem(POPUP_PREF)==='1';}catch{}
const skipsAutoMinigames=()=>expeditionMode==='auto'&&skipExpeditionMinigames;
const hidesAutoPopups=()=>expeditionMode==='auto'&&hideExpeditionPopups;
function automaticSideObjective(detour){
 if(!skipsAutoMinigames()||derelictTerminalMode(s.fleet)==='automatic')return nextSideObjective(detour,ignoresDerelicts());
 // Wireright's manual circuit puzzle cannot interrupt an unattended run.
 return detour?.available.find(n=>n.kind!=='derelict')??null;
}
const packBuyPreferences=readPackBuyPreferences({getItem:key=>localStorage.getItem(key)});
let bulkPackCount=packBuyPreferences[0],bulkSummary=null,bulkPackNotice='';
function selectPackTier(tier){
 packTier=tier;bulkPackCount=packBuyPreferences[tier];
}
function rememberPackQuantity(){
 packBuyPreferences[packTier]=packBuyPreference(bulkPackCount);
 try{localStorage.setItem(PACK_BUY_PREF_KEY,JSON.stringify(packBuyPreferences));}catch{}
}
let revealCount=0,ripped=false,openingComplete=true,revealPlayback=null,revealFast=false,revealAnimations=new WeakSet(),pullMilestones=[],milestoneById=new Map(),sellReview=null,saleNotice='',openedPackTier=0;
const packs=[{name:'Standard'},{name:'Charter'}];

let colonyOpen=false,colonySelection=null,colonyPlot=null,colonyPages={built:0,found:0,build:0},colonyNotice='',vacantDiscovery=null;
let packTier=0,fleetOpen=false,carrierOpen=false,selectedPlot=null,fleetNote='',carrierNote='',fleetPageIndex=0,expandedFleetHull=null;
let inspectId=null, itemInspectId=null, slotView=null, fateReview=null, focusReturn=null, notice='';
let squadFillNotice='',copyView=null,charterPicker=null,commissionDraft={},commissionGear={},commissionAuto=false,fateUpgrade=null,fateAscension=null,fateSaleReview=null,fateCollectionSale='';
const tabNames=['home','network','packs','fates','items','charter','battle','consumables','leaderboard','merchant'];
let gemCodeNotice='',walletReadVersion=0;
let merchantTab='charter',merchantNotice='',commerceBusy=false,commerceNeedsReload=false,wallet=0,checkoutMode='disabled',checkoutRefreshed=false;
let consumableSection='charter',maracaDialog=null;
let battleMenu='', finishingTimer, lastTick=0, s=newSave(),tab='packs',pulls=[],b=null,speed=1,timer,battleTimerHidden=false,saveOk=true;
const rematch=rematchClock({
 durationSeconds:REMATCH_SECONDS,
 allowed:match=>match===b&&match?.done&&autoBattleEnabled(match)&&tab==='battle'&&sections.hidden&&!document.hidden,
 paint:elapsed=>{
  const bar=app.querySelector('#rematch-progress');
  if(bar)bar.value=elapsed;
 },
 onReady:match=>match.onlineResult?startOnlineRanked({automatic:true}):begin(match.stage)
});
function stopRematch(updateView=false){
 clearTimeout(rankedWaitTimer);rankedWaitTimer=null;rankedAutoConnecting=false;
 if(rematch.stop()&&updateView&&tab==='battle'&&b?.done){
  const queue=app.querySelector('.rematch-strip');
  if(queue)queue.outerHTML='<p class="muted rematch-strip" role="status">Auto-rematch stopped.</p>';
  app.querySelector('[data-action="stop-rematch"]')?.remove();
 }
}
const EXPEDITION_REWARD_SECONDS=1;
const expeditionClock=rematchClock({
 durationSeconds:EXPEDITION_REWARD_SECONDS,
 allowed:item=>sections.hidden&&!document.hidden&&(item.kind==='battle'?
  item===expeditionBattle&&item.match===b&&b.done&&tab==='battle':
  item===expeditionReward&&tab==='charter'&&!fleetOpen&&!carrierOpen&&!colonyOpen&&!warp&&item.galaxy===s.galaxy),
 paint:elapsed=>{
  const bar=rewardDialog.querySelector('progress');if(bar)bar.value=elapsed;
 },
 onReady:finishExpeditionReward
});
function closeExpeditionReward(){
 expeditionClock.stop();expeditionReward=null;if(rewardDialog.open)rewardDialog.close();
}
function stopExpedition(updateView=false){
 const wasActive=Boolean(expeditionMode||autoExpedition||rewardDialog.open);
 autoExpedition=false;expeditionMode='';
 closeExpeditionReward();
 if(updateView&&wasActive){
  if(expeditionBattle?.match===b&&b?.done)return leaveExpeditionBattle();
  if(tab==='charter'||tab==='battle')render();
 }
}
function expeditionStopLabel(){
 return expeditionMode==='auto'?'Stop Auto Expedition':'Stop Manual Expedition';
}
function closeExpeditionWindow(){
 const wasExpedition=Boolean(expeditionMode||autoExpedition);
 const inCombat=expeditionBattle?.match===b&&b&&!b.done;
 if(inCombat)b.expeditionWindowStopped=true;
 stopExpedition();cancelWarp();closeExpeditionOptions();
 if(terminalDialog.open)terminalDialog.close();
 if(vowrailDialog.open)vowrailDialog.close();
 if(banditDialog.open)banditDialog.close();
 syncExpeditionDecision();
 if(expeditionBattle?.match===b&&b?.done){expeditionBattle=null;b=null;}
 navNotice=inCombat?'Expedition stopped. The current battle is finishing; no new objective will start.':wasExpedition?'Expedition stopped.':'';
 save();
 go('charter',true);
 app.querySelector('[data-action="open-expedition-window"],[data-action="resume-expedition-encounter"]')?.focus({preventScroll:true});
}
function expeditionWindow(content){
 const auto=expeditionMode==='auto';
 return '<section class="active-play-window expedition-window" aria-label="'+(auto?'Auto':'Manual')+' expedition">'+
  '<div class="active-play-window-main">'+content+'</div></section>';
}
function openBanditDecision(){
 // Same safe policy as Ignore bandit surrenders: leave a captive behind,
 // without recruiting (which may fill cargo) or choosing elimination.
 if(hidesAutoPopups()&&s.banditEncounter){
  delete s.banditEncounter;if(banditDialog.open)banditDialog.close();syncExpeditionDecision();save();
  if(expeditionBattle?.match===b&&b?.done&&tab==='battle'){
   expeditionBattle.title=b.won?'Victory':'Defeat';render();
   return openExpeditionReward(expeditionBattle,'');
  }
  render();if(autoExpedition)return runExpedition();
  return;
 }
 if(expeditionMode!=='auto'||expeditionControls.hidden)closeExpeditionOptions();
 const pending=s.banditEncounter,card=banditByKey.get(pending?.key);
 if(!card||banditDialog.open||document.hidden)return;
 const ship=shipLogistics(s.fleet,pending.hull);
 if(!ship)return;
 const docked=s.fleet.activeHull!==pending.hull&&!s.fleet.orders[pending.hull];
 const full=!docked&&ship.cargo.length+ship.battleCargo.length>=ship.capacity;
 banditDialog.innerHTML='<div class="dialog-top"><h2 id="bandit-title" tabindex="-1">Bandit encounter</h2></div>'+
  charterFateSummary({...card,lv:1},{description:card.ability+' · '+card.description})+
  '<p><span data-surrender-name></span> surrendered. Recruited Bandits can fill a Warfighter or extra crew slot.</p>'+
  '<p>'+(full?'Cargo is full. Recruiting now brings the ship back to the Carrier to unload.':docked?'This starship is docked, so the Bandit will go straight into Fleet inventory.':'The recruit stays in cargo until the ship returns to the Carrier.')+'</p>'+
  button(full?'Spare, recruit &amp; return to Carrier':'Spare and recruit',full?'recruit-return':'recruit','','primary wide')+
  button('Brutally eliminate · +'+money(banditEliminationUnits(s))+' · +'+BANDIT_ELIMINATION.xp+' XP','eliminate','','wide')+
  (expeditionMode?button(expeditionStopLabel(),'pause-bandit-expedition','','wide'):'');
 banditDialog.querySelector('[data-surrender-name]').textContent=pending.alias??card.name;
 showExpeditionDecision(banditDialog);banditDialog.querySelector('h2')?.focus({preventScroll:true});
}
banditDialog.addEventListener('cancel',e=>e.preventDefault());
banditDialog.addEventListener('click',e=>{
 const choice=e.target.closest('button[data-action]')?.dataset.action,pending=s.banditEncounter;
 if(!choice||!pending)return;
 if(choice==='pause-bandit-expedition')return closeExpeditionWindow();
 const reward=resolveBanditEncounter(s,choice,pending.key);
 if(!reward){banditDialog.close();return openBanditDecision();}
 banditDialog.close();save();sound.cue('claim');
 if(reward.returned)autoExpedition=false;
 const result={...reward,rewards:reward.recruit?[reward.recruit]:[],inCargo:reward.inCargo,cargoReturned:reward.returned};
 const title=reward.recruit?reward.recruit.name+' recruited':'Bandit defeated';
 if(expeditionBattle?.match===b&&b?.done&&tab==='battle'){
  expeditionBattle.title=title;render();
  const regular=expeditionLoot(b);
  return openExpeditionReward(expeditionBattle,regular+expeditionLoot(result)+planetDiscoveryNote()+galaxyMilestoneNote(b));
 }
 showExpeditionReward(title,result);
});
function finishExpeditionReward(item){
 closeExpeditionReward();
 if(item.kind==='battle')return leaveExpeditionBattle();
 if(autoExpedition)runExpedition();
 else app.querySelector('[data-action="expedition-go"]')?.focus({preventScroll:true,focusVisible:false});
}
function openExpeditionReward(item,body,quiet=hidesAutoPopups()){
 if(quiet){
  // Rewards are already settled and saved; only suppress presentation.
  // Reuse the cancellable timer so Stop, navigation and visibility still work.
  if(rewardDialog.open)rewardDialog.close();
  if(!expeditionClock.start(item))finishExpeditionReward(item);
  return;
 }
 const inlineAuto=expeditionMode==='auto'&&!expeditionControls.hidden;
 if(!inlineAuto)closeExpeditionOptions();
 rewardDialog.classList.toggle('expedition-reward-auto',inlineAuto);
 const continueLabel=autoExpedition?(item.kind==='battle'&&!item.match.won?'Back to Charter':'Next expedition'):'Dismiss';
 rewardDialog.innerHTML='<h3 id="expedition-reward-title">'+item.title+'</h3>'+(item.kind==='battle'?battleMvpMarkup(item.match):'')+body+
  '<div class="rematch-strip"><progress max="'+EXPEDITION_REWARD_SECONDS+'" value="0" aria-label="Time until reward closes"></progress></div>'+
  '<div class="expedition-reward-actions"><button type="button" data-reward-action="continue">'+continueLabel+'</button>'+
  (expeditionMode&&!inlineAuto?'<button type="button" data-reward-action="stop">'+expeditionStopLabel()+'</button>':'')+'</div>';
 if(inlineAuto){
  // A modal would make the permanent dock inert just as a tap lands.
  const prior=document.activeElement;
  rewardDialog.show();
  if(expeditionControls.contains(prior))prior.focus({preventScroll:true});
 }else rewardDialog.showModal();
 if(!expeditionClock.start(item))finishExpeditionReward(item);
}
rewardDialog?.addEventListener('click',e=>{
 const btn=e.target.closest('[data-reward-action]'),item=expeditionReward??expeditionBattle;
 if(!btn||!item||!expeditionClock.isFor(item))return;
 if(btn.dataset.rewardAction==='stop')return closeExpeditionWindow();
 finishExpeditionReward(item);
});
rewardDialog?.addEventListener('cancel',e=>{
 e.preventDefault();const item=expeditionReward??expeditionBattle;if(!item)return;
 if(expeditionMode)return closeExpeditionWindow();
 finishExpeditionReward(item);
});
document.addEventListener('visibilitychange',()=>{
 if(!gameReady)return;
 schedule();
 if(!document.hidden){refreshFleet();if(s.banditEncounter)openBanditDecision();if(warp){if(warp.arriveAt<=Date.now())finishWarp(warp);else voyageArrival.start(warp,warp.arriveAt-Date.now());}return;}
 refreshFleet(false);stopRematch(true);
 if(autoExpedition)closeExpeditionWindow();
});
window.addEventListener('pagehide',()=>{if(!gameReady)return;refreshFleet(false);stopRematch();stopExpedition();cancelWarp();});
window.addEventListener('pageshow',e=>{if(gameReady&&e.persisted&&tab==='charter'){refreshFleet(false);render();}});
const constructionPerk=createConstructionPerk();
let constructionStatusPending=null;
async function refreshConstructionPerk(){
 if(!account.signedIn()||constructionStatusPending)return;
 const req=constructionPerk.request();
 constructionStatusPending=req;
 try{
  const status=await instantConstructionStatus();
  if(!account.signedIn())return;
  const previous=constructionPerk.paidAt();
  if(constructionPerk.accept(req,status)&&previous!==constructionPerk.paidAt()){
   refreshFleet();
   if(tab==='charter'&&!charterPickerDialog.open&&(carrierOpen||colonyOpen))render();
  }
 }catch{/* no entitlement is granted from a failed read */}
 finally{if(constructionStatusPending===req)constructionStatusPending=null;}
}
const instantBuildsActive=()=>account.signedIn()&&constructionPerk.remaining()>0;
let moraleMigrationPending=false;
const needsMoraleMigration=raw=>Array.isArray(raw?.fleet?.ships)&&raw.fleet.ships.some(ship=>ship?.morale===0&&!Number.isSafeInteger(ship.distraughtSince));
let marketEpoch=0,marketRequest=null;
async function refreshGlobalMarket(){
 if(marketRequest||document.hidden||!gameReady)return;
 const epoch=marketEpoch;const request=readGlobalMarket();marketRequest=request;
 try{const snapshot=await request;if(epoch!==marketEpoch)return;if(!acceptGlobalMarket(snapshot))return;
  refreshConsumableMarket(true);
  if(tab==='merchant'&&!commerceBusy&&!document.querySelector('dialog[open]'))render();
  if(fateDialog.open&&itemInspectId&&!fateSaleReview)drawItemDetail();
  if(charterPickerDialog.open&&charterPicker&&!charterPicker.sale&&['inventory','fitted'].includes(charterPicker.type))drawCharterPicker();
 }catch{/* offline: keep the last confirmed market, or base pricing on first load */}
 finally{if(marketRequest===request)marketRequest=null;}
}
let needsUsername=true,guestState=null,gameReady=false,rankedPending=false,onlineRequest=null,rankedWaitTimer=null,rankedReadyAt=0,rankedNotice='',rankedAutoConnecting=false;
const rankedDialog=document.querySelector('#pack-rank-dialog'),rankedForm=rankedDialog.querySelector('form');
const tomeGuide=createTomeGuide({
 dialog:document.querySelector('#tome-guide'),
 readView:()=>({tab,ready:gameReady,blocked:!sections.hidden||commerceBusy||Boolean(rankedPending||rankedWaitTimer),
  owned:s.owned.length,standard:packTier===0,reveal:Boolean(pulls.length),battleMenu,match:b,
  autoBattle:Boolean(autoBattleWindowOpen()||b&&autoBattleEnabled(b)),expedition:Boolean(expeditionMode||warp)}),
 goToPacks:()=>{selectPackTier(0);go('packs');}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tomeGuide.schedule();});
const account=accountController({
 guestKey:SAVE_KEY,snapshot:()=>compactPackSave(s),fresh:newSave,portraitSlug:()=>byFateName.get(displayFate(godPortraitChoices(s.owned,f=>fateStatsAt(s,f)),profilePreferences(s.profileDisplay).avatar)?.name)?.slug??null,isBusy:()=>Boolean(b&&!b.done||warp||rankedPending||commerceBusy),
 onState(raw,profile,{firstLaunch=false,guideKey=null}={}){
  ++marketEpoch;marketRequest=null;resetGlobalMarket();
  tomeGuide.start(guideKey,firstLaunch);
  ++walletReadVersion;wallet=0;
  constructionPerk.reset();constructionStatusPending=null;
  presence.disconnect();
  cancelBattleFrame();clearTimeout(finishingTimer);stopRematch();stopExpedition();cancelWarp();b=null;pulls=[];
  moraleMigrationPending=needsMoraleMigration(raw);s=normalizeSave(raw);s.accountName=profile.name;s.profileDisplay=profilePreferences(raw?.profileDisplay);speed=s.battleSpeed;
  onlineRequest=null;rankedReadyAt=0;rankedNotice='';
  needsUsername=false;tab=firstLaunch?'packs':'home';
 },
 onReady(signedIn){
  gameReady=true;document.querySelector('#pack-corner').hidden=false;refreshFleet(false);if(moraleMigrationPending){moraleMigrationPending=false;save();}render();void refreshGlobalMarket();
  if(!signedIn&&needsUsername){usernameDialog.showModal();usernameDialog.querySelector('input')?.focus();}
  if(signedIn){void refreshShopAccount(true);presence.activity();void presence.tick();void developerRewardMonitor.check();}
  else{constructionPerk.reset();constructionStatusPending=null;presence.disconnect();}
 },
 onProfile(profile){if(profile?.name)s.accountName=profile.name;},
 boardVisible:()=>gameReady&&!document.hidden&&['home','leaderboard'].includes(tab),
 onBoard(){if(gameReady&&['home','leaderboard'].includes(tab)){
  const focused=document.activeElement,action=focused?.dataset?.action,val=focused?.dataset?.val;
  const y=window.scrollY,screenY=app.querySelector('#screen')?.scrollTop??0;
  render();window.scrollTo(0,y);const screen=app.querySelector('#screen');if(screen)screen.scrollTop=screenY;
  if(action&&!document.querySelector('dialog[open]'))Array.from(app.querySelectorAll('[data-action]')).find(el=>el.dataset.action===action&&el.dataset.val===val)?.focus({preventScroll:true});
 }}
});
const presence=presenceController({
 ping:pingPresence,signedIn:()=>account.signedIn(),visible:()=>!document.hidden,
 playing:()=>Boolean(tab==='battle'&&b&&!b.done||tab==='charter'&&warp)
});
for(const type of ['pointerdown','keydown'])document.addEventListener(type,e=>{if(e.isTrusted)presence.activity();},{passive:true});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){void refreshGlobalMarket();presence.activity();void presence.tick();void refreshConstructionPerk();void refreshRankedMenu();if(commanderProfileName)void refreshCommanderPresence();}
});
setInterval(()=>void presence.tick(),15_000);
try {
 const raw=localStorage.getItem(SAVE_KEY);needsUsername=!raw;if(raw){tab='home';const parsed=JSON.parse(raw);guestState=parsed;moraleMigrationPending=needsMoraleMigration(parsed);s=normalizeSave(parsed);s.profileDisplay=profilePreferences(parsed.profileDisplay);speed=s.battleSpeed;}
 const entry=new URL(location.href);
 if(s.banditEncounter){tab='charter';}
 if(location.hostname==='pack-first-voyage.qj6tfr8n94.chatgpt.site'&&entry.searchParams.get('terminal-trial')==='2'){
  if(s.derelictTrial===undefined)s.derelictTrial=2;
  const queued=stageDerelictTrials(s);tab='charter';
  navNotice=queued?'Derelict trials are ready on your Charter route.':'Derelict trials need Wireright or Hack aboard your active starship.';
  if(raw)save();
  if(raw&&saveOk){entry.searchParams.delete('terminal-trial');history.replaceState(history.state,'',entry);}
 }
 if(entry.searchParams.get('update-charter')==='1'){
  const converted=updateLegacyCharter(s.fleet);
  tab='charter';carrierOpen=true;colonyOpen=false;
  if(raw){save();carrierNote=saveOk?(converted?converted+' older Charter '+(converted===1?'card updated.':'cards updated.')+' Your fleet and progress are intact.':'Charter is up to date.'):'Could not save the Charter update on this device.';}
  else carrierNote='No older save found in this browser.';
  if(saveOk){entry.searchParams.delete('update-charter');history.replaceState(history.state,'',entry);}
 }
} catch {saveOk=false;}
function save(){saveOk=account.save();}
const money=n=>n.toLocaleString('en-US')+' ◈';
const button=(label,action,val='',cls='',disabled=false)=>'<button type="button" class="'+cls+'" data-action="'+action+'" data-val="'+val+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
function menuState(isOpen,focus=false){
 if(isOpen===!sections.hidden)return;
 if(isOpen){stopRematch(true);stopExpedition(true);}
 sections.hidden=!isOpen;menu.setAttribute('aria-expanded',String(isOpen));
 if(!isOpen)tomeGuide.schedule();
 if(focus)(isOpen?sections.querySelector('[aria-current]'):menu)?.focus();
}
menu.addEventListener('click',()=>{sound.cue(sections.hidden?'menu-open':'menu-close');menuState(sections.hidden,true);});
sections.addEventListener('click',e=>{const t=e.target.closest('button[data-nav]')?.dataset.nav;if(t){if(t==='charter'){fleetOpen=false;carrierOpen=false;colonyOpen=false;expandedFleetHull=null;}if(t==='battle'&&!b&&!rankedPending&&!rankedWaitTimer)battleMenu='';sound.cue('menu-select');go(t);menu.focus();}});
document.addEventListener('click',e=>{if(!sections.hidden&&!e.target.closest('.corner')){sound.cue('menu-close');menuState(false);}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sections.hidden){e.preventDefault();sound.cue('menu-close');menuState(false,true);}});
function go(t,followExpedition=false){if(commerceBusy||commerceNeedsReload||!tabNames.includes(t))return;if(!['fates','items'].includes(t))fateCollectionSale='';if(!followExpedition){stopExpedition();expeditionBattle=null;}if(t!=='charter'){fleetOpen=false;carrierOpen=false;colonyOpen=false;selectedPlot=null;}if(t!=='battle')stopRematch();if(t!=='charter')cancelWarp();if(t!=='packs'){sellReview=null;saleNotice='';sound.stopVoice();if(pulls.length){finishOpening();pulls=[];}}tab=t;menuState(false);render();window.scrollTo(0,0);if(account.signedIn()&&(t==='leaderboard'||t==='home')){void account.loadBoard(0);void account.sync(false);}if(t==='merchant'&&account.signedIn())void refreshShopAccount();}
const profileLabel={avatar:'Commander Portrait',wallpaper:'Wallpaper Fate'};
function portraitImage(slug,classes=''){
 const portrait=byFateSlug.get(slug);
 return portrait?'<img class="'+classes+'" src="./assets/'+fatePortraitPath(portrait.slug)+'" alt="" loading="lazy" decoding="async">':'<span class="'+classes+' profile-placeholder" aria-hidden="true">✦</span>';
}
const currentAvatarSlug=()=>byFateName.get(displayFate(portraitChoices,profilePreferences(s.profileDisplay).avatar)?.name)?.slug??null;
function profilePortrait(f,classes=''){
 return portraitImage(byFateName.get(f?.name)?.slug,classes);
}
const escapeOnline=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const onlineSaveIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 3h13l3 3v14H4zM8 3v6h8V3M8 20v-7h8v7"/></svg>';
const unranked=row=>Boolean(currentPlacement(row)&&!currentPlacement(row).complete);
const standingPlace=row=>unranked(row)||!row.place?'—':String(row.place);
function placementSummary(p){
 return '<div class="rank-placement"><strong>Placement matches · '+p.played+' / '+p.required+'</strong>'+
  '<progress value="'+p.played+'" max="'+p.required+'" aria-label="Placement matches completed"></progress>'+
  '<small>Projected rank: '+escapeOnline(p.projected)+' · '+p.wins+' W / '+p.losses+' L</small></div>';
}
const commanderDialog=document.querySelector('#pack-public-commander-dialog');
let commanderProfileRequest=0,commanderProfileOpener=null;
let commanderProfileName=null,commanderPresenceTimer=null,commanderPresenceRequest=0;
async function refreshCommanderPresence(){
 const name=commanderProfileName,profile=commanderProfileRequest;
 if(!name||!commanderDialog.open||document.hidden||!account.signedIn())return;
 const request=++commanderPresenceRequest;
 try{
  const status=await readPresence(name);
  if(profile!==commanderProfileRequest||request!==commanderPresenceRequest||!commanderDialog.open)return;
  const target=commanderDialog.querySelector('[data-commander-presence]');
  if(target)target.innerHTML=formatPlayerPresence(status);
 }catch{
  if(profile===commanderProfileRequest&&request===commanderPresenceRequest&&commanderDialog.open){
   const target=commanderDialog.querySelector('[data-commander-presence]');if(target)target.textContent='';
  }
 }
}

function leaderboardFateLabel(name,rarity){
 const fate=byFateName.get(name);
 if(!fate)return '<small class="online-board-no-fate">—</small>';
 const color=RARITY_BORDER[rarity]??RARITY_BORDER[fate.tier];
 const foil=isTherian(fate);
 return '<small class="online-board-fate'+(foil?' online-board-fate-foil':'')+'" style="--standing-fate-color:'+color+'"><span class="fate-title">'+escapeOnline(fate.name)+'</span>'+(foil?'<i class="therian-foil" aria-hidden="true"></i>':'')+'</small>';
}
async function openPublicCommander(name,opener){
 if(!account.signedIn()||!validCommanderName(name)||commanderDialog.open)return;
 const seq=++commanderProfileRequest,title=commanderDialog.querySelector('h2'),content=commanderDialog.querySelector('[data-commander-profile]');
 commanderProfileOpener=opener;
 title.textContent=name;content.innerHTML='<p role="status">Loading deployed team…</p>';
 commanderDialog.showModal();
 try{
  const result=await publicCommander(name);
  if(seq!==commanderProfileRequest||!commanderDialog.open)return;
  if(!result){content.innerHTML='<p role="status">This commander is no longer listed.</p>';return;}
  title.textContent=result.name;
  const roster=(Array.isArray(result.roster)?result.roster:[]).slice(0,8).flatMap((row,i)=>{
   const fate=byFateName.get(row?.name);
   if(!fate)return [];
   const tier=R.findIndex(([label])=>label===row.rarity),rarity=tier>=0?tier:fate.tier;
   const level=Math.min(MAX_FATE_LEVEL,Math.max(1,Math.trunc(Number(row.level)||1)));
   // Public profiles disclose levels, not equipped combat stats.
   return ['<li>'+fateCard3D({name:fate.name,art:'./assets/'+fatePortraitPath(fate.slug),
    rarity:R[rarity][0],role:fateDisplayClass(fate),level,therian:isTherian(fate),foilPhase:-i*.49,tone:RARITY_BORDER[rarity]})+'</li>'];
  });
  content.innerHTML='<div data-commander-presence></div><p class="commander-guild"><b>Guild</b><span>'+escapeOnline(result.guild??'No guild listed')+'</span></p>'+
    '<h3>Deployed team</h3>'+(roster.length?'<ol class="commander-team">'+roster.join('')+'</ol>':'<p>No deployed Fates.</p>');
  commanderProfileName=name;
  void refreshCommanderPresence();
  commanderPresenceTimer=setInterval(()=>void refreshCommanderPresence(),PRESENCE_REFRESH);

 }catch{if(seq===commanderProfileRequest&&commanderDialog.open)content.innerHTML='<p role="status">Could not load this commander. Close and try again.</p>';}
}
commanderDialog.addEventListener('close',()=>{
 commanderProfileRequest++;commanderProfileName=null;clearInterval(commanderPresenceTimer);commanderPresenceTimer=null;
 if(commanderProfileOpener?.isConnected)commanderProfileOpener.focus({preventScroll:true});
 else if(document.activeElement===document.body)app.querySelector('.contract-head button,.home-leaderboard button')?.focus({preventScroll:true});
 commanderProfileOpener=null;
});
function showHome(){
 const prefs=profilePreferences(s.profileDisplay),avatar=displayFate(portraitChoices,prefs.avatar),wallpaper=displayFate(portraitChoices,prefs.wallpaper);
 const rows=account.board()?.page===0?account.board().rows??[]:[],head=rows.slice(0,5);
 const summary=account.signedIn()?head.length?head.map(row=>'<li class="home-standings-player"><button type="button" data-action="view-public-commander" data-val="'+escapeOnline(row.name)+'" aria-haspopup="dialog"><span class="home-rank-place">'+standingPlace(row)+'</span>'+
   portraitImage(leaderboardPortraitSlug(row,currentAvatarSlug()),'leaderboard-portrait')+
   '<strong>'+escapeOnline(row.name)+'</strong><small>'+(unranked(row)?'Unranked':number(row.elo)+' Elo')+'</small></button></li>').join(''):
   '<li><small>'+(account.boardError()?'Leaderboard unavailable':account.boardLoading()?'Loading standings…':'No standings yet')+'</small></li>':
   '<li><span class="home-rank-place" aria-label="Place 1">1</span>'+profilePortrait(avatar,'leaderboard-portrait')+
   '<strong class="leaderboard-commander"></strong><small>'+number(rankedInactivity(s.ranked).elo)+' local Elo</small></li>';
 return '<section class="home-page" aria-label="Home">'+
  '<div class="home-top"><h2>Home</h2>'+button('Change Wallpaper Fate','profile-wallpaper','','home-change-wallpaper')+'</div>'+
  '<aside class="home-leaderboard" aria-label="Ranked leaderboard"><h3>Leaderboard</h3><ol>'+summary+'</ol>'+
  button('Full Leaderboard',account.signedIn()?'view-leaderboard':'online-account')+'</aside>'+
  (!wallpaper?'<div class="home-empty"><p>Open a pack to find your first God Fate.</p>'+button('Open Packs','tab','packs','primary')+'</div>':'')+
  '</section>';
}
function showLeaderboard(){
 const data=account.board(),page=data?.page??0,total=data?.total??0,rows=data?.rows??[];
 return '<div class="contract-head"><h2>Online Leaderboard</h2>'+button('Home','tab','home')+'</div>'+
  '<p>Ranked Elo · '+number(total)+' commanders</p>'+
  (account.boardError()?'<p role="status">Could not refresh standings.</p>':'')+
  (!rows.length?'<p role="status">'+(account.boardLoading()?'Loading standings…':'No standings to show.')+'</p>':'<ol class="pack-online-board" start="'+(page*20+1)+'">'+rows.map(f=>'<li'+(f.you?' class="you"':'')+'><button class="online-board-row" type="button" data-action="view-public-commander" data-val="'+escapeOnline(f.name)+'" aria-haspopup="dialog"><span>'+(unranked(f)?'—':'#'+standingPlace(f))+'</span>'+portraitImage(leaderboardPortraitSlug(f,currentAvatarSlug()),'online-board-portrait')+'<span class="online-board-player"><strong>'+escapeOnline(f.name)+(f.you?' (You)':'')+'</strong>'+
  leaderboardFateLabel(f.strongest_fate,f.strongest_rarity)+'</span><b>'+(unranked(f)?'Unranked':number(f.elo)+' Elo')+'</b></button></li>').join('')+'</ol>')+
  '<div class="pair">'+button('Previous','leaderboard-page',page-1,'wide',page===0||account.boardLoading())+
  button('Next','leaderboard-page',page+1,'wide',(page+1)*20>=total||account.boardLoading())+'</div>'+button('Refresh','leaderboard-page',page,'wide',account.boardLoading());
}
const discordInvite='https://discord.gg/MwCtPXutZ';
function gemCodePanel(){
 return '<section class="box gem-code-panel"><h3>PACK Discord &amp; Gem Codes</h3>'+
  '<p>We drop Gem Codes in PACK announcements, including Discord. You don’t need to join to redeem a code.</p>'+
  '<a class="pack-discord-link" href="'+discordInvite+'" target="_blank" rel="noopener noreferrer">Join the PACK Discord ↗</a>'+
  (account.signedIn()?'<form id="gem-code-form"><label for="gem-code">Gem Code</label><div class="pair">'+
   '<input id="gem-code" name="code" required maxlength="48" placeholder="Enter a code" autocomplete="off" autocapitalize="characters" spellcheck="false">'+
   '<button type="submit">Redeem</button></div><p role="status" class="gem-code-notice">'+escapeOnline(gemCodeNotice)+'</p></form>':
   '<p class="muted">Sign in to redeem Gem Codes.</p>')+'</section>';
}
function showNetwork(){
 return '<h2>Network</h2><section class="box network-settings">'+
  (account.signedIn()?button('Full Leaderboard','view-leaderboard','','wide')+button('Sign Out','sign-out-pack','','wide')+button('Delete Account','delete-pack-account','','wide'):
   button('Sign In or Create Account','online-account','','wide'))+
  button('Privacy','pack-privacy','','wide')+button('Tome’s Field Guide','tome-guide','','wide')+button('Change Commander Name · '+COMMANDER_RENAME_GEMS+' Gems','change-commander-name','','wide')+
  '<details class="sale-confirm-prefs"><summary>God Fate sale confirmations</summary><small>Favorites are always protected.</small>'+
  R.map(([name],r)=>'<button type="button" class="auto-side-quests wide" role="switch" aria-checked="'+confirmsFateSale(s,r)+'" data-action="toggle-sale-confirmation" data-val="'+r+'"><span>'+name+'</span><small aria-hidden="true">'+(confirmsFateSale(s,r)?'Confirm':'Skip')+'</small></button>').join('')+'</details>'+
  button('Reset Progress','reset-progress','','wide')+'</section>'+gemCodePanel();
}
function openProfilePicker(type,opener){
 profilePicker={type,opener,page:0,choosing:false};
 drawProfilePicker();profileDialog.showModal();document.documentElement.classList.add('fate-modal-open');
 profileDialog.querySelector('h2')?.focus();
}
function drawProfilePicker(){
 const {type,choosing}=profilePicker,prefs=profilePreferences(s.profileDisplay),current=displayFate(portraitChoices,prefs[type]);
 const header='<div class="dialog-top"><h2 id="profile-title" tabindex="-1">'+profileLabel[type]+'</h2>'+
  button(choosing?'Back':'Close',choosing?'profile-back':'profile-close')+'</div>';
 if(!choosing){
  profileDialog.innerHTML=header+'<div class="profile-choice-preview">'+profilePortrait(current,'profile-preview-image')+
   '<div><strong'+(current?' class="fate-title"':'')+'>'+(current?.name??'No God Fates yet')+'</strong><small>'+(prefs[type]&&current?.name===prefs[type]?'Custom Fate':'Strongest Fate')+'</small></div></div>'+
   '<div class="profile-choice-actions">'+button('Strongest Fate','profile-strongest','','wide')+
   button('Custom Fate','profile-custom','','wide',!portraitChoices.length)+'</div>';
  return;
 }
 const paging=choicePage(portraitChoices,profilePicker.page);profilePicker.page=paging.page;
 profileDialog.innerHTML=header+(paging.cards.length?'<div class="card-picker-grid">'+paging.cards.map(f=>
  '<button type="button" class="charter-choice-tile" data-action="profile-pick" data-val="'+f.id+'" aria-label="Choose '+f.name+'"'+(prefs[type]===f.name?' aria-pressed="true"':'')+'>'+
  '<span class="charter-choice-art rarity-box"'+rarityStyle(f)+'>'+profilePortrait(f,'profile-option-art')+'</span><strong class="fate-title">'+f.name+'</strong><small>Lv '+f.lv+'</small></button>'
 ).join('')+'</div>'+selectionPager(paging,'profile-page'):'<p>No God Fates yet. Open a pack to find one.</p>');
}
profileDialog.addEventListener('click',e=>{
 if(e.target===profileDialog){profileDialog.close();return;}
 const btn=e.target.closest('button[data-action]'),p=profilePicker;
 if(!btn||!p||btn.disabled)return;
 const {action,val}=btn.dataset,id=Number(val);
 if(action==='profile-close'){profileDialog.close();return;}
 if(action==='profile-custom'){p.choosing=true;p.page=0;}
 else if(action==='profile-back'){p.choosing=false;}
 else if(action==='profile-page'&&[-1,1].includes(id)){p.page+=id;}
 else if(action==='profile-pick'||action==='profile-strongest'){
  const card=action==='profile-pick'&&p.choosing?choicePage(portraitChoices,p.page).cards.find(f=>f.id===id):null;
  if(action==='profile-pick'&&!card)return;
  s.profileDisplay={...profilePreferences(s.profileDisplay),[p.type]:card?.name??null};
  save();profileDialog.close();sound.cue('claim');render();
  if(p.type==='avatar'&&account.signedIn())void account.savePortraitChoice();
  return;
 }else return;
 drawProfilePicker();profileDialog.scrollTop=0;profileDialog.querySelector('h2')?.focus();
});
profileDialog.addEventListener('close',()=>{
 document.documentElement.classList.remove('fate-modal-open');
 const view=profilePicker;profilePicker=null;
 const focus=view?.opener?.isConnected?view.opener:app.querySelector('[data-action="profile-'+view?.type+'"]');
 focus?.focus({preventScroll:true});
});
resetDialog.addEventListener('close',()=>document.documentElement.classList.remove('fate-modal-open'));
resetDialog.querySelector('form').addEventListener('submit',async e=>{
 if(e.submitter?.value!=='reset')return;
 e.preventDefault();
 // Reset this playtest save only, not the account name or privacy choice.
 const fresh={...newSave(),accountName:s.accountName,anonymousCommander:s.anonymousCommander,battleSpeed:s.battleSpeed};
 if(account.signedIn()){
  if(account.conflict()){resetDialog.querySelector('[role="alert"]').textContent='Resolve the cloud save conflict before resetting.';return;}
  if(b&&!b.done||warp||rankedPending){resetDialog.querySelector('[role="alert"]').textContent='Finish the current battle or voyage first.';return;}
  const previous=s;const submit=e.submitter;submit.disabled=true;s=fresh;
  const written=await account.sync(true);
  if(!written){s=previous;resetDialog.querySelector('[role="alert"]').textContent='Could not reset the cloud save. Progress was kept.';submit.disabled=false;return;}
  resetDialog.close();location.reload();return;
 }
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(fresh));}
 catch{resetDialog.querySelector('[role="alert"]').textContent='Could not reset this browser’s save.';return;}
 cancelBattleFrame();clearTimeout(finishingTimer);b=null;stopRematch();stopExpedition();
 resetDialog.close();location.reload();
});
const COMMANDER_RENAME_GEMS=200;
function openRename(){
 if(!shopAvailable()||usernameDialog.open)return;
 renaming=true;
 usernameDialog.querySelector('h2').textContent='Change Commander Name';
 const input=usernameDialog.querySelector('input'),error=usernameDialog.querySelector('#username-error');
 input.value=s.accountName;input.removeAttribute('aria-invalid');error.hidden=true;
 const cost=usernameDialog.querySelector('#username-rename-cost');
 cost.hidden=false;cost.textContent='Cost: '+COMMANDER_RENAME_GEMS+' Gems · Balance: '+number(gemTotal())+' Gems';
 usernameDialog.querySelector('[type="submit"]').textContent='Rename · '+COMMANDER_RENAME_GEMS+' Gems';
 usernameDialog.querySelector('[data-action="cancel-rename"]').hidden=false;
 usernameDialog.showModal();document.documentElement.classList.add('fate-modal-open');input.select();
}
usernameDialog.querySelector('[data-action="cancel-rename"]').addEventListener('click',()=>{if(renaming&&!commerceBusy)usernameDialog.close();});
usernameDialog.addEventListener('close',()=>{
 if(!renaming)return;
 renaming=false;usernameDialog.querySelector('#username-rename-cost').hidden=true;document.documentElement.classList.remove('fate-modal-open');
 app.querySelector('[data-action="change-commander-name"]')?.focus({preventScroll:true});
});
const fateDisplayClass=f=>isTherian(f)?THERIAN_TYPE:classOf(f);
function cardFace(f,{variant='mini',foil=true}={}){
 const portrait=byFateName.get(f.name),r=R[f.r],{hp,atk}=fateStatsAt(s,f);
 return fateCard3D({name:f.name,art:portrait?'./assets/'+fatePortraitPath(portrait.slug):null,
  artMarkup:portrait?null:fateArt(f.name),rarity:r[0],role:fateDisplayClass(f),
  level:f.lv,stats:[['ATK',number(atk)],['HP',number(hp)]],
  variant,therian:foil&&isTherian(f),foilPhase:-(Math.abs(f.id||0)%13)*.49,favorite:isFavoriteFate(s,f.id),tone:RARITY_BORDER[f.r]});
}
const formationNames=['Left','Center','Right'];
function card(f,mode='',count=1,lane=-1){
 const r=R[f.r],gear=equippedItems(s,f),canInspect=mode==='collection'||mode==='team'||mode==='pull';
 const control=canInspect?'<button type="button" class="face-button'+(count>2?' stacked triple':count>1?' stacked':'')+'" data-action="inspect" data-val="'+f.id+'"'+(mode==='pull'?' data-pull-preview':'')+' aria-label="'+f.name+', '+r[0]+', level '+f.lv+(count>1?', '+count+' copies':'')+(isFavoriteFate(s,f.id)?', favorited':'')+(gear.length?', '+gear.map(i=>i.name).join(', ')+' equipped':'')+'">'+cardFace(f,{variant:mode==='pull'?'pack':'mini',foil:mode!=='pull'})+(gear.length?'<span class="equipped-art-badges" aria-hidden="true">'+gear.map(item=>'<span class="item-equipped-badge"><img src="./assets/items/'+item.id+'.webp" alt="" width="20" height="20" decoding="async"></span>').join('')+'</span>':'')+(count>1?'<span class="copy-count" aria-hidden="true">×'+count+'</span>':'')+'</button>':cardFace(f);
 const arrow=(dir,label,glyph,blocked)=>'<button type="button" data-action="shift-formation" data-val="'+f.id+'" data-direction="'+dir+'" aria-label="Move '+f.name+' '+label+'"'+(blocked?' disabled':'')+'>'+glyph+'</button>';
 const teamControls=mode==='team'?'<div class="squad-actions"><div class="formation-arrows">'+arrow(-1,'left','←',lane===0)+arrow(1,'right','→',lane===2)+'</div>'+button('Remove','equip',f.id,'team-remove')+'</div>':'';
 return '<article class="card-wrap '+(mode==='pull'?'pull-card':'')+'" style="--c:'+r[2]+';--rarity-border:'+RARITY_BORDER[f.r]+'">'+control+teamControls+'</article>';
}
const grid=(party,mode)=>'<div class="grid">'+party.map(f=>card(f,mode)).join('')+'</div>';
const itemDescriptionMarkup=copy=>{
 const parts=itemDescriptionParts(copy);
 return parts.map(p=>p.scales?'<strong class="fate-scaling-value">'+escapeOnline(p.text)+'</strong>':escapeOnline(p.text)).join('')+
  (parts.some(p=>p.scales)?'<br><small>Highlighted values improve with level.</small>':'');
};
const itemTile=(item,copy=item,compact=true)=>'<span class="item-tile god-item-tile" aria-hidden="true">'+godItemCard({slug:item.id,lv:copy.lv,r:copy.r??item.r},{compact})+'</span>';
function itemFace(copy,{favorite=isFavoriteItem(s,copy.id)}={}){
 return '<span class="item-card-face god-item-face">'+godItemCard(copy,{favorite})+'</span>';
}
function itemSection(f,{compact=false}={}){
 if(isTherian(f))return '<section class="gear-slots-panel" aria-label="Equipment"><small class="eyebrow">Equipment</small><p class="muted">Therians can’t equip God Fate items.</p></section>';
 const equipped=itemSlots(s,f.id),capacity=itemSlotCount(f),eligible=pickerChoices(f).length;
 const slots=ITEM_SLOT_LEVELS.map((lv,i)=>{
  const copy=equipped[i],item=copy&&itemById.get(copy.slug);
  const name=i>=capacity?'Slot '+(i+1)+' locked until level '+lv:item?'Slot '+(i+1)+': '+item.name+', level '+copy.lv:'Add item to slot '+(i+1)+' · '+eligible+' eligible copies';
  return '<button type="button" class="gear-slot'+(copy?' filled':'')+'" aria-label="'+name+'" data-action="open-gear-slot" data-val="'+f.id+'" data-slot="'+i+'"'+(i>=capacity?' disabled':'')+'>'+
   (item?itemTile(item,copy):i>=capacity?'<span aria-hidden="true">🔒</span><small>Lv '+lv+'</small>' :'<span aria-hidden="true">+</span><small>'+eligible+'</small>')+'</button>';
 }).join('');
 const count=equipped.filter(Boolean).length+' / '+capacity;
 return '<section class="gear-slots-panel'+(compact?' gear-slots-panel-square':'')+'" aria-label="Equipment"><small class="eyebrow">'+
  (compact?'Equipment <span aria-label="'+count+' equipped">'+count+'</span>':'Equipment · '+count+' equipped')+
  '</small><div class="gear-slots">'+slots+'</div></section>';
}
function pickerChoices(f,slot=null){
 const current=itemSlots(s,f.id),slugs=new Set(current.filter(Boolean).map(copy=>copy.slug));
 return itemCopies(s).filter(copy=>!slugs.has(copy.slug)&&(slot===null?fateCanEquipItem(f,copy,current):canSeatGodItem(s,f.id,slot,copy)));
}
const pickerHeader=(f,title)=>'<div class="dialog-top"><h2 id="fate-dialog-title" tabindex="-1">'+title+'</h2>'+button('Back','gear-back',f.id)+'</div>';
function drawSlot(f){
 const {slot}=slotView;
 const equipped=itemSlots(s,f.id)[slot];
 let body;
 const review=slotView.review,selected=review&&itemCopies(s).find(copy=>copy.id===review.id);
 if(selected&&!equipped){
  const item=itemById.get(selected.slug),owner=itemCopyHolder(s,selected.id),max=selected.lv>=MAX_ITEM_LEVEL,cost=itemUpgradeCost(selected);
  body=pickerHeader(f,'Review item')+'<div class="gear-item-detail"><div>'+itemFace(selected)+'</div><div><h3>'+item.name+'</h3><p>'+itemDescriptionMarkup(selected)+'</p>'+godItemStats(selected)+
   '<small>'+(owner?'Moves from '+owner.fate.name+' to '+f.name:'Equips on '+f.name)+' · Slot '+(slot+1)+'</small></div></div>'+
   '<div class="pair gear-review-actions upgrade-triplet">'+button(max?'Max level · '+MAX_ITEM_LEVEL:'Upgrade · '+money(cost),'upgrade-gear-review',f.id,'wide',max||s.units<cost)+
    tenUpgradeButton(fateUpgradeQuote(s,selected.id,{item:true,count:UPGRADE_BATCH}),'ten-upgrade-gear-review',f.id)+
    button('Max Affordable Upgrade','max-upgrade-gear-review',f.id,'wide max-affordable',max||s.units<cost)+'</div>'+
    button(owner?'Confirm move':'Confirm equip','confirm-gear',f.id,'primary wide');
 }else if(equipped){
  const item=itemById.get(equipped.slug);
  body=pickerHeader(f,item.name)+'<div class="gear-item-detail">'+itemFace(equipped)+'<div><p>'+itemDescriptionMarkup(equipped)+'</p>'+godItemStats(equipped)+'<small>Equipped on '+f.name+' · Slot '+(slot+1)+'</small></div></div>'+
   (equipped.lv<MAX_ITEM_LEVEL?'<div class="pair fate-upgrade-choice upgrade-triplet">'+
   button('Upgrade · '+money(itemUpgradeCost(equipped)),'upgrade-gear-equipped',f.id,'primary wide',s.units<itemUpgradeCost(equipped))+
   tenUpgradeButton(fateUpgradeQuote(s,equipped.id,{item:true,count:UPGRADE_BATCH}),'ten-upgrade-gear-equipped',f.id)+
   button('Max Affordable Upgrade','max-upgrade-gear-equipped',f.id,'wide max-affordable',s.units<itemUpgradeCost(equipped))+'</div>':
   ascensionButton(fateAscensionQuote(s,equipped.id,{item:true}),'ascend-item',equipped.id))+
   button('Unequip','clear-gear-slot',f.id,'wide');
 }else{
  const groups=groupFateChoices(pickerChoices(f,slot),c=>c.slug),group=groups.find(g=>g.key===slotView.group);
  const paging=choicePage(group?group.copies:groups,group?slotView.copyPage:slotView.page);
  if(group)slotView.copyPage=paging.page;else slotView.page=paging.page;
  const cards=paging.cards.map(entry=>{
   const copy=group?entry:entry.lead,item=itemById.get(copy.slug),owner=itemCopyHolder(s,copy.id);
   const multi=!group&&entry.count>1,action=multi?'gear-show-copies':'pick-gear';
   const label=multi?'Choose '+entry.count+' copies of '+item.name:'Review '+item.name+', level '+copy.lv+(owner?', from '+owner.fate.name:'');
   const footer=multi?'<span class="gear-in-use">×'+entry.count+' copies</span>':owner?'<span class="gear-in-use">On '+owner.fate.name+'</span>':group?'<span class="gear-in-use">Copy '+copy.id+'</span>':'';
   return '<button type="button" class="equipment-card-button equipment-pick" data-action="'+action+'" data-val="'+f.id+'" data-copy="'+copy.id+'" data-from="'+(owner?.fate.id??'')+'" data-from-slot="'+(owner?.slot??'')+'" aria-label="'+label+'">'+itemFace(copy)+footer+'</button>';
  }).join('');
  body=pickerHeader(f,group?'Choose '+itemById.get(group.key).name+' copy':'Equip slot '+(slot+1))+(cards?
   '<p class="muted">'+(group?'Highest level first, then oldest copy.':'Rarest first. Tap an item to review it or choose from its copies.')+'</p><div class="equipment-card-grid">'+cards+'</div>'+
   (paging.pages>1?'<div class="gear-pager">'+button('Previous','gear-prev',f.id,'',paging.page===0)+'<small aria-live="polite">Page '+(paging.page+1)+' of '+paging.pages+'</small>'+button('Next','gear-next',f.id,'',paging.page>=paging.pages-1)+'</div>':''):
   '<p class="muted">'+(itemCopies(s).length?'No compatible items. Fates can equip their rarity or lower.':'Discover items on Charter voyages first.')+'</p>');

 }
 fateDialog.innerHTML=body+(notice?'<p class="dialog-note" role="status" tabindex="-1">'+notice+'</p>':'');
}
function fusionStats(rows,label='Stats before and after'){
 return '<table class="fusion-stats" aria-label="'+label+'"><thead><tr><th scope="col">Stat</th><th scope="col">Before</th><th aria-hidden="true"></th><th scope="col">After</th></tr></thead>'+
  '<tbody>'+rows.map(([label,from,to])=>'<tr><th scope="row">'+label+'</th><td>'+from+'</td><td class="fusion-arrow" aria-hidden="true">→</td>'+
   '<td class="fusion-result'+(from!==to?' improved':'')+'">'+to+'</td></tr>').join('')+'</tbody></table>';
}
function itemFusionStats(copy,to,saleAfter){
 const after={...copy,lv:to},next=new Map(itemEffectStats(after));
 return fusionStats([['Level',copy.lv,to],['Sell value',money(itemSaleValue(copy)),money(saleAfter??itemSaleValue(after))],
  ...itemEffectStats(copy).map(([key,val])=>[key,val,next.get(key)])]);
}
function championFusionStats(f,to,saleAfter){
 const before=fateStatsAt(s,f),after=fateStatsAt(s,f,to);
 return fusionStats([['Level',f.lv,to],['Sell value',money(fateSaleValue(f)),money(saleAfter??fateSaleValue({...f,lv:to}))],['Health',before.hp,after.hp],['Attack',before.atk,after.atk],
  ...(before.heal||after.heal?[['Healing',before.heal,after.heal]]:[])]);
}
const equipmentSaleDraft=(id,stack)=>stack.length?{id,stack,count:1}:null;
function equipmentSaleControls(review,action,allAction,locked){
 const quote=equipmentSaleQuote(review.stack,review.count),max=review.stack.length;
 return '<small>'+max+' unused '+(max===1?'copy':'copies')+' available. Equipped copies are kept.</small>'+
  (max>3?'<label class="quantity-label">How many to sell? <input type="number" inputmode="numeric" data-equipment-sale-quantity min="1" max="'+max+'" step="1" value="'+(review.count||'')+'"></label>':'')+
  (max>1?button('Sell All ('+max+')',allAction,review.id,'wide',locked):'')+
  '<p><strong data-equipment-sale-total>'+(quote?money(quote.value):'Choose a quantity')+'</strong> total</p>'+
  button(review.count===max&&max>1?'Confirm Sell All':'Confirm Sell'+(quote?' '+review.count:''),action,review.id,'primary wide',locked||!quote);
}
function fateQuantityControls(review,action,locked){
 const max=review.stack.length,count=review.count,quote=equipmentSaleQuote(review.stack,count);
 return '<p>'+max+' unused '+(max===1?'copy':'copies')+' available. Lowest sell value first.</p>'+
  (max>1?'<div class="fate-sale-quantity" role="group" aria-label="Quantity to sell"><span>Quantity <output aria-live="polite">'+count+'</output> / '+max+'</span>'+
   button('−1','fate-sale-step-minus',review.id,'',locked||count<=1)+
   button('+1','fate-sale-step-one',review.id,'',locked||count>=max)+
   button('+10','fate-sale-step-ten',review.id,'',locked||count>=max)+
   button('Max','fate-sale-step-max',review.id,'',locked||count>=max)+'</div>'+
   button('Sell All ('+max+')','fate-sale-step-all',review.id,'wide',locked):'')+
  '<p role="status"><strong>'+ (quote?money(quote.value):'Unavailable')+'</strong> total</p>'+
  button(count===max&&max>1?'Confirm Sell All':'Confirm Sell '+count,action,review.id,'primary wide',!quote||locked);
}
const fateSaleSteps={'fate-sale-step-minus':-1,'fate-sale-step-one':1,'fate-sale-step-ten':10,'fate-sale-step-max':Infinity,'fate-sale-step-all':Infinity};
function stepFateSale(review,action,draw,dialog,confirm){
 review.count=Math.max(1,Math.min(review.stack.length,review.count+fateSaleSteps[action]));
 draw();
 const target=dialog.querySelector('[data-action="'+action+'"]:not(:disabled)');
 (action==='fate-sale-step-all'?null:target)?.focus({preventScroll:true});
 if(action==='fate-sale-step-all'||!target)dialog.querySelector('[data-action="'+confirm+'"]')?.focus({preventScroll:true});
}
function updateEquipmentReview(dialog,review,count,locked){
 const quote=equipmentSaleQuote(review.stack,count);
 review.count=quote?count:0;
 const confirm=dialog.querySelector('[data-action="confirm-item-sale"], [data-action="fleet-sale-confirm"], [data-action="confirm-consumable-sale"]');
 if(!confirm)return;
 confirm.disabled=!quote||locked;
 confirm.textContent=quote&&count===review.stack.length&&count>1?'Confirm Sell All':'Confirm Sell'+(quote?' '+count:'');
 dialog.querySelector('[data-equipment-sale-total]').textContent=quote?money(quote.value):'Choose a quantity';
}
function updateEquipmentQuote(dialog,review,input,locked){
 if(review&&input.matches('[data-equipment-sale-quantity]'))updateEquipmentReview(dialog,review,input.valueAsNumber,locked);
}
function selectAllEquipment(dialog,review){
 const input=dialog.querySelector('[data-equipment-sale-quantity]');
 if(input)input.value=review.stack.length;
 updateEquipmentReview(dialog,review,review.stack.length,false);
}
function inventoryMarketArrow(key,now){
 const {mark,tone,label}=inventoryMarketBadge(charterConsumableMarketPercent(s,key,now));
 return '<span class="item-market-arrow item-market-'+tone+'" id="market-'+key+'" data-market-key="'+key+'" title="'+label+'"><span aria-hidden="true">'+mark+'</span><span class="item-market-sr">'+label+'</span></span>';
}
function refreshConsumableMarket(force=false){
 const grid=tab==='consumables'?app.querySelector('[data-consumable-market-hour]'):null;
 const now=Date.now(),hour=inventoryMarketHour(now);
 if(grid&&(force||Number(grid.dataset.consumableMarketHour)!==hour)){
  for(const badge of grid.querySelectorAll('[data-market-key]'))badge.outerHTML=inventoryMarketArrow(badge.dataset.marketKey,now);
  grid.dataset.consumableMarketHour=hour;
 }
 if(!maracaDialog||!charterCardDialog.open)return;
 const price=charterCardDialog.querySelector('[data-action="review-consumable-sale"]');
 if(!price||!force&&Number(price.dataset.marketHour)===hour)return;
 const key=maracaDialog.key,card=charterConsumableFirst(s.fleet,key);
 if(!card)return;
 const label='Sell · '+money(charterConsumableResaleValue(s,key,card.finderLevel,now));
 if(price.textContent!==label)price.textContent=label;
 price.dataset.marketHour=hour;
}
const itemFavoriteButton=(favorite,action,id,disabled=false)=>button(favorite?'★ Favorited':'☆ Favorite',action,id,'wide',disabled)
 .replace(' data-action',' aria-pressed="'+favorite+'" data-action');
const charterItemFavorite=(card)=>card.id!=null&&['gear','part'].includes(card.kind)?
 itemFavoriteButton(isFavoriteItem(s.fleet,card.id),'toggle-charter-item-favorite',card.id,fleetLocked()):'';
function drawItemDetail(){
 const copy=itemCopies(s).find(x=>x.id===itemInspectId);if(!copy){fateDialog.close();return;}
 const item=itemById.get(copy.slug),copies=itemCopies(s,copy.slug).sort((a,b)=>b.lv-a.lv||a.id-b.id),owner=itemCopyHolder(s,copy.id);
 if(fateSaleReview?.item){
  const quote=fateSaleReview;
  fateDialog.innerHTML='<div class="dialog-top"><h2 id="fate-dialog-title" tabindex="-1">Sell '+item.name+'?</h2>'+button('Back','cancel-item-sale',copy.id)+'</div>'+
   '<div class="gear-item-detail">'+itemFace(copy)+'<div><p>Equipped and favorited copies are kept.</p></div></div>'+
   equipmentSaleControls(quote,'confirm-item-sale','select-all-item-sale',fleetLocked());
  return;
 }
 const fuse=itemFusePlan(s,copy.id);
 if(fateReview?.item){
  const {to,ids,trained,saleAfter}=fateReview;
  fateDialog.innerHTML='<div class="dialog-top"><h2 id="fate-dialog-title" tabindex="-1">Fuse '+item.name+'?</h2>'+button('Close','close-inspect')+'</div>'+
   '<section class="box merge-review">'+itemFusionStats(copy,to,saleAfter)+'<p>Consumes '+ids.length+' spare '+(ids.length===1?'copy':'copies')+
    (trained?' (including '+trained+' upgraded)':'')+' for +'+(to-copy.lv)+' levels. Level-99, equipped and favorited copies are protected.</p><div class="pair">'+
    button('Cancel','cancel-review',copy.id)+button('Confirm fuse','confirm-item-fuse',copy.id,'primary')+'</div></section>';
  return;
 }

 const pick=copies.length>1?button('Choose copy · Lv '+copy.lv,'open-copy-picker',copy.id,'wide'):'';
 const sellable=itemSaleStack(s,copy.id),favorite=isFavoriteItem(s,copy.id);
 fateDialog.innerHTML='<div class="dialog-top"><h2 id="fate-dialog-title">'+item.name+'</h2>'+button('Close','close-inspect')+'</div><div class="gear-item-detail">'+itemFace(copy)+
  '<div><p>'+itemDescriptionMarkup(copy)+'</p>'+godItemStats(copy)+'<small>'+(owner?'On '+owner.fate.name+' · Slot '+(owner.slot+1):'Not equipped')+'</small>'+
  button('View Artwork','view-fate-artwork',copy.id)+'</div></div>'+pick+
  upgradeControls(copy,true)+itemFavoriteButton(favorite,'toggle-god-item-favorite',copy.id)+
  (sellable.length?button(owner||favorite?'Sell Unused ('+sellable.length+')':'Sell · '+money(sellable[0].value),'review-item-sale',copy.id,'wide',fleetLocked()):favorite?'<small>Favorited copies can’t be sold or fused away.</small>':'<small>No unused copies to sell.</small>')+
  (fuse.spares.length?'<div class="item-fuse-controls"><small>Each spare adds its full level. Level-99, equipped and favorited copies are protected.</small><div class="pair">'+
    button('Fuse 1','fuse-item-one',copy.id,'wide')+
    button('Fuse All ('+fuse.spares.length+')','fuse-item-all',copy.id,'wide')+'</div></div>':'')+
  (notice?'<p class="dialog-note" role="status" tabindex="-1">'+notice+'</p>':'');
}
function showItemInspect(id,btn){
 if(!itemCopies(s).some(copy=>copy.id===id))return;
 resetFateDetail();itemInspectId=id;focusReturn=btn;redrawDialog();
 if(!fateDialog.open){fateDialog.showModal();document.documentElement.classList.add('fate-modal-open');}
}
const selectionPager=(p,action)=>p.pages>1?'<nav class="gear-pager" aria-label="Selection pages">'+
 button('Previous',action,-1,'',p.page===0)+'<small aria-live="polite">Page '+(p.page+1)+' of '+p.pages+'</small>'+
 button('Next',action,1,'',p.page===p.pages-1)+'</nav>':'';
function copyChoices(){
 if(itemInspectId!==null){
  const current=itemCopies(s).find(x=>x.id===itemInspectId);
  return current?itemCopies(s,current.slug).sort((a,b)=>b.lv-a.lv||a.id-b.id):[];
 }
 const current=s.owned.find(x=>x.id===inspectId);return current?copiesOf(s,current):[];
}
function drawCopyPicker(){
 const paging=choicePage(copyChoices(),copyView.page),isItem=itemInspectId!==null;
 copyView.page=paging.page;
 fateDialog.innerHTML='<div class="dialog-top"><h2 id="fate-dialog-title" tabindex="-1">Choose copy</h2>'+button('Back','close-copy-picker')+'</div>'+
  '<div class="card-picker-grid">'+paging.cards.map((c,i)=>{
   const assigned=isItem?itemCopyHolder(s,c.id)?.fate.name:s.team.includes(c.id)?'Deployed':null;
   const selected=c.id===(isItem?itemInspectId:inspectId);
   return '<button class="card-picker-copy" type="button" data-action="choose-copy" data-val="'+c.id+'" aria-pressed="'+selected+'">'+
    (isItem?itemFace(c):cardFace(c))+'<small>Copy '+(paging.start+i+1)+' · Lv '+c.lv+(selected?' · Selected':'')+(assigned?' · '+(isItem?'On ':'')+assigned:'')+'</small></button>';
  }).join('')+'</div>'+selectionPager(paging,'copy-page');
}
function closeCopyPicker(){
 copyView=null;redrawDialog();fateDialog.querySelector('[data-action="open-copy-picker"]')?.focus();
}
function itemOrFateForUpgrade(review){
 return review.item?itemCopies(s).find(c=>c.id===review.id):s.owned.find(c=>c.id===review.id);
}
const ascensionTier=r=>ASCENSION_RARITIES[r];
function ascensionButton(quote,action,id){
 return quote?button('Ascend to '+ascensionTier(quote.to)+' · '+money(quote.cost),action,id,'primary wide ascension-action'):'';
}
function ascensionRows(q,stats){
 return [['Rarity',ascensionTier(q.from),ascensionTier(q.to)],['Level',q.before.lv,q.after.lv],...stats];
}
function ascensionPreview(q,stats,kind){
 const price='<p>Cost: <strong>'+money(q.cost)+' Units</strong></p>';
 return '<section class="box ascension-review">'+fusionStats(ascensionRows(q,stats),'Stats before and after ascension')+
  '<p>'+(kind==='god'?'Ascended God Fates permanently gain '+Math.round((GOD_ASCENSION_BONUS-1)*100)+'% over their normal stats at the new rarity.':'Ascension improves this '+(kind==='item'?'item’s own effects.':'card’s own stats.'))+
  ' Keeps level 99.'+(q.unequips?' This item will return to inventory because it will outrank '+q.holder.fate.name+'.':' Keeps its current assignments.')+'</p>'+price+
  (q.affordable?'':'<p>Need '+money(q.cost-s.units)+' more Units.</p>')+'</section>';
}
function drawFateAscension(){
 const q=fateAscension,card=q?.before;if(!card)return;
 const checks=q.item?itemEffectStats(card).map(([key,val])=>[key,val,new Map(itemEffectStats(q.after)).get(key)]):
  [['Health',card.hp,q.after.hp],['Attack',card.atk,q.after.atk],...(card.heal?[['Healing',card.heal,q.after.heal]]:[])];
 fateDialog.innerHTML='<div class="dialog-top"><h2 id="fate-dialog-title" tabindex="-1">Ascend '+(q.item?itemById.get(card.slug).name:card.name)+'?</h2>'+button('Back','cancel-fate-ascension')+'</div>'+
  ascensionPreview(q,checks,q.item?'item':'god')+button('Confirm Ascend','confirm-fate-ascension',q.id,'primary wide',!q.affordable);
}
function cancelFateAscension(){
 const action=fateAscension?.item?'ascend-item':'ascend-god';fateAscension=null;redrawDialog();
 fateDialog.querySelector('[data-action="'+action+'"]')?.focus({preventScroll:true});
}
function tenUpgradeButton(quote,action,id){
 const price=quote?.batchCost;
 return button('Upgrade ×10'+(price!=null?'<small class="upgrade-ten-price">'+money(price)+'</small>':''),action,id,'wide',
  !quote||(quote.to??quote.level)===quote.from);
}
function upgradeControls(target,item=false){
 const quote=fateUpgradeQuote(s,target.id,{item}),cap=item?MAX_ITEM_LEVEL:MAX_FATE_LEVEL;
 if(target.lv>=cap){
  const q=fateAscensionQuote(s,target.id,{item});
  return ascensionButton(q,item?'ascend-item':'ascend-god',target.id)||'<small>Level '+cap+(item?' · Maximum rarity':' · No further ascension')+'</small>';
 }
 const single=item?'upgrade-item':'upgrade',max=item?'max-upgrade-item':'max-upgrade';
 return '<div class="pair fate-upgrade-choice upgrade-triplet">'+button('Upgrade · '+money(item?itemUpgradeCost(target):upgradeCost(target)),single,target.id,'primary wide',quote.to===quote.from)+
  tenUpgradeButton(fateUpgradeQuote(s,target.id,{item,count:UPGRADE_BATCH}),item?'ten-upgrade-item':'ten-upgrade',target.id)+
  button('Max Affordable Upgrade',max,target.id,'wide max-affordable',quote.to===quote.from)+'</div>';
}
function beginFateUpgrade(id,item,source){
 if(fateUpgrade||fateReview)return;
 const quote=fateUpgradeQuote(s,id,{item,max:source.startsWith('max-'),count:source.startsWith('ten-')?UPGRADE_BATCH:1});
 if(!quote||quote.from===quote.to)return;
 fateUpgrade={...quote,source};notice='';
 redrawDialog();fateDialog.querySelector('h2')?.focus();
}
function drawFateUpgrade(){
 const review=fateUpgrade,target=itemOrFateForUpgrade(review);
 if(!target||target.lv!==review.from)return cancelFateUpgrade();
 const name=review.item?itemById.get(target.slug).name:target.name;
 fateDialog.innerHTML='<div class="dialog-top"><h2 id="fate-dialog-title" tabindex="-1">'+(review.max?'Max Affordable Upgrade: ':review.count===UPGRADE_BATCH?'Upgrade ×10: ':'Upgrade ')+name+'?</h2>'+button('Back','cancel-fate-upgrade')+'</div>'+
  (review.item?itemFusionStats(target,review.to):championFusionStats(target,review.to))+
  '<p>Cost: '+money(review.cost)+'</p>'+button(review.max?'Confirm Max Upgrade':review.count===UPGRADE_BATCH?'Confirm ×10 upgrade':'Confirm upgrade','confirm-fate-upgrade',review.id,review.max?'wide max-affordable':'primary wide',s.units<review.cost);
}
function cancelFateUpgrade(){
 const action=fateUpgrade?.source;fateUpgrade=null;redrawDialog();
 if(action)fateDialog.querySelector('[data-action="'+action+'"]')?.focus();
}
function confirmFateUpgrade(id){
 const review=fateUpgrade,target=review&&itemOrFateForUpgrade(review);
 if(!target||review.id!==id||review.from!==target.lv)return cancelFateUpgrade();
 const upgraded=applyFateUpgrade(s,review);
 fateUpgrade=null;
 if(upgraded){notice='Upgraded to level '+review.to+'.';save();sound.cue('upgrade');render();}
 else notice='The price or available Units changed. Preview the upgrade again.';
 redrawDialog();(fateDialog.querySelector('.dialog-note')??fateDialog.querySelector('h2'))?.focus();
}
const saleSkipChoice=f=>'<label class="sale-skip-choice"><input type="checkbox" data-skip-sale-confirmation> Skip future confirmations for '+R[f.r][0]+' Fates</label>';
function showFateSaleReceipt(name,value,count=1){
 fateCollectionSale='Sold '+(count>1?count+' copies of ':'')+name+' for '+money(value)+'.';
 fateDialog.close();resetFateDetail();document.documentElement.classList.remove('fate-modal-open');
 save();sound.cue('claim');render();
 app.querySelector('.collection-sale-message')?.focus({preventScroll:true});
}
function finishCollectionSale(f,value,skip=false){
 if(!f||!sellFate(s,f.id,value,{removeFromTeam:true})){
  notice='This Fate is protected or its value changed.';redrawDialog();return;
 }
 if(skip)setFateSaleConfirmation(s,f.r,false);
 return showFateSaleReceipt(f.name,value);
}
function drawCollectionSale(){
 const q=fateSaleReview,f=s.owned.find(c=>c.id===q?.id);
 if(!f){fateSaleReview=null;fateDialog.close();return;}
 if(q.stack){
  fateDialog.innerHTML='<div class="dialog-top"><h2 id="fate-dialog-title" tabindex="-1">Sell '+f.name+'?</h2>'+button('Back','cancel-collection-sale',f.id)+'</div>'+
   '<p>Deployed, equipped, and favorited copies are kept.</p>'+fateQuantityControls(q,'confirm-collection-sale',fleetLocked());
  return;
 }
 const equipped=equippedItems(s,f).length>0,deployed=s.team.includes(f.id);
 fateDialog.innerHTML='<div class="dialog-top"><h2 id="fate-dialog-title" tabindex="-1">Sell '+f.name+'?</h2>'+button('Back','cancel-collection-sale',f.id)+'</div>'+
  '<div class="dialog-fate">'+cardFace(f)+'<div class="dialog-data"><strong>'+money(q.value)+'</strong><small>This copy is permanently sold. Other copies are kept.</small>'+
  (deployed?'<small>This Fate will be removed from your squad.</small>':'')+(equipped?'<small>Equipped items return to inventory.</small>':'')+'</div></div>'+
  saleSkipChoice(f)+button('Confirm Sell · '+money(q.value),'confirm-collection-sale',f.id,'primary wide',isFavoriteFate(s,f.id));
}
function redrawDialog(){
 if(fateSaleReview?.item)return drawItemDetail();
 if(fateSaleReview)return drawCollectionSale();
 if(fateAscension)return drawFateAscension();
 if(fateUpgrade)return drawFateUpgrade();
 if(copyView)return drawCopyPicker();
 if(itemInspectId!==null)return drawItemDetail();
 const f=s.owned.find(c=>c.id===inspectId);if(!f){fateDialog.close();return;}
 if(slotView)return drawSlot(f);
 const copies=copiesOf(s,f),plan=mergePlan(s,f.id),already=s.team.includes(f.id),favorite=isFavoriteFate(s,f.id);
 const bulkSellable=copies.length>1?fateSaleStack(s,f.id).length:0;
 const another=already&&s.team.length<3&&copies.find(c=>!s.team.includes(c.id));
 const selectable=copies.length>1?button('Choose copy · Lv '+f.lv,'open-copy-picker',f.id,'wide'):'';
 const levelGain=plan.copies.reduce((sum,c)=>sum+(c.lv??1),0),firstGain=plan.copies[0]?.lv??1;
 const matching=plan.copies.length>0?'<div class="pair fuse-actions">'+button('Fuse 1<br><small>+'+firstGain+' '+(firstGain===1?'level':'levels')+'</small>','review-fuse-one',f.id,'wide')+button('Fuse All<br><small>+'+levelGain+' '+(levelGain===1?'level':'levels')+'</small>','review-fuse-all',f.id,'wide')+'</div>':copies.length>1?'<small>'+(f.lv>=MAX_FATE_LEVEL?'At the level cap.':'No eligible copies fit. Level-99, deployed and favorited copies are protected.')+'</small>':'';
 const title='<div class="dialog-top"><h2 id="fate-dialog-title" class="fate-title" tabindex="-1">'+f.name+'</h2>'+button('Close','close-inspect',f.id)+'</div>';
 const status=notice?'<p class="dialog-note" role="status" tabindex="-1">'+notice+'</p>':'';
 if(fateReview){
  const {ids,trained}=fateReview;
  const itemReturned=plan.copies.slice(0,ids.length).some(c=>equippedItems(s,c).length);
  const details='Consumes '+ids.length+' reserve '+(ids.length===1?'copy':'copies')+(trained?' (including '+trained+' upgraded)':'')+' for +'+(fateReview.to-f.lv)+' levels. Level-99, deployed and favorited copies are protected.'+(itemReturned?' Equipped items return to inventory.':'');
  fateDialog.innerHTML=title+'<section class="box merge-review" aria-labelledby="merge-review-title">'+
   '<h3 id="merge-review-title" tabindex="-1">Fuse '+f.name+'?</h3>'+
   championFusionStats(f,fateReview.to,fateReview.saleAfter)+'<p>'+details+'</p><div class="pair">'+button('Cancel','cancel-review',f.id)+button('Confirm fuse','merge',f.id,'primary')+'</div></section>'+status;
  return;
 }
 const readOnly=focusReturn?.hasAttribute?.('data-pull-preview')===true;
 const squareGear=!readOnly&&!isTherian(f)&&godRarityRank(f.r)>=godRarityRank(5);
 const className=fateDisplayClass(f);
 const signature=abilityDescription(f);
 const signatureMarkup=signature?'<p class="mythic-signature"><b class="fate-ability-name">'+escapeOnline(signature.title??signature.tier+' ability')+'</b> · '+
  signature.parts.map(p=>p.scales?'<strong class="fate-scaling-value">'+escapeOnline(p.text)+'</strong>':escapeOnline(p.text)).join('')+'</p>'+
  (signature.parts.some(p=>p.scales)?'<small>Highlighted values grow with level.</small>':''):'';
 const actions=basicActionCopy(className).map(([name,description])=>'<p><b class="fate-ability-name">'+escapeOnline(name)+'</b> · '+escapeOnline(description)+'</p>').join('');
 const abilities='<section class="fate-ability-pane" aria-label="Abilities"><small>'+className+' · Basic actions</small>'+actions+signatureMarkup+'</section>';
 fateDialog.innerHTML='<section class="compact-fate-overview">'+title+
  '<div class="compact-fate-card"><div class="compact-fate-portrait"><button type="button" class="god-card-expand" data-action="expand-god-card" data-val="'+f.id+'" aria-label="View '+escapeOnline(f.name)+' card full screen">'+cardFace(f,{variant:'detail'})+'</button>'+(squareGear?itemSection(f,{compact:true}):'')+'</div>'+
  '<div class="compact-fate-meta fate-detail-god">'+abilities+'<div class="compact-fate-balance">'+combatCompare(f,team(s),'Current team')+'</div></div></div>'+
  (readOnly?'':(squareGear?'':itemSection(f))+'<div class="fate-dialog-actions">'+upgradeControls(f)+'<div class="compact-fate-actions">'+
  button(already?'Remove from squad':'Deploy to squad','equip',f.id,'wide',!already&&s.team.length>=3)+
  button(favorite?'★ Favorited':'☆ Favorite','toggle-fate-favorite',f.id,'wide')+
  (tab==='fates'&&fateSaleValue(f)?button(copies.length>1?(bulkSellable?'Sell Unused ('+bulkSellable+')':'Protected'):favorite?'Protected':'Sell · '+money(fateSaleValue(f)),'review-collection-sale',f.id,'wide',fleetLocked()||(copies.length>1?!bulkSellable:favorite)):'')+
  '</div></div>'+((selectable||another||matching)?'<div class="fate-detail-controls">'+selectable+
  (another?button('Deploy Another Copy','deploy-another-copy',f.id,'wide'):'')+matching+'</div>':''))+status+'</section>';
}
function cancelCollectionSale(){
 fateSaleReview=null;redrawDialog();
 fateDialog.querySelector('[data-action="review-collection-sale"]')?.focus();
}
function cancelFateReview(){
 const previous=fateReview?.action;
 fateReview=null;redrawDialog();if(previous)fateDialog.querySelector('[data-action="'+previous+'"]')?.focus();
}
function closeSlot(){
 const previous=slotView?.slot;slotView=null;notice='';redrawDialog();
 fateDialog.querySelector('[data-action="open-gear-slot"][data-slot="'+previous+'"]')?.focus();
}
function backFromSlot(){
 if(!slotView?.review){
  if(slotView?.group){delete slotView.group;delete slotView.copyPage;redrawDialog();fateDialog.querySelector('h2')?.focus();return;}
  return closeSlot();
 }
 const copyId=slotView.review.id;delete slotView.review;notice='';redrawDialog();
 (fateDialog.querySelector('[data-copy="'+copyId+'"]')??fateDialog.querySelector('h2'))?.focus();
}
fateDialog.addEventListener('cancel',e=>{if(fateAscension){e.preventDefault();cancelFateAscension();}else if(fateSaleReview){e.preventDefault();cancelCollectionSale();}else if(fateUpgrade){e.preventDefault();cancelFateUpgrade();}else if(copyView){e.preventDefault();closeCopyPicker();}else if(slotView){e.preventDefault();backFromSlot();}else if(fateReview){e.preventDefault();cancelFateReview();}});
function showInspect(id,btn){
 if(!s.owned.some(f=>f.id===id))return;
 resetFateDetail();inspectId=id;focusReturn=btn;redrawDialog();
 if(!fateDialog.open){fateDialog.showModal();document.documentElement.classList.add('fate-modal-open');}
 void spinFateCard(fateDialog);
}
function resetFateDetail(){
 inspectId=null;itemInspectId=null;slotView=null;copyView=null;focusReturn=null;fateReview=null;fateUpgrade=null;fateAscension=null;fateSaleReview=null;notice='';
}
fateDialog.addEventListener('close',()=>{
 // Native close events are queued; an event from the previous inspection
 // must not clear the newly opened card and leave the modal blocking input.
 if(fateDialog.open)return;
 document.documentElement.classList.remove('fate-modal-open');
 if(inspectId===null&&itemInspectId===null)return;
 const item=itemInspectId!==null&&itemCopies(s).find(c=>c.id===itemInspectId);
 const fallback=item?app.querySelector('[data-action="inspect-item"][data-slug="'+item.slug+'"]'):app.querySelector('[data-action="inspect"][data-val="'+inspectId+'"]');
 const target=focusReturn?.isConnected?focusReturn:fallback??menu;
 resetFateDetail();
 target?.focus();
});
fateDialog.addEventListener('input',e=>{if(fateSaleReview?.item)updateEquipmentQuote(fateDialog,fateSaleReview,e.target,fleetLocked());});
fateDialog.addEventListener('click',e=>{
 if(e.target===fateDialog){fateDialog.close();return;}
 const control=e.target.closest('button[data-action]');if(!control||control.disabled)return;
 const action=control.dataset.action,id=+control.dataset.val;
 if(action==='close-inspect')return fateDialog.close();
 if(action==='expand-god-card'&&id===inspectId)return viewGodCard(s.owned.find(c=>c.id===id),control);
 if(focusReturn?.hasAttribute?.('data-pull-preview'))return;
 if(action==='view-fate-artwork')return viewFateArtwork(control);
 if(fateAscension){
  if(action==='cancel-fate-ascension')return cancelFateAscension();
  if(action==='confirm-fate-ascension'&&fateAscension.id===id){
   const q=fateAscension;fateAscension=null;
   if(!fleetLocked()&&applyFateAscension(s,q)){notice='Ascended to '+ascensionTier(q.to)+'.'+(q.unequips?' Item returned to inventory.':'');save();sound.cue('upgrade');render();}
   else notice='Ascension is no longer available. Check your Units and try again.';
   redrawDialog();(fateDialog.querySelector('.dialog-note')??fateDialog.querySelector('h2'))?.focus();return;
  }
  return;
 }
 if(action==='ascend-god'||action==='ascend-item'){
  if(fleetLocked()||fateSaleReview||fateReview||fateUpgrade||copyView)return;
  const item=action==='ascend-item',currentItem=slotView&&inspectId?itemSlots(s,inspectId)[slotView.slot]?.id:null;
  if(item?(itemInspectId!==id&&currentItem!==id):inspectId!==id||slotView)return;
  const q=fateAscensionQuote(s,id,{item});if(!q)return;
  fateAscension=q;notice='';redrawDialog();fateDialog.querySelector('h2')?.focus({preventScroll:true});return;
 }
 if(fateSaleReview?.item){
  if(id!==itemInspectId||id!==fateSaleReview.id)return;
  if(action==='cancel-item-sale'){
   fateSaleReview=null;redrawDialog();fateDialog.querySelector('[data-action="review-item-sale"]')?.focus();return;
  }
  if(tab!=='items'||fleetLocked())return;
  if(action==='select-all-item-sale'&&fateSaleReview.stack.length>1){
   selectAllEquipment(fateDialog,fateSaleReview);
   fateDialog.querySelector('[data-action="confirm-item-sale"]')?.focus();return;
  }
  if(action!=='confirm-item-sale')return;
  const copy=itemCopies(s).find(c=>c.id===id),name=itemById.get(copy?.slug)?.name,
   quote=equipmentSaleQuote(fateSaleReview.stack,fateSaleReview.count);
  fateSaleReview=null;
  if(!name||!sellItemBatch(s,id,quote)){
   notice='Availability or price changed. Review the sale again.';redrawDialog();return;
  }
  fateCollectionSale='Sold '+(quote.rows.length>1?quote.rows.length+' copies of ':'')+name+' for '+money(quote.value)+'.';
  fateDialog.close();resetFateDetail();document.documentElement.classList.remove('fate-modal-open');
  save();sound.cue('claim');render();app.querySelector('.collection-sale-message')?.focus({preventScroll:true});return;
 }
 if(fateSaleReview){
  if(id!==fateSaleReview.id)return;
  if(action==='cancel-collection-sale')return cancelCollectionSale();
  if(tab!=='fates'||fleetLocked())return;
  const q=fateSaleReview;
  if(q.stack&&Object.hasOwn(fateSaleSteps,action))return stepFateSale(q,action,drawCollectionSale,fateDialog,'confirm-collection-sale');
  if(action!=='confirm-collection-sale')return;
  const f=s.owned.find(c=>c.id===id);
  if(q.stack){
   const quote=equipmentSaleQuote(q.stack,q.count);fateSaleReview=null;
   const paid=f&&sellFateBatch(s,id,quote);
   if(paid)return showFateSaleReceipt(f.name,paid,quote.rows.length);
   notice='Availability or price changed. Review the sale again.';redrawDialog();return;
  }
  const skip=fateDialog.querySelector('[data-skip-sale-confirmation]')?.checked===true;
  fateSaleReview=null;
  return finishCollectionSale(f,q.value,skip);
 }
 if(action==='review-collection-sale'&&tab==='fates'&&inspectId===id&&!slotView&&!copyView&&!fateUpgrade&&!fateReview){
  const f=s.owned.find(c=>c.id===id),value=fateSaleValue(f);
  if(!value||fleetLocked())return;
  if(copiesOf(s,f).length>1){
   fateSaleReview=equipmentSaleDraft(id,fateSaleStack(s,id));
   if(fateSaleReview){redrawDialog();fateDialog.querySelector('h2')?.focus();}
   return;
  }
  if(isFavoriteFate(s,id))return;
  if(!confirmsFateSale(s,f.r))return finishCollectionSale(f,value);
  fateSaleReview={id,value};redrawDialog();fateDialog.querySelector('h2')?.focus();return;
 }
 if(fateUpgrade){
  if(action==='cancel-fate-upgrade')return cancelFateUpgrade();
  if(action==='confirm-fate-upgrade')return confirmFateUpgrade(id);
  return;
 }
 if(action==='open-copy-picker'&&!fateReview&&!slotView){
  const choices=copyChoices(),current=itemInspectId??inspectId;
  copyView={page:Math.max(0,Math.floor(choices.findIndex(c=>c.id===current)/CHOICE_PAGE_SIZE))};
  redrawDialog();fateDialog.querySelector('h2')?.focus();return;
 }
 if(copyView){
  if(action==='close-copy-picker')return closeCopyPicker();
  if(action==='copy-page'&&[-1,1].includes(id)){copyView.page+=id;redrawDialog();fateDialog.querySelector('h2')?.focus();return;}
  if(action==='choose-copy'&&copyChoices().some(c=>c.id===id)){
   if(itemInspectId!==null)itemInspectId=id;else inspectId=id;
   notice='';closeCopyPicker();
  }
  return;
 }
 if(itemInspectId!==null){
  if(id!==itemInspectId)return;
  if(action==='toggle-god-item-favorite'&&!fateReview&&!fateSaleReview){
   const on=toggleGodItemFavorite(s,id);if(on===null)return;
   notice=on?'Favorited. This copy can’t be sold or fused away.':'Favorite removed.';
   save();render();redrawDialog();fateDialog.querySelector('[data-action="toggle-god-item-favorite"]')?.focus({preventScroll:true});return;
  }
  if(action==='review-item-sale'){
   if(tab!=='items'||fleetLocked()||fateReview)return;
   const sale=equipmentSaleDraft(id,itemSaleStack(s,id));if(!sale)return;
   fateSaleReview={...sale,item:true};redrawDialog();fateDialog.querySelector('h2')?.focus({preventScroll:true});return;
  }
  if(action==='cancel-review')return cancelFateReview();
  if(action==='fuse-item-one'||action==='fuse-item-all'){
   if(fateReview)return;
   const limit=action==='fuse-item-one'?1:Infinity,plan=itemFusePlan(s,id,limit);
   if(!plan.spares.length)return;
   fateReview={item:true,action,limit,from:plan.copy.lv,to:plan.next,saleAfter:plan.saleAfter,ids:plan.spares.map(c=>c.id),trained:plan.spares.filter(c=>c.lv>1).length};
   notice='';sound.cue('tick');redrawDialog();fateDialog.querySelector('h2')?.focus();return;
  }
  if(action==='upgrade-item'||action==='max-upgrade-item'||action==='ten-upgrade-item'){
   return beginFateUpgrade(id,true,action);
  }else if(action==='confirm-item-fuse'){
   if(!fateReview?.item)return;
   const {ids,limit,from,to,saleAfter}=fateReview,plan=itemFusePlan(s,id,limit);fateReview=null;
   const unchanged=plan.copy?.lv===from&&plan.next===to&&plan.saleAfter===saleAfter&&plan.spares.length===ids.length&&plan.spares.every((c,i)=>c.id===ids[i]);
   const used=unchanged&&fuseItem(s,id,limit);
   notice=used?'Fused '+used+(used===1?' copy':' copies')+' · Level '+to+'.':'The available copies changed. Please review and try again.';
  }else return;
  save();sound.cue('upgrade');render();redrawDialog();fateDialog.querySelector('.dialog-note')?.focus();return;
 }
 if(id!==inspectId)return;
 const fate=s.owned.find(c=>c.id===id);
 if(action==='toggle-fate-favorite'&&fate&&!slotView&&!fateReview){
  const favorite=toggleFavoriteFate(s,id);if(favorite===null)return;
  notice=favorite?'Favorited. This copy can’t be sold or fused away.':'Favorite removed.';
  save();render();redrawDialog();fateDialog.querySelector('[data-action="toggle-fate-favorite"]')?.focus();return;
 }
 if(action==='deploy-another-copy'&&fate&&!slotView&&!fateReview&&s.team.includes(id)&&s.team.length<3){
  const other=copiesOf(s,fate).find(c=>!s.team.includes(c.id));
  if(!other||!toggleSquadFate(s,other.id))return;
  inspectId=other.id;notice='Another copy of '+fate.name+' is deployed.';save();render();redrawDialog();fateDialog.querySelector('.dialog-note')?.focus();return;
 }
 if(action==='open-gear-slot'){
  const slot=Number(control.dataset.slot);
  if(!fate||!Number.isInteger(slot)||slot<0||slot>=itemSlotCount(fate)||fateReview)return;
  slotView={slot,page:0};notice='';redrawDialog();fateDialog.querySelector('h2')?.focus();return;
 }
 if(slotView){
  if(action==='gear-back')return backFromSlot();
  if(action==='gear-prev'||action==='gear-next'){
   slotView[slotView.group?'copyPage':'page']+=action==='gear-prev'?-1:1;
   redrawDialog();(fateDialog.querySelector('[data-action="'+action+'"]:not(:disabled)')??fateDialog.querySelector('.equipment-pick'))?.focus();return;
  }
  const slot=slotView.slot;
  if(action==='gear-show-copies'){
   const copyId=Number(control.dataset.copy),choice=pickerChoices(fate,slot).find(c=>c.id===copyId);
   if(!choice)return;
   slotView.group=choice.slug;slotView.copyPage=0;redrawDialog();fateDialog.querySelector('h2')?.focus();return;
  }
  if(action==='pick-gear'){
   const copyId=Number(control.dataset.copy),holder=control.dataset.from?Number(control.dataset.from):null,
   fromSlot=holder===null?null:Number(control.dataset.fromSlot);
   if(itemSlots(s,id)[slot]||!pickerChoices(fate,slot).some(copy=>copy.id===copyId))return;
   slotView.review={id:copyId,holder,fromSlot};notice='';redrawDialog();fateDialog.querySelector('h2')?.focus();return;
  }
  if(action==='upgrade-gear-review'||action==='max-upgrade-gear-review'||action==='ten-upgrade-gear-review')return beginFateUpgrade(slotView.review?.id,true,action);
  if(action==='upgrade-gear-equipped'||action==='max-upgrade-gear-equipped'||action==='ten-upgrade-gear-equipped')return beginFateUpgrade(itemSlots(s,id)[slot]?.id,true,action);
  if(action==='confirm-gear'){
   const review=slotView.review;
   if(!review||itemSlots(s,id)[slot]||!equipItemCopy(s,id,slot,review.id,review.holder,review.fromSlot)){
    notice='Equipment changed. Please go back and choose the item again.';redrawDialog();return;
   }
  }else if(action==='clear-gear-slot'){
   const copy=itemSlots(s,id)[slot];if(!copy||!unequipItemCopy(s,id,slot,copy.id))return;
  }else return;
  save();sound.cue('tick');render();return closeSlot();
 }
 if(action==='review-fuse-one'||action==='review-fuse-all'){
  if(fateReview)return;
  const limit=action==='review-fuse-one'?1:Infinity,p=mergePlan(s,id,limit);if(!p.copies.length)return;
  fateReview={action,from:p.f.lv,to:p.next,saleAfter:p.saleAfter,limit,ids:p.copies.map(c=>c.id),trained:p.copies.filter(c=>c.lv>1).length};
  sound.cue('tick');notice='';redrawDialog();fateDialog.querySelector('#merge-review-title')?.focus();return;
 }
 if(action==='cancel-review'){cancelFateReview();return;}
 if(action==='merge'){
  if(!fateReview)return;
  const {ids,limit,from,to,saleAfter}=fateReview,p=mergePlan(s,id,limit);
  const n=p.f?.lv===from&&p.next===to&&p.saleAfter===saleAfter&&mergeDuplicates(s,id,ids,limit);fateReview=null;
  if(n)sound.cue('merge');
  notice=n?'Fused '+n+' '+(n===1?'copy':'copies')+' · +'+(to-from)+' '+(to-from===1?'level.':'levels.'):'The available copies changed. Please review and try again.';
 }else if(action==='upgrade'||action==='max-upgrade'||action==='ten-upgrade'){
  return beginFateUpgrade(id,false,action);
 }else if(action==='equip'){
  if(!toggleEquip(id))return;fateReview=null;notice=s.team.includes(id)?'Added to squad.':'Removed from squad.';
 }else return;
 save();render();redrawDialog();(fateDialog.querySelector('.dialog-note')??fateDialog.querySelector('[data-action="'+action+'"]:not(:disabled)'))?.focus();
});
function toggleEquip(id){
 const removing=s.team.includes(id);
 if(!toggleSquadFate(s,id))return false;
 sound.cue(removing?'remove':'deploy');return true;
}
function reward(f){return 'First clear · '+money(f.reward)+' · '+f.xp+' XP';}
function boosterArt(tier){
 return tier===1
  ?{front:'charter-booster-ash-front.png',rear:'charter-booster-ash-back.png'}
  :{front:'standard-booster.png',rear:'booster-back.webp'};
}
function packFoil(tier=0){
 const charter=tier===1;
 const {front,rear}=boosterArt(tier);
 const face='<img src="./assets/packs/'+front+'" width="336" height="550" alt="" draggable="false"><div class="foil-gloss" aria-hidden="true"></div>';
 return '<div class="pack-foil textured-booster'+(charter?' charter-booster':'')+'" aria-hidden="true"><div class="foil-back"'+(charter?' style="--charter-back:url(./assets/packs/'+rear+')"':'')+'></div><div class="foil-render foil-body">'+face+'</div><div class="foil-render foil-top">'+face+'</div><div class="foil-lining"></div><div class="foil-slash"></div></div>';
}
function rotatingBooster(tier){
 const {front,rear}=boosterArt(tier);
 const face=(name,file,gloss=false)=>'<div class="booster-face booster-'+name+'" style="--booster-art:url(./assets/packs/'+file+')">'+
  ['top-seal','top-taper','body','bottom-taper','bottom-seal'].map(section=>'<div class="booster-surface booster-panel-'+section+'">'+
   (gloss&&section==='body'?'<div class="foil-gloss"></div>':'')+'</div>').join('')+'</div>';
 return '<div class="booster-hover" aria-hidden="true"><div class="booster-object">'+face('front',front,tier===0)+face('rear',rear)+
  ['left','right','top','bottom'].map(edge=>'<div class="booster-surface booster-edge-'+edge+'"></div>').join('')+'</div></div>';
}
function revealParticles(n){
 return Array.from({length:n},(_,i)=>'<i style="--angle:'+i*137.508+'deg;--size:'+(2+(i%4)*.65)+'px;--distance:'+(18+(i*19)%56)+'px;--trail:'+(i%7)*13+'ms"></i>').join('');
}
const rarityColor=card=>RARITY_BORDER[choiceRarity(card)]??RARITY_BORDER[0];
const rarityStyle=card=>' style="--fate-rarity-color:'+rarityColor(card)+'"';
const bareCharterArt=f=>f.colonyArt?'<img class="charter-reveal-art charter-portrait" src="./assets/colony/'+f.colonyArt+'" width="320" height="320" alt="" draggable="false">':f.bandit?'<span class="charter-bandit-art" aria-hidden="true" style="--enemy-atlas:url(./assets/charter-enemies/'+f.atlas+'.webp);--enemy-tile-x:'+50*(f.tile%3)+'%;--enemy-tile-y:'+50*Math.floor(f.tile/3)+'%"></span>':f.art?'<img class="charter-reveal-art charter-portrait" src="./assets/charter-fates/'+f.art+'" width="320" height="480" alt="" draggable="false">':f.kind==='ship'?'<img class="charter-reveal-art" src="./assets/carrier/'+f.key+'.svg" width="240" height="144" alt="" draggable="false">':
 '<span class="charter-reveal-glyph" aria-hidden="true">'+f.icon+'</span>';
const charterFrameOptions=card=>({art:bareCharterArt(card),color:rarityColor(card),favorite:card.kind==='consumable'?isFavoriteConsumable(s.fleet,card.key):isFavoriteItem(s.fleet,card.id)});
function charterFateFace(f){return charterFrameFront(f,{...charterFrameOptions(f),lazy:true});}
function charterDescription(f,purpose=''){
 const p=f.perks;
 if(f.lv>1){
  if(p?.medkitIntervalMs)return 'Every '+wholeStat(p.medkitIntervalMs/1000)+' seconds in battle, restores '+p.medkitWearerPercent+'% of the wearer’s max HP and '+p.medkitAllyPercent+'% of each other ally’s max HP.';
  if(p?.shieldMs)return 'Once per battle, a protective field blocks damage for '+wholeStat(p.shieldMs/1000)+' seconds.';
  if(p?.journalChance)return 'After a victory, the next two expeditions have a '+wholeStat(p.journalChance)+'% higher chance to find a side objective.';
  if(p?.teamHealth)return 'Allies start with '+wholeStat(p.teamHealth)+'% bonus health. The wearer starts with '+wholeStat(p.wearerHealth)+'%.';
  if(f.stats&&['part','structure'].includes(f.kind))return purpose;
 }
 return f.description??purpose;
}
function charterFateSummary(card,{description=null,purpose=''}={}){
 const blurb=description??charterDescription(card,purpose);
 const stats=charterCardStats(card);
 let note=description??(card.releaseGear||card.kind==='gear'&&card.lv>1&&blurb?blurb:stats.note);
 if(card.kind==='ship'){
  const partSlots=1+shipExtraSlots(card);
  note=[note,(ROLES.length+shipExtraSlots(card))+' crew slots · '+partSlots+' ship part '+(partSlots===1?'slot':'slots')+'.'].filter(Boolean).join(' ');
 }
 return '<div class="dialog-fate charter-fate-summary charter-framed-summary">'+charterFrameViewer(card,charterFrameOptions(card),{...stats,note})+
  ((purpose||card.citadel||card.packBoost||description)?'<div class="charter-frame-context fate-detail-charter">'+
    (purpose?'<small>'+escapeOnline(purpose)+'</small>':'')+
    (description?'<small>'+escapeOnline(description)+'</small>':'')+
    (card.citadel?'<small>Citadel trained · +10% permanent stats</small>':'')+
    (card.packBoost?'<small>Boosted Charter pull · +10% permanent stats</small>':'')+'</div>':'')+'</div>';
}
function showCharterCardDetails(f,opener,{assignedCrew=false,notice=''}={}){
 const purpose={
  ship:'Commission at the Carrier with a Pilot.',
  crew:'Assign to a starship in Fleet.',
  structure:'Install on an empty Carrier plot.',
  planetary:'Install on a colony plot.',
  part:'Fit in the Ship Part slot in Fleet.',
  gear:'Equip on a crew member in Fleet.',
  consumable:'Use on a docked starship.'
 }[f.kind];
 charterCardFocus=opener;
 charterCardDialog.innerHTML='<div class="dialog-top"><h2 id="charter-card-title" class="fate-title fate-title-charter">'+f.name+'</h2>'+button('Close','close-charter-details')+'</div>'+
  charterFateSummary(f,{purpose})+charterItemFavorite(f)+(notice?'<p role="status">'+escapeOnline(notice)+'</p>':'')+(assignedCrew?button('Confirm','close-charter-details','','primary wide'):'');
 charterCardDialog.showModal();document.documentElement.classList.add('fate-modal-open');
}
function consumableUseCount(selection,max){
 return selection==='max'?max:Math.min(max,selection??1);
}
function drawMaracaDialog(){
 if(!maracaDialog)return;
 const key=maracaDialog.key,picker=charterConsumablePicker(s.fleet,key,{includeTargets:Boolean(maracaDialog.pick||maracaDialog.use)}),card=picker.card;if(!card)return false;
 const favorite=isFavoriteConsumable(s.fleet,key),sale=favorite?0:charterConsumableResaleValue(s,key,card.finderLevel);

 const ships=key==='decommissioned-starship-parts'||key==='maraca'||key==='supernova-six-pack',purpose=ships?'a starship':key==='stardust'?'a crew Fate':key==='treasure'?'a crew item':'a Warfighter';
 const header='<div class="dialog-top"><h2 id="charter-card-title" tabindex="-1">'+(maracaDialog.use?'Review '+escapeOnline(card.name):maracaDialog.pick?'Choose '+purpose:escapeOnline(card.name))+'</h2>'+button('Close','close-charter-details')+'</div>';
 const timed=key==='bounty-poster'||TIMED_CHARTER_BOOSTS.includes(key);
 const available=picker.targets;
 if(maracaDialog.confirmSale){
  charterCardDialog.innerHTML=header+charterFateSummary(card,{showStats:false})+
   equipmentSaleControls(maracaDialog.confirmSale,'confirm-consumable-sale','select-all-consumable-sale',fleetLocked())+
   button('Back','cancel-consumable-sale','','wide');
  return;
 }
 const use=maracaDialog.use;
 if(use){
  const target=use.target==null?null:available.find(row=>row.id===use.target)??fleetCard(s.fleet,use.target);
  charterCardDialog.innerHTML=header+charterFateSummary(card,{showStats:false})+
   '<p>Use '+number(use.count)+' × '+escapeOnline(card.name)+(target?' on '+escapeOnline(target.name):'')+'?</p>'+
   button('Confirm Use '+number(use.count),'confirm-consumable-use',use.count,'primary wide',fleetLocked())+
   button('Back','back-consumable-use','','wide');
  return;
 }
 if(!maracaDialog.pick){
  const max=picker.max,qty=consumableUseCount(maracaDialog.amount,max);
  const ready=!fleetLocked()&&qty>0;
  charterCardDialog.innerHTML=header+charterFateSummary(card,{showStats:false})+
   (max>1?'<p role="status">Selected: '+number(qty)+' / '+number(max)+'</p><div class="consumable-count-buttons" role="group" aria-label="Consumable quantity">'+
    button('Reset to 1','consumable-use-one','','',fleetLocked()||qty===1)+
    button('+10','consumable-use-more','','',fleetLocked()||qty>=max)+
    button('Max','consumable-use-max','','',fleetLocked()||maracaDialog.amount==='max')+'</div>':'')+
   button('Use '+(maracaDialog.amount==='max'&&max>0?'Max':number(qty||1)),timed?'use-charter-consumable':'choose-maraca-ship','','primary wide',!ready)+encounterItemAction(key)+
   (card.finderLevel?'<small>Next copy · Found at crew level '+card.finderLevel+'</small>':'')+
   itemFavoriteButton(favorite,'toggle-consumable-favorite',card.id,fleetLocked())+
   (sale?button('Sell · '+money(sale),'review-consumable-sale',card.id,'wide',fleetLocked()):favorite?'<small>This stack is protected from sale. You can still use it.</small>':'')+
   (!ready?'<small>'+(key==='maraca'?'Return a crewed starship to the Carrier first.':'No eligible target right now.')+'</small>':'');
  return;
 }
 const page=choicePage(available,maracaDialog.page);maracaDialog.page=page.page;
 charterCardDialog.innerHTML=header+'<div class="maraca-picker-source"><span class="maraca-picker-art">'+charterFateFace(card)+'</span><span>Use '+escapeOnline(card.name)+'</span></div>'+
  (page.cards.length?'<div class="maraca-ship-options" aria-label="Eligible targets">'+page.cards.map(target=>{
   const qty=consumableUseCount(maracaDialog.amount,target.limit),visual={...fleetCard(s.fleet,target.id),name:target.name};
   return button('<span class="maraca-picker-art">'+charterFateFace(visual)+'</span><span>'+'<span class="fate-title fate-title-charter">'+escapeOnline(target.name)+'</span> · Lv '+target.lv+'</span>'+(qty>1?'<small>Use '+number(qty)+'</small>':''),'use-charter-consumable',target.id,'',!qty||fleetLocked());
  }).join('')+'</div>'+
  (page.pages>1?'<div class="pair">'+button('Previous','maraca-page',-1,'',page.page===0)+button('Next','maraca-page',1,'',page.page>=page.pages-1)+'</div>':''):'<small>No eligible targets right now.</small>')+
  button('Back','maraca-back','','wide');
}
charterCardDialog.addEventListener('input',e=>{
 if(maracaDialog?.confirmSale)updateEquipmentQuote(charterCardDialog,maracaDialog.confirmSale,e.target,fleetLocked());
});
charterCardDialog.addEventListener('click',e=>{
 if(e.target===charterCardDialog||e.target.closest('[data-action="close-charter-details"]')){charterCardDialog.close();return;}
 const btn=e.target.closest('button[data-action]');if(!btn||btn.disabled)return;
 if(btn.dataset.action==='toggle-charter-item-favorite'&&!maracaDialog&&!fleetLocked()){
  const card=fleetCard(s.fleet,Number(btn.dataset.val)),on=toggleCharterItemFavorite(s.fleet,card);
  if(on===null)return;
  save();showCharterCardDetails(card,charterCardFocus);
  charterCardDialog.querySelector('[data-action="toggle-charter-item-favorite"]')?.focus({preventScroll:true});return;
 }
 if(!maracaDialog||tab!=='consumables')return;
 const {action,val}=btn.dataset,id=Number(val),key=maracaDialog.key;
 if(action==='open-item-encounter'){
  if(maracaDialog.pick||maracaDialog.use||maracaDialog.confirmSale||fleetLocked()||commerceBusy||vowrailDialog.open||blueDialog.open)return;
  const start=key==='bounty-poster'?startVowrailBountyFromPoster:key==='nightclub-stamp'?startBlueTwentyOneFromStamp:null;
  if(!start||!start(s))return;
  maracaNote='Used 1 '+(key==='bounty-poster'?'Bounty Poster.':'Nightclub Stamp.');
  charterCardDialog.close();save();
  return key==='bounty-poster'?openVowrailBounty():openBlueTwentyOne();
 }
 if(action==='toggle-consumable-favorite'){
  if(maracaDialog.pick||maracaDialog.use||maracaDialog.confirmSale||fleetLocked())return;
  if(toggleConsumableFavorite(s.fleet,key)===null)return;
  save();render();drawMaracaDialog();
  charterCardFocus=app.querySelector('[data-action="inspect-maraca"][data-val="'+key+'"]');
  charterCardDialog.querySelector('[data-action="toggle-consumable-favorite"]')?.focus({preventScroll:true});return;
 }
 if(action==='choose-maraca-ship'){maracaDialog.pick=true;maracaDialog.page=0;}
 else if(action==='consumable-use-more'||action==='consumable-use-max'||action==='consumable-use-one'){
  if(maracaDialog.pick||maracaDialog.use||maracaDialog.confirmSale||fleetLocked())return;
  const max=charterConsumablePicker(s.fleet,key,{includeTargets:false}).max;
  if(max<=1)return;
  maracaDialog.amount=action==='consumable-use-max'?'max':action==='consumable-use-one'?1:Math.min(max,consumableUseCount(maracaDialog.amount,max)+10);
  drawMaracaDialog();
  const control=charterCardDialog.querySelector('[data-action="'+action+'"]:not(:disabled)')??
   charterCardDialog.querySelector('[data-action="choose-maraca-ship"],[data-action="use-charter-consumable"]');
  control?.focus({preventScroll:true});return;
 }
 else if(action==='maraca-back'){maracaDialog.pick=false;}
 else if(action==='maraca-page'&&[-1,1].includes(id)){maracaDialog.page+=id;}
 else if(action==='review-consumable-sale'){
  const stack=charterConsumableSaleStack(s,key);
  if(stack[0]?.id===id&&!fleetLocked())maracaDialog.confirmSale=equipmentSaleDraft(id,stack);
 }
 else if(action==='cancel-consumable-sale'){maracaDialog.confirmSale=null;}
 else if(action==='select-all-consumable-sale'&&maracaDialog.confirmSale?.stack.length>1&&!fleetLocked()){
  selectAllEquipment(charterCardDialog,maracaDialog.confirmSale);
  charterCardDialog.querySelector('[data-action="confirm-consumable-sale"]')?.focus();return;
 }
 else if(action==='confirm-consumable-sale'){
  const review=maracaDialog.confirmSale;
  if(!review||review.id!==id||fleetLocked())return;
  const quote=equipmentSaleQuote(review.stack,review.count);
  if(!sellCharterConsumableBatch(s,key,quote)){
   maracaDialog.confirmSale=null;maracaNote='Availability or price changed. Review the sale again.';drawMaracaDialog();return;
  }
  maracaNote='Sold '+quote.rows.length+' for '+money(quote.value)+'.';
  charterCardDialog.close();sound.cue('claim');save();render();return;
 }
 else if(action==='use-charter-consumable'||action==='confirm-consumable-use'||action==='back-consumable-use'){
  const item=charterConsumableFirst(s.fleet,key);
  if(fleetLocked()||!item)return;
  if(action==='back-consumable-use'){maracaDialog.use=null;drawMaracaDialog();charterCardDialog.querySelector('h2')?.focus();return;}
  const timed=key==='bounty-poster'||TIMED_CHARTER_BOOSTS.includes(key);
  const targetId=timed?null:id;
  let review=maracaDialog.use;
  if(action==='use-charter-consumable'){
   const qty=consumableUseCount(maracaDialog.amount,charterConsumableUseLimit(s.fleet,key,targetId));
   review=quoteCharterConsumableUse(s.fleet,key,targetId,qty);if(!review){drawMaracaDialog();return;}
   if(qty>1){
    maracaDialog.use=review;drawMaracaDialog();
    charterCardDialog.querySelector('h2')?.focus({preventScroll:true});return;
   }
  }else if(review?.count!==id)return;
  const applied=applyCharterConsumableUse(s.fleet,review);
  if(!applied){
   maracaDialog.use=null;maracaNote='Eligible copies changed. Review the quantity again.';drawMaracaDialog();return;
  }
  s.fleet=applied;
  const appliedId=review.target;
  const target=fleetCard(s.fleet,appliedId);
  maracaNote=key==='maraca'?(editorShip(appliedId)?.callSign??'Starship')+' morale: '+shipLogistics(s.fleet,appliedId).morale+'. Crew discounts applied; party underway.':
   (key==='bounty-poster'||TIMED_CHARTER_BOOSTS.includes(key))?item.name+' active for 10 minutes.':
   key==='supernova-six-pack'?(editorShip(appliedId)?.callSign??'Starship')+' morale: '+shipLogistics(s.fleet,appliedId).morale+'. Crew upgrade discount applied.':
   (key==='gun-parts'||key==='treasure')?target.name+' is now level '+target.lv+'.':target.name+(key==='stardust'?' has a lower upgrade cost.':' has a lower upgrade cost until its next ascension.');
  if(review.count>1)maracaNote='Used '+number(review.count)+' × '+item.name+'. '+maracaNote;
  charterCardDialog.close();sound.cue('claim');save();render();
  (app.querySelector('[data-action="inspect-maraca"][data-val="'+key+'"]')??app.querySelector('.consumables-screen .fates-page-nav [aria-pressed=true]'))?.focus({preventScroll:true});
  return;
 }else return;
 drawMaracaDialog();charterCardDialog.querySelector('h2')?.focus({preventScroll:true});
});
charterCardDialog.addEventListener('close',()=>{
 if(!charterPickerDialog.open)document.documentElement.classList.remove('fate-modal-open');
 if(charterCardFocus?.isConnected)charterCardFocus.focus({preventScroll:true});
 charterCardFocus=null;maracaDialog=null;
});
function pullSlot(f,animated=false){
 if(f.kind)return '<button type="button" class="charter-card charter-pull-front" aria-label="Inspect '+escapeOnline(f.name)+', '+escapeOnline(f.role)+'" data-action="inspect-charter-pull" data-val="'+f.id+'">'+charterFateFace(f)+'</button>';
 const tier=R[f.r],m=milestoneById.get(f.id),copy=milestoneCopy(m,tier[0]);
 const short=m?.record?'Record':m?.scarce?(m.count===1?'1st':'2nd'):m?.newFate?'New Fate':m?.newGrade?'New grade':'';
 return '<div class="pull-hit'+(animated?' animated':'')+' tier-'+f.r+(m?.effect?' pull-'+m.effect:'')+'" style="--c:'+tier[2]+'">'+
  (m?.effect?'<div class="milestone-glyphs" aria-hidden="true"><span></span><span></span>'+revealParticles(m.record?24:m.scarce?15:9)+'</div>':'')+
  card(f,'pull')+(short?'<span class="pull-ribbon" aria-label="'+copy.label+'">'+short+'</span>':'')+'</div>';
}
function celebrationScene(f,m){
 if(!m?.effect)return '';
 const tier=R[f.r];
 return '<div class="celebration-scene scene-'+m.effect+'" aria-hidden="true" style="--event-color:'+tier[2]+'"><span class="scene-haze"></span><span class="scene-orbit"></span><span class="scene-orbit echo"></span><span class="scene-spokes"></span><div class="scene-particles">'+revealParticles(m.record?24:m.scarce?12:5)+'</div></div>';
}
function milestoneMessage(f,m){
 const tier=R[f.r],copy=milestoneCopy(m,tier[0]);
 if(!copy)return '<span>'+tier[0]+' · <span class="fate-title">'+f.name+'</span></span>';
 return '<span class="milestone-kicker">'+copy.label+'</span><strong class="fate-title">'+f.name+'</strong>'+
  '<small class="fate-meta">'+tier[0]+(copy.detail?' · '+copy.detail:'')+'</small>';
}
const godCardBack='<img class="card-back-texture" src="./assets/fate-card-back.webp" width="640" height="960" alt="" draggable="false">';
const GOD_PULL_GLINT='./assets/god-reveal-glint.png';
const THERIAN_SCRATCH='./assets/pull-fx/therian-claw-scratch.png';
const isTherianPull=f=>Boolean(f&&!f.kind&&isTherian(f));
function showTherianScratch(front,quietMotion=false){
 if(!front)return;
 front.querySelector('.therian-scratch-mask')?.remove();
 const mask=document.createElement('span'),scratch=document.createElement('img');
 mask.className='therian-scratch-mask';
 mask.setAttribute('aria-hidden','true');
 scratch.className='therian-pull-scratch';
 scratch.src=THERIAN_SCRATCH;scratch.alt='';scratch.draggable=false;
 const clear=()=>mask.remove();
 scratch.addEventListener('animationend',clear,{once:true});
 setTimeout(clear,900);
 mask.append(scratch);front.append(mask);
 if(quietMotion)sound.cue('therian-roar');else sound.play('therian-roar');
}
const godPullCinematic=f=>f&&!f.kind?revealCinematic(R[f.r]?.[0]):null;
const godPullVfxPath=asset=>'./assets/pull-fx/'+asset+'.webp';
let pullDecodedArt=[];
function warmPackReveal(batch){
 const urls=new Set();
 for(const f of batch){
  if(f.kind){
   if(f.colonyArt)urls.add('./assets/colony/'+f.colonyArt);
   else if(f.art)urls.add('./assets/charter-fates/'+f.art);
   urls.add(CHARTER_FRAME_FRONT);urls.add(CHARTER_FRAME_BACK);continue;
  }
  if(isTherianPull(f))urls.add(THERIAN_SCRATCH);
  const portrait=byFateName.get(f.name);
  if(portrait)urls.add('./assets/'+fatePortraitPath(portrait.slug));
  const fx=godPullCinematic(f);
  if(fx)for(const asset of fx.assets)urls.add(godPullVfxPath(asset));
  else urls.add(GOD_PULL_GLINT);
 }
 if(batch.some(f=>!f.kind))for(const src of ['./assets/fate-card-back.webp','./assets/fate-card-frame.webp'])urls.add(src);
 pullDecodedArt=[...urls].map(src=>{
  const img=new Image();img.fetchPriority='high';img.src=src;
  void img.decode?.().catch(()=>{});
  return img;
 });
}
const charterCardBack='<img class="card-back-texture" src="'+CHARTER_FRAME_BACK+'" width="768" height="1152" alt="" draggable="false">';
function flightSlot(f,i,done){
 return '<div class="pull-slot" data-pull-slot="'+i+'"><div class="flight-card'+(done?' dealt turned settled':'')+'">'+
  '<div class="flight-turn'+(f.kind?'':' god-flight-turn')+'"><div class="flight-back" aria-hidden="true">'+(f.kind?charterCardBack:godCardBack)+'</div>'+
  '<div class="flight-front"'+(!done?' inert':'')+'>'+(done?pullSlot(f):'')+'</div></div>'+
  (!done&&!f.kind?'<button class="flight-card-tap" data-action="turn-pack-card" data-val="'+i+'" aria-label="Flip card '+(i+1)+'" hidden></button>':'')+'</div></div>';
}
function turnPackCard(card,f,{manual=false}={}){
 if(!card||!f||card.classList.contains('turned'))return false;
 const front=card.querySelector('.flight-front'),tap=card.querySelector('.flight-card-tap');
 const wasFocused=manual&&tap===document.activeElement;
 front.innerHTML=pullSlot(f);
 card.classList.add('turned');
 if(!f.kind&&!godPullCinematic(f)){
  const fx=document.createElement('img');fx.className='god-pull-flare';
  fx.setAttribute('aria-hidden','true');fx.alt='';fx.src=GOD_PULL_GLINT;
  fx.addEventListener('animationend',()=>fx.remove(),{once:true});card.append(fx);
 }
 if(tap)tap.hidden=true;
 if(manual){
  front.removeAttribute('inert');
  if(wasFocused)front.querySelector('button')?.focus({preventScroll:true});
 }
 return true;
}
function singlePullSale(f){
 if(!f||f.kind)return '';
 const owned=s.owned.find(c=>c.id===f.id),worth=fateSaleValue(owned);
 if(!worth)return '';
 return '<div class="pull-sell-controls"'+(!openingComplete?' hidden':'')+'><span class="pull-sale-value" aria-label="Sale value '+worth.toLocaleString('en-US')+' Units">'+money(worth)+'</span>'+
  button(isFavoriteFate(s,f.id)?'Protected':'Sell','sell-pull',f.id,'sell-pull-button',isFavoriteFate(s,f.id))+'</div>';
}
function pullSaleReview(){
 if(!sellReview)return '';
 const {id,worth,removeFromTeam,charter}=sellReview;
 const card=charter?pulls.find(c=>c.kind&&c.id===id):s.owned.find(c=>c.id===id);
 if(!card)return '';
 return '<section class="box pull-sale-review" aria-labelledby="pull-sale-title"><h3 id="pull-sale-title" tabindex="-1">Sell '+escapeOnline(card.name)+' for '+money(worth)+'?</h3>'+
  (charter?'<p>Any other pulls stay in your collection.</p>':
   '<p>'+R[card.r][0]+(removeFromTeam?' · Removes this card from your squad.':' · This removes the card from your collection.')+'</p>'+saleSkipChoice(card))+
  '<div class="pair">'+button('Cancel','cancel-pull-sale',id)+button('Confirm sale',charter?'confirm-charter-pull-sale':'confirm-pull-sale',id,'primary',!charter&&isFavoriteFate(s,id))+'</div></section>';
}
function charterSaleCard(f,i,done){
 const worth=fleetSaleValue(s.fleet,f.id,s.marketSales);
 return '<div class="charter-reveal-column">'+flightSlot(f,i,done)+
  '<div class="charter-sale-row"'+(!done?' hidden':'')+'>'+
  '<strong aria-label="Sale value '+worth+' Units">'+money(worth)+'</strong>'+
  '<button type="button" class="sell-pull-button" data-action="sell-charter-pull" data-val="'+f.id+'" aria-label="Sell '+escapeOnline(f.name)+'"'+(!worth?' disabled':'')+'>Sell</button></div></div>';
}
let bulkSaleReview=null,bulkSaleReceipt='';
function bulkSaleControls(){
 if(!bulkSummary?.batch)return '';
 const quote=bulkPullSaleQuote(s,bulkSummary.batch);
 const eligible=quote?.rows.length??0;
 if(bulkSaleReview)return '<section class="box pull-sale-review" aria-labelledby="bulk-pull-sale-title"><h3 id="bulk-pull-sale-title" tabindex="-1">Sell '+number(bulkSaleReview.rows.length)+' Fates for '+money(bulkSaleReview.proceeds)+'?</h3>'+
  '<p>This sells eligible pulls from this batch, including cards not pictured. Favorited, deployed and equipped cards stay in your collection.</p>'+
  '<div class="pair">'+button('Cancel','cancel-bulk-pull-sale')+button('Confirm Sell All','confirm-bulk-pull-sale','','primary')+'</div></section>';
 return '<div class="bulk-sell-controls"'+(openingComplete?'':' hidden')+'>'+
  button('Sell All'+(eligible?' ('+eligible+') · '+money(quote.proceeds):''),'review-bulk-pull-sale','','wide',!eligible)+
  (bulkSaleReceipt?'<p role="status" data-bulk-sale-receipt tabindex="-1">'+bulkSaleReceipt+'</p>':'')+'</div>';
}
function displayPulls(){
 const review=pullSaleReview()||(bulkSaleReview?bulkSaleControls():'');
 if(review)return review;
 const done=openingComplete;
 const charter=Boolean(pulls[0]?.kind);
 const best=done?pulls.slice().sort((a,b)=>Number(milestoneById.get(b.id)?.record)-Number(milestoneById.get(a.id)?.record)||godRarityRank(b.r)-godRarityRank(a.r)||therianFirst(a,b)).find(f=>milestoneById.get(f.id)?.effect):null;
 return '<section class="pack-reveal flight-reveal'+(ripped?' is-ripped':'')+(done?' cards-arrived':'')+'" aria-label="Pack results" style="--lift-time:'+LIFT_MS+'ms;--flip-time:'+FLIP_MS+'ms"><div class="opening-foil" aria-hidden="true">'+packFoil(packTier)+'<div class="rising-stack">'+(charter?charterCardBack:godCardBack)+'</div></div>'+
  '<div class="pull-grid count-'+pulls.length+(charter?' charter-pull-grid':'')+'">'+pulls.map((f,i)=>charter?charterSaleCard(f,i,done):flightSlot(f,i,done)).join('')+(!charter&&pulls.length===1?singlePullSale(pulls[0]):'')+'</div>'+
  '<div class="celebration-screen" aria-hidden="true"></div><div class="rarity-screen" aria-hidden="true"></div>'+
  '<div class="pull-status" role="status">'+(bulkSaleReceipt?'Bulk pack results.':best?milestoneMessage(best,milestoneById.get(best.id)):done?(charter?'Charter pack revealed.':'Added to your collection.'):'Opening pack…')+'</div>'+
  (bulkSummary?'<p class="bulk-reveal-summary" role="status"'+(done?'':' hidden')+'>'+number(bulkSummary.count)+' packs opened · '+number(bulkSummary.total)+' pulls · Top '+pulls.length+' shown</p>':'')+'</section>'+
  bulkSaleControls()+'<div class="opening-actions">'+button(revealFast?'Reveal speed · 3×':'Speed up animation · 3×','speed-opening','','wide',done)+button('Claim &amp; Continue','claim','','primary wide',!done)+(charter?button('View Carrier','claim-carrier','','wide',!done):'')+'</div>';
}
function finishOpening(){
 revealPlayback?.stop();revealPlayback=null;revealFast=false;revealAnimations=new WeakSet();
 ripped=true;openingComplete=true;revealCount=pulls.length;pullDecodedArt=[];
}
function returnToOpenedPackAfterSale(message){
 sound.stopVoice();finishOpening();
 // Every unsold pull is already in the collection. Clear only reveal UI state.
 pulls=[];sellReview=null;bulkSummary=null;bulkSaleReview=null;bulkSaleReceipt='';
 pullMilestones=[];milestoneById.clear();selectPackTier(openedPackTier);saleNotice=message;
 save();sound.cue('claim');render();window.scrollTo(0,0);
 app.querySelector('.pack-edition-title')?.focus({preventScroll:true});
}
function finishRevealUI(){
 openingComplete=true;revealPlayback=null;
 const scene=app.querySelector('.flight-reveal');scene?.classList.add('cards-arrived');
 // Unlock the result immediately; the decorative effect can fade out on its own.
 const recap=scene?.querySelector('.bulk-reveal-summary');if(recap)recap.hidden=false;
 scene?.querySelectorAll('.flight-front').forEach(el=>el.removeAttribute('inert'));
 app.querySelectorAll('.pull-sell-controls,.charter-sale-row,.bulk-sell-controls').forEach(sale=>{sale.hidden=false;});
 const carrier=app.querySelector('[data-action="claim-carrier"]');if(carrier)carrier.disabled=false;
 const skip=app.querySelector('[data-action="speed-opening"]'),claim=app.querySelector('[data-action="claim"]'),focused=document.activeElement===skip;
 if(claim)claim.disabled=false;if(skip)skip.disabled=true;if(focused)claim?.focus({preventScroll:true});
}
function openSequence(){
 finishOpening();sound.stopVoice();warmPackReveal(pulls);
 if(reduceMotion()){
  render();sound.cue('rip');sound.primeVoice();
  const firstTherian=pulls.findIndex(isTherianPull);
  if(firstTherian>=0)showTherianScratch(app.querySelector('[data-pull-slot="'+firstTherian+'"] .flight-front'),true);
  for(const f of pulls)void sound.announce(f.name);
  app.querySelector('[data-action="claim"]')?.focus({preventScroll:true});return;
 }
 revealCount=0;ripped=false;openingComplete=false;
 sound.cue('seal');sound.primeVoice();render();app.querySelector('[data-action="speed-opening"]')?.focus({preventScroll:true});
 const batch=pulls;
 revealPlayback=createOpeningPlayback(openingSteps(batch,{milestones:pullMilestones,rarityOf:f=>R[f.r]?.[0]}),({kind,sound:effect,index,tier,fx:cinematic})=>{
  if(batch!==pulls||tab!=='packs')return;
  const scene=app.querySelector('.flight-reveal');if(!scene)return;
  try{
  if(effect)sound.play(effect,tier);
  if(kind==='rip'){ripped=true;scene.classList.add('is-ripped');return;}
  if(kind==='done'){finishRevealUI();return;}
  if(kind==='lift'){scene.classList.add('is-lifting');return;}
  const card=scene.querySelector('[data-pull-slot="'+index+'"] .flight-card');
  if(!card)return;
  if(kind==='spawn'){card.classList.add('dealt','spawned');const tap=card.querySelector('.flight-card-tap');if(tap)tap.hidden=false;return;}
  const front=card.querySelector('.flight-front');
  if(kind==='cinematic'){
   const layer=scene.querySelector('.rarity-screen'),[label,,color]=R[batch[index].r];
   if(card.classList.contains('turned'))return;
   const rect=scene.getBoundingClientRect(),focus=card.closest('.pull-slot').getBoundingClientRect();
   const x=focus.left+focus.width/2,y=focus.top+focus.height/2;
   layer.classList.toggle('rarity-front',['celestial','infinite','eternal'].includes(cinematic.id));
   layer.style.setProperty('--fx-x',(x-rect.left)+'px');
   layer.style.setProperty('--fx-y',(y-rect.top)+'px');
   layer.style.setProperty('--fx-screen-x',x+'px');
   layer.style.setProperty('--fx-screen-y',y+'px');
   layer.style.setProperty('--fx-card-w',focus.width+'px');
   layer.style.setProperty('--fx-impact',cinematic.wait+'ms');
   layer.style.setProperty('--fx-duration',(cinematic.wait+Math.max(cinematic.flip,Math.round(cinematic.flip*.53)+cinematic.linger))+'ms');
   layer.style.setProperty('--event-color',color);layer.innerHTML=rarityRevealMarkup(cinematic);
   card.classList.add('cinematic-card','cinematic-'+cinematic.id);
   card.style.setProperty('--flip-time',cinematic.flip+'ms');card.style.setProperty('--event-color',color);
   card.style.setProperty('--fx-impact',cinematic.wait+'ms');
   const status=scene.querySelector('.pull-status');
   if(status)status.textContent=label+' signal detected…';
   return;
  }
  if(kind==='flip'){turnPackCard(card,batch[index]);return;}
  if(kind==='reveal'){
   revealCount=index+1;front.querySelector('.pull-hit')?.classList.add('animated');
   const status=scene.querySelector('.pull-status'),f=batch[index],m=milestoneById.get(f.id);
   const fx=scene.querySelector('.celebration-screen');
   if(fx)fx.innerHTML=celebrationScene(f,m);
   if(f.kind){void sound.announce(f.name);if(status)status.textContent=f.role+' · '+f.name;return;}
   if(isTherianPull(f))showTherianScratch(front);
   if(m?.effect)sound.play('celebrate-'+m.effect,f.r);
   void sound.announce(f.name,{sync:true});
   if(status){
    status.style.setProperty('--event-color',R[f.r][2]);
    status.className='pull-status'+(m?.effect?' status-'+m.effect:'');
    status.innerHTML=milestoneMessage(f,m);
   }
  }
  }finally{if(revealFast)accelerateOpeningAnimations(scene,revealAnimations);}
 });
}
function refreshVoiceControls(){
 const control=packSettings.querySelector('[data-action="announcer"]');
 if(control){control.textContent='Bells '+(sound.voiceEnabled?'on':'off');control.setAttribute('aria-pressed',String(sound.voiceEnabled));}
}
packSettings.addEventListener('click',e=>{
 if(e.target===packSettings){packSettings.close();return;}
 const action=e.target.closest('button[data-action]')?.dataset.action;
 if(action==='close-pack-settings')return packSettings.close();
 if(action!=='announcer')return;
 sound.setVoice(!sound.voiceEnabled);refreshVoiceControls();
});
packSettings.addEventListener('close',()=>{
 document.documentElement.classList.remove('fate-modal-open');
 app.querySelector('[data-action="pack-settings"]')?.focus({preventScroll:true});
});
const GEM_BUNDLES=Object.freeze([[100,99],[600,499],[1300,999],[3750,2499],[8500,4999],[20000,9999]]);
const usd=cents=>'$'+(cents/100).toFixed(2);
const gemBundleBonus=(g,cents)=>Math.round(100*(g*GEM_BUNDLES[0][1]/(cents*GEM_BUNDLES[0][0])-1));
const gemTotal=()=>(s.gems??0)+wallet;
const updateSaveCooldown=()=>{
 const btn=app.querySelector('[data-action="save-progress"]');if(!btn)return;
 const seconds=Math.ceil(account.manualRemaining()/1000),label=btn.querySelector('span:last-child');
 btn.setAttribute('aria-disabled',String(seconds>0));btn.title=seconds?'Manual save available in '+seconds+'s':'Save Progress';
 if(label&&label.textContent!==(seconds?seconds+'s':'Save'))label.textContent=seconds?seconds+'s':'Save';
};
const syncGemLabels=()=>{
 const count=app.querySelector('[data-gem-total]'),value=number(gemTotal())+' Gems';
 if(count&&count.textContent!==value)count.textContent=value;
};
async function refreshShopAccount(startup=false){
 if(!account.signedIn())return;
 const url=new URL(location.href),session=url.searchParams.get('pack_gem_session')??url.searchParams.get('session_id');
 const returned=url.searchParams.get('pack_gems');
 const statusJob=requestGemCheckout({action:'status'}).then(result=>{checkoutMode=result?.mode==='live'?'live':'disabled';}).catch(()=>{checkoutMode='disabled';});
 if(startup&&!checkoutRefreshed&&(session||returned)){
  checkoutRefreshed=true;merchantTab='gem';tab='merchant';render();
  if(session&&/^cs_(?:live|test)_[A-Za-z0-9]+$/.test(session)){
   try{const result=await requestGemCheckout({action:'refresh',sessionId:session});
    merchantNotice=result.pending?'Stripe is still confirming your payment. Check back shortly.':'Gem wallet refreshed.';
   }catch{merchantNotice='Could not refresh Stripe yet. If payment went through, your Gems will appear after Stripe confirms it.';}
  }else if(returned==='cancel')merchantNotice='Checkout canceled.';
  for(const param of ['pack_gem_session','session_id','pack_gems'])url.searchParams.delete(param);
  history.replaceState(history.state,'',url);
 }
 const readVersion=++walletReadVersion;
 try{const balance=await gemWalletBalance();if(readVersion===walletReadVersion&&account.signedIn()&&Number.isSafeInteger(balance)&&balance>=0)wallet=balance;}catch{}
 await Promise.all([statusJob,refreshConstructionPerk()]);syncGemLabels();if(tab==='merchant'&&!commerceBusy)render();
}
function showMerchant(){
 const labels={charter:'Charter Merchant',god:'God Merchant',consumables:'Consumables Merchant',gem:'Gem Merchant'};
 const banner=(merchantNotice?'<p role="status" class="merchant-notice">'+escapeOnline(merchantNotice)+'</p>':'')+
  (commerceNeedsReload?button('Reload PACK','shop-reload','','primary wide'):'');
 const tabs='<nav class="merchant-tabs" aria-label="Merchant categories">'+Object.entries(labels).map(([id,label])=>
  '<button type="button" data-action="merchant-tab" data-val="'+id+'" aria-pressed="'+(merchantTab===id)+'">'+label+'</button>').join('')+'</nav>';
 const balances='<p class="muted">'+money(s.units)+' Units · '+number(gemTotal())+' Gems</p>';
 if(merchantTab==='gem'){
  const enabled=account.signedIn()&&checkoutMode==='live'&&!commerceBusy&&!commerceNeedsReload;
  const info=!account.signedIn()?'Sign in to buy Gems.':checkoutMode!=='live'?'Real-money checkout is not available yet. Earn 3 Gems per level from non-Gem-funded gameplay.':'One-time purchases in USD. You’ll review the total on Stripe before you pay.';
  return '<section class="merchant-view gem-merchant"><h2>Merchant</h2>'+tabs+balances+banner+
   '<div class="gem-merchant-hero"><div class="gem-merchant-intro"><p class="gem-merchant-kicker">PACK currency</p><h3>Gem Merchant</h3><p>Open packs, refresh merchants, and get back to exploring.</p></div>'+
   '<img class="gem-merchant-crystals" src="./assets/shop/pack-crystal-gems.webp" width="720" height="480" alt="Clear faceted PACK Gem crystals" decoding="async"></div>'+
   '<aside class="gem-merchant-perk"><strong>24h instant building</strong><p>Every paid web Gem bundle finishes builds in progress and skips the wait on new Carrier installations and planetary construction for 24 hours. Normal building costs still apply.</p>'+ 
   (instantBuildsActive()?'<small class="gem-perk-active">Active on this account</small>':'')+'</aside>'+
   '<p class="muted gem-checkout-note">'+info+'</p>'+(!account.signedIn()?button('Sign in','online-account','','wide'):'')+
   '<div class="merchant-bundles">'+GEM_BUNDLES.map(([g,cents])=>'<article class="merchant-bundle gem-crystal-bundle"><div class="gem-bundle-amount"><span aria-hidden="true" class="gem-facet"></span><strong>'+number(g)+' Gems</strong></div>'+
   (gemBundleBonus(g,cents)>0?'<small>+'+gemBundleBonus(g,cents)+'% Gems</small>':'<small aria-hidden="true">&nbsp;</small>')+
   button('Buy · '+usd(cents),'stripe-gems',g,'wide',!enabled)+'</article>').join('')+'</div>'+
   '<p class="muted gem-checkout-note">Bonus vs. the $0.99 bundle. Shown totals already include it.</p>'+
   '<p class="muted gem-checkout-note">Gems are optional. You also earn 3 Gems when your Commander levels up through non-Gem-funded gameplay.</p></section>';
 }
 const stock=merchantStock(s),offers=stock[merchantTab];
 return '<section class="merchant-view"><h2>Merchant</h2>'+tabs+balances+banner+'<h3>'+labels[merchantTab]+'</h3><small data-merchant-hour="'+stock.hour+'">New stock at the top of each hour.</small><p class="muted">'+(globalMarketReady()?'Worldwide market · rarer sales raise item prices up to 4× (last 7 days).':'Worldwide market connecting · base prices until available.')+'</p>'+
  button('Refresh stock · '+MERCHANT_REFRESH_GEMS+' Gems','merchant-refresh',stock.refreshTokens[merchantTab],'wide',commerceBusy||commerceNeedsReload||gemTotal()<MERCHANT_REFRESH_GEMS)+
  '<div class="merchant-offers">'+offers.map(q=>{
   const god=q.category==='god',card=q.card,disabled=q.sold||commerceBusy||commerceNeedsReload;
   const details=god?itemDescriptionMarkup({slug:card.id,r:card.r,lv:1}):charterDescription(card,card.description??'');
   return '<article class="merchant-offer"><div class="merchant-card"><div class="merchant-art">'+(god?itemFace({slug:card.id,r:card.r,lv:1}):button(charterFateFace(card),'inspect-charter-offer',q.id,'charter-display-button'))+
    '<div class="merchant-art-fallback" aria-hidden="true"><span>◈</span>Art unavailable</div></div><div><h3>'+q.name+'</h3><small>'+(god?ascensionTier(card.r??0)+' · God Fate item':card.role)+'</small>'+(details?'<small>'+details+'</small>':'')+(god?godItemStats({slug:card.id,r:card.r,lv:1}):'')+(q.multiplier>1?'<small>Worldwide market · '+q.multiplier.toFixed(2)+'×</small>':'')+'</div></div>'+
    (q.sold?'<strong>Sold out</strong>':'<div class="merchant-purchase">'+
    button('Buy with Units<strong>'+money(q.unitCost)+'</strong>','merchant-buy-units',q.id,'',disabled||s.units<q.unitCost).replace(' data-action',' data-market-cost="'+q.unitCost+'" data-action')+
    button('Buy with Gems<strong>'+q.gemCost+(q.gemCost===1?' Gem':' Gems')+'</strong>','merchant-buy-gems',q.id,'gem-option',disabled||gemTotal()<q.gemCost).replace(' data-action',' data-market-cost="'+q.gemCost+'" data-action')+'</div>')+'</article>';
  }).join('')+'</div></section>';
}
function shopAvailable(){return !releaseMonitor.required()&&!commerceBusy&&!commerceNeedsReload&&!warp&&!(b&&!b.done)&&!rankedPending;}
async function finalizeShop(draft,purchase){
 if(!purchase.paidSpent&&!purchase.charterTest&&!(purchase.currency==='gems'&&account.signedIn())){s=draft;save();return true;}
 commerceBusy=true;++walletReadVersion;
 try{
  const reply=await account.commitGemPurchase(draft,purchase.paidSpent,out=>{
   if(purchase.charterTest){
    const row=out.card,index=draft.fleet.items.findIndex(card=>card.id===row.id);
    if(out.bonus){draft.fleet.items.push(row);draft.fleet.seq=Math.max(draft.fleet.seq,row.id);}
    else if(index>=0)draft.fleet.items[index]=row;
    else throw Error('Unexpected Charter receipt');
    const card=fleetCard(draft.fleet,row.id);
    if(!card)throw Error('Charter reward missing');
    const drawn=purchase.cards.findIndex(f=>f.id===row.id);
    if(drawn>=0)purchase.cards[drawn]=card;else purchase.cards.splice(2,0,card);
    purchase.featuredId=card.id;
   }
   s=draft;
  },{charterTest:purchase.charterTest===true});
  if(Number.isSafeInteger(reply.balance)&&reply.balance>=0){++walletReadVersion;wallet=reply.balance;}
  if(reply.ok)return true;
  if(['uncertain','not_pending','conflict','update_required'].includes(reply.reason)){
   commerceNeedsReload=true;merchantNotice='This opening could not be confirmed. Reload PACK before trying again.';
  }else merchantNotice=reply.reason==='insufficient'?'Not enough Gems.':'Couldn’t complete the purchase. Check your cloud save and try again.';
  account.announce(merchantNotice);return false;
 }catch{
  commerceNeedsReload=true;merchantNotice='This opening could not be confirmed. Reload PACK before trying again.';
  account.announce(merchantNotice);return false;
 }finally{commerceBusy=false;}
}
const timeSkipDialog=document.querySelector('#time-skip-dialog');
let timeSkipReview=null,timeSkipOpener=null;
function timeSkipButton(kind,id,readyAt,slot=null){
 const cost=timeSkipCost(readyAt,Date.now(),kind);
 if(!cost)return '';
 return '<button type="button" class="time-skip" data-action="open-time-skip" data-time-kind="'+kind+'" data-time-id="'+escapeOnline(String(id))+
  '" data-time-slot="'+(slot??'')+'" data-time-due="'+readyAt+'"'+(!shopAvailable()||gemTotal()<cost?' disabled':'')+'>Finish now · '+number(cost)+' Gems</button>';
}
function openTimeSkip(button){
 if(!shopAvailable()||timeSkipDialog.open||tab!=='charter')return;
 const {timeKind:kind,timeId:raw,timeSlot,timeDue}=button.dataset;
 const id=kind==='colony'?raw:Number(raw),slot=timeSlot===''?null:Number(timeSlot);
 const q=quoteTimeSkip(s,kind,id,slot);
 if(!q||q.readyAt!==Number(timeDue))return;
 timeSkipReview=q;timeSkipOpener=button;
 const note=kind==='passive'?'Resolves the next expedition now. The ship can still encounter ordinary hazards.':
  kind==='expansion'?'The three new plots become available immediately.':'Finishes this timer immediately.';
 timeSkipDialog.innerHTML='<div class="dialog-top"><h2 id="time-skip-title">Finish now?</h2><button type="button" data-skip-cancel autofocus>Back</button></div>'+
  '<p><strong>'+escapeOnline(q.title)+'</strong> · '+number(q.cost)+' Gems</p><p class="muted">'+note+'</p>'+
  '<small class="muted">'+timeSkipRate(kind)+' Gems per remaining minute, rounded up.</small>'+
  '<button class="primary wide" type="button" data-skip-confirm'+(gemTotal()<q.cost?' disabled':'')+'>Spend '+number(q.cost)+' Gems</button><p role="status" data-skip-status></p>';
 timeSkipDialog.showModal();
}
timeSkipDialog.addEventListener('cancel',event=>{if(commerceBusy)event.preventDefault();});
timeSkipDialog.addEventListener('close',()=>{
 if(timeSkipOpener?.isConnected)timeSkipOpener.focus({preventScroll:true});
 timeSkipReview=null;timeSkipOpener=null;
});
timeSkipDialog.addEventListener('click',async event=>{
 const review=timeSkipReview;
 if(!review||commerceBusy)return;
 if(event.target.closest('[data-skip-cancel]')){timeSkipDialog.close();return;}
 const confirm=event.target.closest('[data-skip-confirm]');
 if(!confirm||!shopAvailable())return;
 const draft=structuredClone(s),purchase=applyTimeSkip(draft,review,{paid:wallet});
 const status=timeSkipDialog.querySelector('[data-skip-status]');
 if(!purchase){
  status.textContent=quoteTimeSkip(s,review.kind,review.id,review.slot)?'The price, balance, or timer changed. Close and try again.':'This timer already finished. No Gems were spent.';
  confirm.disabled=true;return;
 }
 confirm.disabled=true;
 if(!await finalizeShop(draft,purchase)){status.textContent=merchantNotice;confirm.disabled=commerceNeedsReload;return;}
 const message=review.kind==='passive'?'Next expedition resolved.':escapeOnline(purchase.title)+' finished.';
 if(carrierOpen)carrierNote=message;
 else if(colonyOpen)colonyNotice=message;
 else if(fleetOpen)fleetNote=message;
 else navNotice=message;
 timeSkipDialog.close();sound.cue('claim');render();
 if(charterPickerDialog.open&&charterPicker)drawCharterPicker();
});
function refreshTimeSkipButtons(now){
 for(const el of document.querySelectorAll('[data-time-due]')){
  const kind=el.dataset.timeKind,id=Number(el.dataset.timeId);
  const due=kind==='passive'?starshipStatus(s.fleet,id,now)?.nextAt:
   kind==='party'?shipLogistics(s.fleet,id,now)?.partyUntil:kind==='repair'?shipRepairUntil(s.fleet,id,now):Number(el.dataset.timeDue);
  const cost=timeSkipCost(due,now,kind);
  el.hidden=!cost;el.disabled=!cost||!shopAvailable()||gemTotal()<cost;
  if(cost){
   el.dataset.timeDue=due;
   const label='Finish now · '+number(cost)+' Gems';
   if(el.textContent!==label)el.textContent=label;
  }
 }
}
async function merchantPurchase(id,currency,expectedCost){
 if(!shopAvailable())return;
 const draft=structuredClone(s),purchase=buyMerchantOffer(draft,id,currency,{paid:wallet,expectedCost});
 if(!purchase){merchantNotice='That offer is sold out, has refreshed, or costs more than your balance.';render();return;}
 if(await finalizeShop(draft,purchase)){sound.cue('claim');merchantNotice=purchase.offer.name+' added to your collection.';}
 render();
}
async function refreshMerchantShop(expectedToken){
 if(!shopAvailable()||!['charter','god','consumables'].includes(merchantTab))return;
 const draft=structuredClone(s),purchase=refreshMerchant(draft,merchantTab,expectedToken,{paid:wallet});
 if(!purchase){merchantNotice='Stock has already refreshed or you need 2 Gems.';render();return;}
 if(purchase.paidSpent){app.querySelector('[data-action="merchant-refresh"]')?.setAttribute('disabled','');}
 if(await finalizeShop(draft,purchase)){sound.cue('claim');merchantNotice='Stock refreshed for 2 Gems.';}
 render();app.querySelector('[data-action="merchant-refresh"]')?.focus({preventScroll:true});
}
async function startGemCheckout(gems){
 if(checkoutMode!=='live'||!account.signedIn()||!shopAvailable()||!GEM_BUNDLES.some(x=>x[0]===gems))return;
 commerceBusy=true;merchantNotice='Opening Stripe Checkout…';render();
 try{
  const reply=await requestGemCheckout({action:'checkout',bundle:String(gems)});
  const url=new URL(reply.url);
  if(url.protocol!=='https:'||url.hostname!=='checkout.stripe.com'||url.username||url.password||url.port)throw Error('Invalid Stripe checkout');
  location.assign(url.href);
 }catch{commerceBusy=false;merchantNotice='Could not open Stripe Checkout. No payment was submitted.';render();}
}
function presentPack(cards,previous,id,persist=true,count=0,featuredId=null){
 if(!cards.length)return;
 openedPackTier=id;saleNotice='';sellReview=null;bulkPackNotice='';
 bulkSaleReview=null;bulkSaleReceipt='';
 bulkSummary=count?{count,total:cards.length,batch:{tier:id,ids:cards.map(f=>f.id)}}:null;
 pulls=count?rarestBulkPulls(cards):id===1?sortPackPulls(cards):cards;
 if(count&&featuredId!==null&&!pulls.some(c=>c.id===featuredId)){const featured=cards.find(c=>c.id===featuredId);if(featured)pulls=[featured,...pulls.slice(0,2)];}
 const milestones=id===1?[]:classifyPulls(previous,cards);
 milestoneById=new Map(milestones.map(m=>[m.id,m]));
 pullMilestones=id===1?[]:pulls.map(f=>milestoneById.get(f.id));
 if(persist)save();openSequence();window.scrollTo(0,0);
}
function bulkQuoteText(q){
 return (q.owned?q.owned+' owned '+(q.owned===1?'pack applies':'packs apply')+' when opening with Units. ':'')+'Gem-funded packs grant XP, but not level-up Gems.';
}
function bulkBuyMarkup(q,currency){
 const action='Open '+number(q.count);
 if(currency==='gems')return action+' · '+number(q.cost)+' Gems';
 return action+(q.cost?' · '+money(q.cost):' · Owned');
}
function bulkPackControls(){
 return '<div class="bulk-pack-picker" role="group" aria-label="Pack quantity">'+
  BULK_PACK_PRESETS.map(count=>'<button type="button" data-action="pack-count" data-val="'+count+'" aria-pressed="'+(count===bulkPackCount)+'">'+number(count)+' '+(count===1?'pack':'packs')+'</button>').join('')+
  '</div><small class="bulk-count-summary" data-bulk-quote></small>'+
  '<div class="pack-payment-choices">'+
  '<button type="button" class="primary" data-action="bulk-open-units" disabled>Open with Units</button>'+
  '<button type="button" class="gem-option" data-action="bulk-open-gems" disabled>Open with Gems</button></div>'+
  '<p class="bulk-count-summary" role="status" data-bulk-notice>'+escapeOnline(bulkPackNotice)+'</p>';
}
function updateBulkPrices(){
 const caption=app.querySelector('[data-bulk-quote]');if(!caption)return;
 const count=bulkPackCount,glow=app.querySelector('.pack-idle');
 if(glow&&glow.dataset.packQuantity!==String(count))glow.dataset.packQuantity=String(count);
 const unit=bulkPackQuote(s,packTier,count,'units',wallet),gem=bulkPackQuote(s,packTier,count,'gems',wallet);
 const msg=bulkQuoteText(unit),locked=!shopAvailable();
 if(caption.textContent!==msg)caption.textContent=msg;
 for(const ctrl of app.querySelectorAll('[data-action="pack-count"]')){
  const pressed=String(Number(ctrl.dataset.val)===count);
  if(ctrl.getAttribute('aria-pressed')!==pressed)ctrl.setAttribute('aria-pressed',pressed);
  ctrl.disabled=locked;
 }
 for(const [currency,q] of [['units',unit],['gems',gem]]){
  const ctrl=app.querySelector('[data-action="bulk-open-'+currency+'"]');if(!ctrl)continue;
  const text=bulkBuyMarkup(q,currency);if(ctrl.textContent!==text)ctrl.textContent=text;
  ctrl.dataset.cost=q.cost;ctrl.dataset.count=q.count;ctrl.disabled=!q.affordable||locked;
 }
}
async function purchaseBulkPacks(currency,button){
 if(!shopAvailable()||tab!=='packs'||pulls.length)return;
 const count=bulkPackCount,tier=packTier;
 commerceBusy=true;updateBulkPrices();
 const updateRequired=await releaseMonitor.check();
 commerceBusy=false;
 if(updateRequired)showRequiredUpdate();
 if(updateRequired||!shopAvailable()||tab!=='packs'||tier!==packTier||count!==bulkPackCount||pulls.length)return;
 let charterTest=false;
 if(tier===1&&account.signedIn()){
  commerceBusy=true;updateBulkPrices();
  try{charterTest=await charterTestPending()===true;}
  catch{bulkPackNotice='Could not check your Charter account. No currency was spent. Try again.';return;}
  finally{commerceBusy=false;if(bulkPackNotice)render();else updateBulkPrices();}
 }
 if(tab!=='packs'||tier!==packTier||count!==bulkPackCount||pulls.length)return;
 const quote=bulkPackQuote(s,tier,count,currency,wallet);
 if(!quote?.affordable||Number(button.dataset.cost)!==quote.cost||Number(button.dataset.count)!==count){
  updateBulkPrices();const notice=app.querySelector('[data-bulk-notice]');if(notice)notice.textContent='Check the updated price and try again.';return;
 }
 const purchase=prepareBulkPacks(s,packTier,count,currency,{wallet});if(!purchase)return;
 if(!bulkPackSaveFits(purchase.draft)){
  bulkPackNotice='This opening would exceed the save limit. Choose a smaller batch or sell spare cards to free inventory space. Nothing was spent.';
  const notice=app.querySelector('[data-bulk-notice]');if(notice)notice.textContent=bulkPackNotice;
  return;
 }
 purchase.charterTest=charterTest;
 const previous=s.owned.slice();
 const pending=finalizeShop(purchase.draft,purchase);if(commerceBusy)updateBulkPrices();
 if(await pending){presentPack(purchase.cards,previous,tier,false,count>1?count:0,purchase.featuredId??null);return;}
 bulkPackNotice=merchantNotice;render();
 if(commerceNeedsReload)app.querySelector('.pack-shop')?.insertAdjacentHTML('afterend',buttonForReload());
}
function buttonForReload(){return button('Reload PACK','shop-reload','','primary wide');}
function packShop(){
 const p=packs[packTier],charter=packTier===1,starter=starterAvailable(s),first=s.fleet.opened===0;
 const arrow=(dir,label,icon,disabled)=>'<button type="button" class="pack-arrow" data-action="pack-tier" data-val="'+dir+'" aria-label="'+label+'"'+(disabled?' disabled':'')+'>'+icon+'</button>';
 return '<section class="pack-shop" aria-label="Choose a booster pack">'+
  '<div class="pack-picker">'+arrow(-1,'Previous pack','‹',!charter)+
  '<div class="pack-idle" data-pack-quantity="'+bulkPackCount+'">'+rotatingBooster(packTier)+'</div>'+
  arrow(1,'Next pack','›',charter)+'</div>'+
  '<div class="pack-spec" role="status" aria-atomic="true"><h3 tabindex="-1" class="pack-edition-title">'+p.name+' Pack</h3>'+
  '<p>'+(charter?(first?'First pack: 1 Starship + 1 Pilot':'2 random Charter cards'):'1 Fate')+'</p></div>'+
  (saleNotice?'<p class="pull-sale-notice" role="status">'+escapeOnline(saleNotice)+'</p>':'')+
  bulkPackControls()+
  (starter&&!charter?'<div class="starter-squad"><p>Start with three free Fates: Chapel, Greyblade, and Ivory.</p>'+
  button('Claim free starter squad','starter','','wide')+'</div>':'')+'</section>';
}
const formatCharterChance=(chance,digits=2)=>Number(chance.toFixed(digits))+'%';
function packOdds(){
 const charter=packTier===1,first=s.fleet.opened===0;
 const rarityRows=(rows,live=false)=>'<dl class="rarity-odds">'+rows.map(({label,chance,tier},i)=>'<dt style="--odds-color:'+RARITY_BORDER[tier??i]+'">'+label+'</dt><dd style="--odds-color:'+RARITY_BORDER[tier??i]+'"'+(live?' data-charter-rarity-odds':'')+'>'+chance+'</dd>').join('')+'</dl>';
 return '<div class="dialog-top"><h2 id="pack-odds-title">'+packs[packTier].name+' Pack Odds</h2><form method="dialog"><button autofocus>Close</button></form></div><div class="odds pack-odds-breakdown">'+
  (charter?(first?'<p>First pack guarantees a Starship and a Pilot.</p>':'<p>Each of the two cards rolls separately.</p>')+
   '<section><h3>'+ (first?'Card type · Later packs':'Card type')+'</h3><dl class="charter-drop-odds">'+charterPackOdds(s.fleet).map(({label,chance})=>'<dt>'+label+'</dt><dd data-charter-odds>'+formatCharterChance(chance)+'</dd>').join('')+'</dl></section>'+
   '<section><h3>'+ (first?'Rarity · Later packs':'Rarity')+'</h3>'+rarityRows(charterPackRarityOdds(s.fleet).map(({label,chance})=>({label,chance:formatCharterChance(chance,3)})),true)+'</section>':
   rarityRows(GOD_RARITY_ORDER.map(tier=>({tier,label:R[tier][0],chance:(STANDARD_PACK_DROP_PERCENTS[tier].toFixed(9).replace(/\.?0+$/,'')||'0')+'%'})))+'<p class="pack-therian-note">Every Standard rarity: <strong>'+(100*STANDARD_THERIAN_CHANCE)+'% Therian chance.</strong> The other '+(100*(1-STANDARD_THERIAN_CHANCE))+'% are ordinary Goddesses of that rarity.</p>')+'</div>';
}
packOddsDialog.addEventListener('close',()=>app.querySelector('[data-action="pack-odds"]')?.focus({preventScroll:true}));
function showPacks(){
 if(pulls.length)return '<div class="pack-workspace pack-reward-workspace">'+displayPulls()+'</div>';
 return '<div class="pack-workspace">'+packShop()+'<div class="pack-tools">'+
  button('Pack Odds','pack-odds')+button('Pack Settings','pack-settings','','pack-settings-button')+'</div></div>';
}
function bulkFuseControl(category){
 const count=collectionFusionPlan(s,category).reduce((sum,row)=>sum+row.spares.length,0);
 return '<div class="collection-fuse-control">'+button('Fuse All','review-collection-fusion',category,'wide',!count)+
  (bulkNotice?.category===category?'<small role="status" tabindex="-1">'+bulkNotice.text+'</small>':'')+'</div>';
}
function openBulkFusion(category){
 if(category!==tab||bulkFuseDialog.open)return;
 const plan=collectionFusionPlan(s,category);if(!plan.length)return;
 bulkReview={category,plan};
 const items=category==='items',copies=new Map((items?itemCopies(s):s.owned).map(c=>[c.id,c]));
 const count=plan.reduce((n,row)=>n+row.spares.length,0),trained=plan.flatMap(row=>row.spares).filter(c=>c.lv>1).length;
 bulkFuseDialog.innerHTML='<h2 id="bulk-fuse-title" tabindex="-1">Fuse All '+(items?'Items':'Gods')+'?</h2>'+
  '<p>Uses '+count+' spare '+(count===1?'copy':'copies')+' across '+plan.length+' '+(items?'item':'God')+' '+(plan.length===1?'upgrade':'upgrades')+
  (trained?' ('+trained+' already upgraded)':'')+'. Only level-1 remainders are consumed. '+(items?'Equipped and favorited copies are kept.':'Deployed Gods stay in the squad. Gear on consumed copies returns to inventory.')+' All upgraded and max-level copies are kept.</p>'+
  '<div class="bulk-fuse-plan">'+plan.map(row=>{
   const copy=copies.get(row.id),name=items?itemById.get(copy.slug).name:copy.name;
   return '<section><h3>'+name+' <small>· Copy #'+row.id+'</small></h3>'+
    (items?itemFusionStats(copy,row.to,row.saleAfter):championFusionStats(copy,row.to,row.saleAfter))+'</section>';
  }).join('')+'</div><div class="pair bulk-fuse-actions">'+button('Cancel','cancel-collection-fusion')+
  button('Confirm Fuse All','confirm-collection-fusion','','primary')+'</div>';
 bulkFuseDialog.showModal();document.documentElement.classList.add('fate-modal-open');
 bulkFuseDialog.querySelector('h2')?.focus({preventScroll:true});
}
bulkFuseDialog.addEventListener('click',e=>{
 const action=e.target.closest('button[data-action]')?.dataset.action;
 if(action==='cancel-collection-fusion')return bulkFuseDialog.close();
 if(action!=='confirm-collection-fusion'||!bulkReview||tab!==bulkReview.category)return;
 const {category,plan}=bulkReview,n=fuseCollection(s,category,plan);
 bulkNotice={category,text:n?'Fused '+n+' '+(n===1?'copy.':'copies.'):'The eligible copies changed. Review Fuse All again.'};
 if(n){save();sound.cue('merge');}
 bulkFuseDialog.close();render();
});
bulkFuseDialog.addEventListener('close',()=>{
 bulkReview=null;document.documentElement.classList.remove('fate-modal-open');
 (app.querySelector('.collection-fuse-control [role="status"]')??app.querySelector('[data-action="review-collection-fusion"]:not(:disabled)')??app.querySelector('.fates-page-nav [aria-pressed="true"]'))?.focus({preventScroll:true});
});
function showItems(){
 const stacks=itemStacks(s);
 const cards=stacks.map(({slug,best,copies})=>{
  const item=itemById.get(slug),n=copies.length;
  return '<button type="button" class="equipment-card-button inventory-item'+(n>1?' item-stack':'')+(n>2?' item-stack-three':'')+'" data-action="inspect-item" data-val="'+best.id+'" data-slug="'+slug+'" aria-label="'+item.name+', level '+best.lv+(n>1?', '+n+' copies':'')+'">'+
   itemFace(best)+(n>1?'<span class="copy-count" aria-hidden="true">×'+n+'</span>':'')+'</button>';
 }).join('');
 return '<section class="box item-page" aria-labelledby="discovered-items"><h3 id="discovered-items">Items'+(stacks.length?' · '+itemCopies(s).length:'')+'</h3>'+
  (fateCollectionSale?'<p class="collection-sale-message" role="status" tabindex="-1">'+fateCollectionSale+'</p>':'')+
  bulkFuseControl('items')+(stacks.length?'<div class="equipment-card-grid">'+cards+'</div><small>Tap an item stack to sell, upgrade, or fuse copies.</small>':
   '<p class="muted">No items discovered yet. Complete voyages in Charter to find items.</p>'+button('Go to Charter','tab','charter','primary wide'))+'</section>';
}
function combatCompare(f,party,label){
 return '<div class="combat-triangle-pair">'+combatTriangle(s,party,label)+combatTriangle(s,[f],fateDisplayClass(f))+'</div>';
}
function showFates(){
 const a=team(s),stacks=collectionStacks(s);
 const lanes=squadSlots(s).map((id,i)=>{
  const f=a.find(c=>c.id===id),label=formationNames[i];
  return '<div class="formation-lane" role="group" aria-label="'+label+' starting position"><small class="formation-label">'+label+'</small>'+
   (f?card(f,'team',1,i):'<div class="formation-empty">Empty</div>')+'</div>';
 }).join('');
 return '<section class="deployed-squad" aria-labelledby="deployed-heading"><div class="fates-section-heading squad-triangle-header"><div><small class="eyebrow">Battle lineup</small><h3 id="deployed-heading">Deployed squad</h3><span class="fates-counter">'+a.length+' / 3</span></div>'+(a.length?combatTriangle(s,a,'Squad balance'):'')+'</div>'+
  '<div class="grid formation-grid">'+lanes+'</div>'+button('Auto Fill Squad','auto-fill-gods','','wide',!s.owned.length||fleetLocked()||rankedPending)+
  (squadFillNotice?'<small role="status">'+escapeOnline(squadFillNotice)+'</small>':'')+
  (!a.length?button('Open packs','tab','packs','primary wide'):'')+'</section>'+
  '<section class="fates-collection" aria-labelledby="collection-heading"><div class="fates-section-heading"><div><small class="eyebrow">Roster</small><h3 id="collection-heading">Collection</h3></div>'+
  '<span class="fates-counter">'+s.owned.length+' '+(s.owned.length===1?'card':'cards')+'</span></div>'+
  (fateCollectionSale?'<p class="collection-sale-message" role="status" tabindex="-1">'+fateCollectionSale+'</p>':'')+
  bulkFuseControl('fates')+(stacks.length?'<div class="grid collection-grid">'+stacks.map(stack=>card(stack[0],'collection',stack.length)).join('')+'</div>':'<p class="muted">Pulled Fates are kept here.</p>')+'</section>'+
  '<details class="box"><summary>What each class does</summary><dl class="class-list">'+[...Object.keys(CLASS),'Therian'].map(name=>'<dt>'+name+'</dt><dd>'+basicActionCopy(name).map(([action,desc])=>'<b class="fate-ability-name">'+escapeOnline(action)+'</b> · '+escapeOnline(desc)).join('<br>')+'</dd>').join('')+'</dl></details>';
}
const number=n=>n.toLocaleString('en-US');
const signal={survey:'Anomaly',salvage:'Derelict',hostile:'Hostile contact'};
function previewStrip(label,parts){
 return '<ol class="route-nodes fog-nodes charter-preview" aria-label="'+label+'">'+parts.map(n=>{
  const content='<i aria-hidden="true"></i><small>'+n.caption+'</small><strong'+(n.title==='?'?' aria-label="Unknown destination"':'')+'>'+n.title+'</strong>'+
   (n.detail?'<span class="route-preview-detail">'+n.detail+'</span>':'');
  return '<li class="'+n.state+(n.action?' route-node-tappable':'')+'"'+(n.current?' aria-current="step"':'')+'>'+
   (n.action?'<button type="button" class="route-objective" data-action="expedition-objective" data-val="'+n.action+'" aria-label="'+(n.action==='site'?'Engage ':'Fly to ')+n.title+'">'+content+'</button>':content)+'</li>';
 }).join('')+'</ol>';
}
const sideSignal=kind=>kind==='derelict'?'Locked salvage terminal':kind==='combat'?'Hostile contact':'Survey signal';
function routeMarkers({arrived,node,prev,leg,origin,galaxy,v,detour,ready,limit}){
 const can=token=>chartObjectiveCommand(token,{ready,arrived,detour})?token:null;
 const peek=offset=>{
  const index=leg+offset-(origin?CHARTER.length:0);
  if(!origin&&index>=limit)return {name:'End of chart',kind:'end'};
  return index<0?CHARTER[leg+offset]:systemWaypoint(v,index,galaxy);
 };
 const next=arrived?peek(1):node, third=peek(arrived?2:1);
 const kind=n=>n.kind==='end'?'No further expeditions':signal[n.kind]??signal.hostile;
 const main=previewStrip('Main route preview',[
  {state:'charted',caption:arrived?'On site':'Charted',title:(arrived?node:prev)?.name??'Departure',current:arrived,action:arrived?can('site'):null},
  {state:'target',caption:'Upcoming mission',title:next.name,detail:kind(next),action:next.kind==='end'?null:can('main')},
  {state:'ahead',caption:'Farther ahead',title:kind(third),detail:'Name uncharted'},
  {state:'ahead unknown',caption:'Uncharted',title:'?'}
 ]);
 if(!detour||!['fork','docked','mapped'].includes(detour.stage))return main;
 const pending=[...detour.available].sort((a,b)=>(a.trial??9)-(b.trial??9));
 const at=detour.nodes.find(n=>n.id===detour.at), onSide=detour.stage==='docked';
 const first=onSide?at:pending[0], second=pending[onSide?0:1];
 return main+'<div class="side-route-preview"><h3>Side objectives</h3>'+previewStrip('Side objective preview',[
  {state:'charted',caption:'Detour',title:!onSide&&at?at.name:'Nearby signals'},
  first?{state:'target',caption:onSide?'On site':'Upcoming objective',title:first.name,detail:sideSignal(first.kind),current:onSide,action:can(onSide?'site':'side:'+first.id)}
   :{state:'ahead unknown',caption:'More objectives',title:'?'},
  second?{state:'ahead',caption:'Farther ahead',title:sideSignal(second.kind),detail:'Name uncharted'}
   :{state:'ahead unknown',caption:'Further signal',title:'?'},
  {state:'ahead unknown',caption:'Uncharted',title:'?'}
 ])+(!onSide&&pending.length>1?'<div class="route-side-links">'+pending.slice(1).map(objective=>
  can('side:'+objective.id)?button('Fly to '+objective.name,'expedition-objective','side:'+objective.id,'wide'):'').join('')+'</div>':'')+'</div>';
}
function charterLocation(galaxy=s.galaxy){
 const meta=galaxyMeta(galaxy),v=voyageOf(s,galaxy),origin=galaxy==='origin';
 const outer=!origin||s.cleared>=CHARTER.length;
 const node=outer?systemWaypoint(v,v.legs,galaxy):CHARTER[s.cleared];
 const arrived=outer?v.arrived:s.innerSeen===s.cleared;
 const blocked=arrived&&(outer?v.blocked:s.innerBlocked===s.cleared);
 const leg=outer?meta.prelude+v.legs:s.cleared;
 const miles=outer?voyageMiles(v.legs)-(origin?0:42):[0,9,21,32][s.cleared];
 const prev=outer&&v.legs?systemWaypoint(v,v.legs-1,galaxy):origin?CHARTER[leg-1]:null;
 return {galaxy,meta,origin,v,outer,node,arrived,blocked,leg,miles,prev,detour:currentDetour(s,galaxy)};
}
function galaxyArtwork(id){
 const view=exposedVista(0,false,id);
 return '<img src="./assets/charter/'+view.file+'" alt="" loading="lazy" style="filter:hue-rotate('+view.hue+'deg)">';
}
function galaxyChoices(active){
 const locked=Boolean(warp||b&&!b.done||autoExpedition);
 const cards=unlockedGalaxyIds(s).map(id=>{
  const meta=galaxyMeta(id),v=voyageOf(s,id),main=id==='origin'?openExpeditions(s):v.legs;
  const stopped=(id==='origin'&&s.cleared<CHARTER.length?s.innerBlocked===s.cleared:v.blocked)||Boolean(currentDetour(s,id)?.failed);
  const label=(id==='origin'||main>=100?number(main)+' completed':main+' / 100')+(stopped?' · Stalled':'');
  return '<button type="button" data-action="galaxy" data-val="'+id+'" aria-pressed="'+(id===active)+'"'+(locked?' disabled':'')+'>'+
   galaxyArtwork(id)+'<strong>'+meta.name+'</strong><small>'+label+'</small></button>';
 }).join('');
 const chapter=discoveredGalaxies(s),previous=galaxyId(chapter),next=galaxyId(chapter+1);
 const milestone=next?'Explore '+galaxyMeta(previous).name+' 100 times to unlock '+galaxyMeta(next).name+'.':'All seven galaxies discovered. Keep exploring any galaxy.';
 return '<div class="pair galaxy-picker" role="group" aria-label="Choose galaxy">'+cards+'</div>'+
  (locked?'<p class="muted">Stop auto expedition or finish travel or battle before changing galaxies.</p>':'')+
  '<p class="galaxy-milestone muted">'+milestone+'</p>';
}
function openGalaxyPicker(){
 if(expeditionGalaxyDialog.open||tab!=='charter'||fleetOpen||carrierOpen||colonyOpen)return;
 expeditionGalaxyDialog.innerHTML='<div class="dialog-top"><h2 id="expedition-galaxy-title">Choose Galaxy</h2><form method="dialog"><button autofocus>Close</button></form></div>'+galaxyChoices(s.galaxy);
 expeditionGalaxyDialog.showModal();
}
const galaxyMilestoneNote=reward=>
 reward?.newGalaxy?'<p class="colony-discovery">New galaxy discovered: <strong>'+galaxyMeta(reward.newGalaxy).name+'</strong>.</p>':'';
const fleetReady=()=>shipHasPilot(s.fleet,s.fleet.activeHull)&&!shipRepairUntil(s.fleet,s.fleet.activeHull);
const fleetLocked=()=>Boolean(warp||b&&!b.done);
function statusLine(status){
 return status.galaxy?status.label+' · '+galaxyMeta(status.galaxy).name:status.label;
}
function activityForShip(id,status){
 const primary=id===s.fleet.activeHull;
 return shipActivity(status,{primaryBattle:primary&&Boolean(b?.galaxy&&!b.done),primaryTravel:primary&&Boolean(warp?.galaxy||autoExpedition)});
}
function shipActivityMarkup(id,status){
 const activity=activityForShip(id,status);
 return '<small class="fleet-activity" data-ship-activity="'+id+'" data-activity-state="'+activity.state+'">'+activity.label+'</small>';
}
function paintShipActivity(root,id,status){
 const badge=root.querySelector('[data-ship-activity="'+id+'"]');if(!badge)return;
 const {state,label}=activityForShip(id,status);
 if(badge.dataset.activityState===state)return;
 badge.dataset.activityState=state;badge.textContent=label;
}
const charterChoiceButton=(caption,type,id,slot='',classes='')=>
 '<button type="button" class="charter-choice-trigger '+classes+'" data-action="open-charter-picker" data-picker="'+type+'" data-val="'+id+'" data-slot="'+slot+'">'+caption+'</button>';
const editorShip=hull=>fleetView(s.fleet).ships.find(x=>x.hull.id===hull);
const editAllowed=hull=>tab==='charter'&&fleetOpen&&!fleetLocked()&&!s.fleet.orders[hull]&&!shipLogistics(s.fleet,hull)?.partyUntil&&Boolean(editorShip(hull));
const gearSlotRef=value=>{const [member,index='0']=String(value??'').split(':');return {memberId:Number(member)||null,index:Number(index)};};
function fitCharterSlot(hull,slot,id){
 if(String(slot).startsWith('part:'))return fitShipCard(s.fleet,hull,null,id,Number(slot.slice(5)));
 const {memberId,index}=gearSlotRef(slot);
 return fitShipCard(s.fleet,hull,memberId,id,index);
}
function loadoutSlot(ship,token){
 if(!ship)return null;
 if(token==='hull')return {card:ship.hull,category:'Starship'};
 if(token==='part'||token.startsWith('part:')){
  const i=token==='part'?0:Number(token.slice(5));
  if(Number.isInteger(i)&&i>=0&&i<ship.parts.length)return {card:ship.parts[i],category:'Ship Part '+(i+1),type:ship.parts[i]?null:'gear',slot:i===0?'':'part:'+i};
 }
 if(token.startsWith('flex:')){
  const i=Number(token.slice(5));if(Number.isInteger(i)&&i>=0&&i<ship.flex.length)return {card:ship.flex[i],category:'Extra Crew '+(i+1),type:ship.flex[i]?null:'crew',slot:'Flex:'+i};
 }
 if(token.startsWith('crew:')){
  const role=token.slice(5);if(!ROLES.includes(role))return null;
  return {card:ship.primary[role],category:role,type:ship.primary[role]?null:'crew',slot:role};
 }
 if(token.startsWith('gear:')){
  const {memberId,index}=gearSlotRef(token.slice(5)),member=ship.crew.find(c=>c.id===memberId);
  if(member&&Number.isInteger(index)&&index>=0&&index<crewGearSlotCount(member))return {card:member.gearSlots[index],category:'Gear for '+member.name+' · Slot '+(index+1),type:'gear',slot:member.id+':'+index};
 }
 return null;
}
const fittedInfo=v=>loadoutSlot(editorShip(v.id),v.token??'');
function editorState(v,type,extra={}){
 return {id:v.id,opener:v.opener,editor:true,type,page:0,review:null,...extra};
}
function refreshEditor(returnToSlots=false){
 if(returnToSlots)charterPicker=editorState(charterPicker,'loadout');
 save();render();drawCharterPicker();charterPickerDialog.scrollTop=0;
 charterPickerDialog.querySelector('h2')?.focus();
}
function closeEditor(){
 const previous=charterPicker;if(!previous)return;
 const trigger=app.querySelector('[data-action="'+(previous.type==='orders'?'open-ship-orders':'edit-ship-loadout')+'"][data-val="'+previous.id+'"]');
 if(previous&&!previous.opener?.isConnected&&trigger)previous.opener=trigger;
 charterPickerDialog.close();
}
function backCharterPicker(){
 const v=charterPicker;if(!v)return;
 if(v.type==='loadout-upgrade'){
  if(!v.parentEditor)return closeEditor();
  charterPicker=v.parentEditor;drawCharterPicker();charterPickerDialog.querySelector('[data-action="preview-loadout-upgrade"]')?.focus({preventScroll:true});return;
 }
 if(v.type==='orders'&&v.destinations)delete v.destinations;
 else if(v.carrierReview)delete v.carrierReview;
 else if(v.ascension)delete v.ascension;
 else if(v.sale)delete v.sale;
 else if(v.upgrade)delete v.upgrade;
 else if(v.fuse)delete v.fuse;
 else if(v.review){v.review=null;delete v.gearDraft;}
 else if(v.type==='crew-gear-draft'){charterPicker=v.parent;}
 else if(v.group){delete v.group;delete v.copyPage;}
 else if(v.type==='commission'){charterPicker={type:'commission-plan',id:0,opener:v.opener,page:0};}
 else if(v.editor&&v.parentToken){
  charterPicker=editorState(v,'fitted',{token:v.parentToken});
 }else if(v.editor&&v.token){
  const card=fittedInfo(v)?.card;
  if(v.type!=='fitted'&&card)charterPicker=editorState(v,'fitted',{token:v.token});
  else charterPicker=editorState(v,'loadout');
 }else return closeEditor();
 drawCharterPicker();charterPickerDialog.scrollTop=0;charterPickerDialog.querySelector('h2')?.focus();
}
const baseStatNames={integrity:'Hull integrity',travel:'Base travel speed',handling:'Handling',damage:'Starship damage',scanner:'Side objective scanner',reliability:'Mechanical reliability',cargo:'Base cargo slots',health:'Health',attack:'Attack',defense:'Damage reduction'};
function charterCardRows(card){
 const rows={};
 for(const [key,value] of Object.entries(card.base??{}))rows[baseStatNames[key]]=wholeStat(value)+(['travel','handling','scanner','reliability','defense'].includes(key)?'%':'');
 for(const [key,value] of Object.entries(card.stats??{}))rows[VOYAGE_STAT_LABELS[key]]='+'+wholeStat(value)+'%';
 if(card.kind==='ship'){
  rows['Crew slots']=ROLES.length+shipExtraSlots(card);
  rows['Ship part slots']=1+shipExtraSlots(card);
 }
 const p=card.perks??{};
 if(p.shieldMs)rows['Shield duration']=wholeStat(p.shieldMs/1000)+' s';
 if(p.journalChance)rows['Post-victory side objective chance']='+'+wholeStat(p.journalChance)+'%';
 if(p.medkitIntervalMs){
  rows['Healing interval']=wholeStat(p.medkitIntervalMs/1000)+' s';
  rows['Wearer max HP restored']=wholeStat(p.medkitWearerPercent)+'%';
  rows['Each ally’s max HP restored']=wholeStat(p.medkitAllyPercent)+'%';
 }
 if(p.handgunDamage)rows['Bonus shot damage']=wholeStat(p.handgunDamage);
 if(p.cargoSlots)rows['Extra cargo slots']='+'+p.cargoSlots;
 if(p.releaseGearPower)rows[card.key==='softseal-harness'||card.key==='widowglass-lattice'?'Overhealth granted':'Max HP restored']=p.releaseGearPower+'%';
 if(p.releaseGearThreshold)rows['Emergency healing threshold']=p.releaseGearThreshold+'%';
 if(p.releaseGearDelay)rows['Deploys after']=p.releaseGearDelay+' s';
 if(p.teamHealth)rows['Team starting bonus health']=wholeStat(p.teamHealth)+'%';
 if(p.wearerHealth)rows['Wearer starting bonus health']=wholeStat(p.wearerHealth)+'%';
 return rows;
}
const shipCombatStats=['Hull integrity','Starship damage','Handling'];
const shipVoyageStats=['Base travel speed','Side objective scanner','Mechanical reliability','Base cargo slots','Crew slots','Ship part slots'];
const crewCombatStats=['Health','Attack','Damage reduction'];
function charterStatPanel(label,entries){
 if(!entries.length)return '';
 return '<div class="charter-stat-panel" role="group" aria-label="'+escapeOnline(label)+'"><strong class="charter-stat-heading">'+escapeOnline(label)+'</strong>'+
  '<dl class="charter-stat-list">'+entries.map(([name,value])=>'<div><dt>'+escapeOnline(name)+'</dt><dd>'+escapeOnline(String(value))+'</dd></div>').join('')+'</dl></div>';
}
function charterFateStats(card){
 const rows=Object.entries(charterCardRows(card));
 if(card.kind!=='crew'&&card.kind!=='ship')return charterStatPanel('Stats & effects',rows);
 const combat=card.kind==='ship'?shipCombatStats:crewCombatStats;
 const travel=card.kind==='ship'?shipVoyageStats:[];
 const stats=keys=>keys.flatMap(key=>rows.filter(([name])=>name===key));
 const bonus=rows.filter(([name])=>!combat.includes(name)&&!travel.includes(name));
 if(card.kind==='ship'&&Number.isSafeInteger(card.id)){
  const perks=starshipPerks(s.fleet,card.id);
  for(const [key,name] of [['jumpSpeed','Extra jump speed'],['surveyUnits','Noncombat Units'],['mainUnits','Main planet Units'],['planetChance','Colonizable planet chance']]){
   if(perks[key])bonus.push([name,'+'+wholeStat(perks[key])+'%']);
  }
 }
 const panels=charterStatPanel('Combat',stats(combat))+charterStatPanel('Travel & cargo',stats(travel))+charterStatPanel('Bonuses',bonus);
 return panels?'<div class="compact-charter-stats">'+panels+'</div>':'';
}
function charterProgressRows(card,next){
 const before=charterCardRows(card),after=charterCardRows(fleetItem(card.key,card.id,next,card.citadel,card.ascension,card.packBoost));
 return [['Level',card.lv,next],...Object.entries(before).map(([key,val])=>[key,val,after[key]])];
}
function charterEditControls(card){
 const quote=charterUpgradeQuote(s,card.id),max=card.lv>=MAX_CHARTER_LEVEL,plan=charterFusePlan(s.fleet,card.id);
 if(!quote)return '';
 const discount=charterUpgradeDiscountPercent(s.fleet.items.find(row=>row.id===card.id),card.kind);
 const badge=discount>0&&!max?'<div class="discount-active">Discount active · '+discount+'% off</div>':'';
 return charterItemFavorite(card)+badge+(max?(ascensionButton(charterAscensionQuote(s,card.id),'fleet-ascend-card',card.id)||'<small>Level '+MAX_CHARTER_LEVEL+' · Maximum rarity</small>'):
  '<div class="pair fate-upgrade-choice upgrade-triplet">'+button('Upgrade · '+money(charterCardUpgradeCost(s.fleet,card)),'fleet-upgrade-card',card.id,'primary wide',quote.to===quote.from)+
   tenUpgradeButton(charterUpgradeQuote(s,card.id,UPGRADE_BATCH),'fleet-upgrade-ten',card.id)+
   button('Max Affordable Upgrade','fleet-upgrade-max',card.id,'wide max-affordable',quote.to===quote.from)+'</div>')+
  (plan.spares.length?'<div class="pair">'+button('Fuse 1','fleet-fuse-review',1)+button('Fuse All ('+plan.spares.length+')','fleet-fuse-review',0)+'</div>':'');
}
function charterChangePreview(view,card){
 if(view.sale){
  return '<div class="dialog-top"><h2 id="charter-picker-title" tabindex="-1">Sell '+card.name+'?</h2>'+button('Back','charter-picker-back')+'</div>'+
   (['crew','ship'].includes(card.kind)?'<p>Assigned copies stay with their starship.</p>'+fateQuantityControls(view.sale,'fleet-sale-confirm',fleetLocked()):
   equipmentSaleControls(view.sale,'fleet-sale-confirm','fleet-sale-all',fleetLocked()));
 }
 if(view.ascension){
  const q=view.ascension,before=charterCardRows(q.before),after=charterCardRows(q.after);
  return '<div class="dialog-top"><h2 id="charter-picker-title" tabindex="-1">Ascend '+card.name+'?</h2>'+button('Back','charter-picker-back')+'</div>'+
   ascensionPreview(q,Object.entries(before).map(([key,value])=>[key,value,after[key]]),'charter')+
   button('Confirm Ascend','fleet-ascend-confirm',card.id,'primary wide',!q.affordable);
 }
 if(!view.upgrade&&!view.fuse)return '';
 const q=view.upgrade,plan=view.fuse;
 const title=(q?(q.max===true?'Max Affordable Upgrade: ':q.max===UPGRADE_BATCH?'Upgrade ×10: ':'Upgrade '):'Fuse ')+card.name+'?';
 const top='<div class="dialog-top"><h2 id="charter-picker-title" tabindex="-1">'+title+'</h2>'+button('Back','charter-picker-back')+'</div>';
 return top+(q?fusionStats(charterProgressRows(card,q.to))+'<p>Cost: '+money(q.cost)+'</p>'+
  button(q.max===true?'Confirm Max Upgrade':q.max===UPGRADE_BATCH?'Confirm ×10 upgrade':'Confirm upgrade','fleet-upgrade-confirm',card.id,q.max===true?'wide max-affordable':'primary wide',s.units<q.cost):
  '<p>Uses '+plan.ids.length+' spare '+(plan.ids.length===1?'copy':'copies')+' for +'+(plan.lv-card.lv)+' levels. Level-99, fitted and favorited copies stay protected.</p>'+
   fusionStats([...charterProgressRows(card,plan.lv),['Sell value',money(charterCardSaleValue(card)),money(plan.saleAfter)]])+button('Confirm fuse','fleet-fuse-confirm',card.id,'primary wide'));
}
function charterCrewSlots(card,view=null,draft=false){
 const capacity=crewGearSlotCount(card),slots=card.gearSlots??[],count=slots.filter(Boolean).length;
 return '<section class="gear-slots-panel" aria-label="Equipment"><small class="eyebrow">Equipment · '+count+' / '+capacity+' equipped</small>'+
  '<div class="gear-slots'+(view&&!draft?' compact-charter-gear':'')+'">'+CREW_GEAR_LEVELS.map((lv,index)=>{
   const locked=index>=capacity,gear=slots[index],slot=card.id+':'+index,available=view&&!locked&&!gear?charterOptions(draft?{type:'crew-gear-draft',parent:view,slot:index}:{...view,type:'gear',slot}).length:0;
   const name=locked?'Slot '+(index+1)+' locked until level '+lv:gear?'Slot '+(index+1)+': '+gear.name+', level '+gear.lv:'Add crew gear to slot '+(index+1)+(view?' · '+available+' eligible copies':'');
   return '<button type="button" class="gear-slot'+(gear?' filled':'')+'" aria-label="'+name+'" data-action="'+(draft?'stage-crew-gear':'fleet-loadout-slot')+'" data-val="'+index+'" data-token="gear:'+slot+'"'+(locked||!view?' disabled':'')+'>'+
    (locked?'<span aria-hidden="true">🔒</span><small>Lv '+lv+'</small>':gear?'<span class="charter-detail-slot">'+charterFateFace(gear)+'</span>':'<span aria-hidden="true">+</span>'+(view?'<small>'+available+'</small>':''))+'</button>';
  }).join('')+'</div>'+(!view?'<small class="muted">Assign this crew member to a starship to equip gear.</small>':'')+'</section>';
}
function shipPartSlots(ship,view){
 return '<section class="gear-slots-panel" aria-label="Ship parts"><small class="eyebrow">Ship parts · '+ship.parts.filter(Boolean).length+' / '+ship.parts.length+' equipped</small>'+
  '<div class="gear-slots expanded-ship-parts">'+[0,...SHIP_SLOT_LEVELS].map((lv,i)=>{
   const token=i===0?'part':'part:'+i,slot=loadoutSlot(ship,token),card=slot?.card;
   const count=slot&&!card?charterOptions({...view,type:'gear',slot:slot.slot}).length:0;
   return '<button type="button" class="gear-slot'+(card?' filled':'')+'" data-action="fleet-loadout-slot" data-token="'+token+'" aria-label="'+
    (slot?(card?'Manage '+card.name+', level '+card.lv:'Choose ship part '+(i+1)+' · '+count+' eligible copies'):'Part slot '+(i+1)+' locked until level '+lv)+'"'+(!slot?' disabled':'')+'>'+
    (card?'<span class="charter-detail-slot">'+charterFateFace(card)+'</span>':slot?'<span aria-hidden="true">+</span><small>'+count+'</small>':'<span aria-hidden="true">🔒</span><small>Lv '+lv+'</small>')+'</button>';
  }).join('')+'</div></section>';
}
function openLoadoutUpgrade(id,opener,parentEditor=null){
 if(!editAllowed(id))return;
 const quote=maxLoadoutUpgradeQuote(s,id);if(!quote)return;
 charterPicker={type:'loadout-upgrade',id,opener:parentEditor?.opener??opener,parentEditor,quote};
 drawCharterPicker();
 if(!charterPickerDialog.open){charterPickerDialog.showModal();document.documentElement.classList.add('fate-modal-open');}
 charterPickerDialog.scrollTop=0;charterPickerDialog.querySelector('h2')?.focus();
}
function drawLoadoutMax(view){
 const q=view.quote;
 const details=q.rows.length?'<div class="loadout-upgrade-scroll">'+fusionStats(q.rows.map(row=>[row.name,'Lv '+row.from,'Lv '+row.to]),'Loadout levels before and after')+'</div>'+
  '<p>Total: <strong>'+money(q.cost)+' Units</strong></p><p class="muted">Units left after: '+money(Math.max(0,s.units-q.cost))+'</p>'+
  button('Confirm Max Upgrade','confirm-loadout-upgrade',q.hullId,'wide max-affordable',s.units<q.cost):'<p>No affordable levels left for this ship’s current loadout.</p>';
 charterPickerDialog.innerHTML='<div class="dialog-top"><h2 id="charter-picker-title" tabindex="-1">Max Affordable Upgrade</h2>'+button('Back','charter-picker-back')+'</div>'+
  '<p><strong>'+escapeOnline(editorShip(view.id)?.callSign??'Starship')+'</strong> · Entire loadout</p>'+
  '<small>Buys the cheapest available levels first across this hull, living crew, and equipped ship parts and crew items. No cards are ascended or swapped.</small>'+
  (view.error?'<p class="dialog-note" role="status">'+escapeOnline(view.error)+'</p>':'')+details;
}
function drawLoadoutEditor(view){
 const ship=editorShip(view.id);
 if(!ship||!editAllowed(view.id))return closeEditor();
 const header=(name,action,label)=>'<div class="dialog-top"><h2 id="charter-picker-title" tabindex="-1">'+name+'</h2>'+button(label,action)+'</div>';
 if(view.type==='loadout'){
  const slotCard=(token,style='')=>{
   const info=loadoutSlot(ship,token);if(!info)return '';
   const count=!info.card&&info.type?charterOptions({...view,type:info.type,slot:info.slot}).length:null;
   return fleetVisualCard(info.card,info.category,style,token,null,count);
  };
  charterPickerDialog.innerHTML=header('Edit loadout','charter-picker-close','Done')+'<p>'+(ship.callSign??'Ship')+' · '+ship.hull.name+'</p>'+
   fleetShipAndParts(slotCard('hull','fleet-hull-hero'),ship.parts.map((_,i)=>slotCard(i===0?'part':'part:'+i,'fleet-ship-part')).join(''))+
   '<ul class="fleet-member-grid fleet-crew-grid" aria-label="Crew and gear">'+[...ROLES.map(role=>['crew:'+role,ship.primary[role]]),...ship.flex.map((c,i)=>['flex:'+i,c])].map(([token,member])=>
    '<li>'+slotCard(token,'fleet-crew-main')+(member?fleetGearRail(member.gearSlots.map((gear,i)=>gear?slotCard('gear:'+member.id+':'+i,'fleet-crew-gear'):'').join('')):'')+'</li>'
   ).join('')+'</ul>'+
   '<p class="muted">Crew and parts lock in permanently when fitted. Gear can be swapped.</p>'+
   (view.fillReview?'<p role="status">'+escapeOnline(starshipFillMessage(view.fillReview))+' Crew and parts added here cannot be removed.</p>'+
    '<div class="pair">'+button('Cancel','cancel-ship-fill',view.id)+button('Confirm Auto Fill','confirm-ship-fill',view.id,'primary')+'</div>':
    button('Review Auto Fill','auto-fill-ship-dialog',view.id,'wide'))+
   button('Max Affordable Upgrade · Loadout','preview-loadout-upgrade',view.id,'wide max-affordable',Boolean(shipRepairUntil(s.fleet,view.id)||shipLogistics(s.fleet,view.id)?.partyUntil))+
   (view.fillNotice?'<p role="status">'+escapeOnline(view.fillNotice)+'</p>':'')+
   (shipExtraSlots(ship.hull)<4?'<p class="muted">Next extra crew and part slot at ship Lv '+SHIP_SLOT_LEVELS[shipExtraSlots(ship.hull)]+'.</p>':'');
  return;
 }
 const info=fittedInfo(view),card=info?.card;
 if(!card){charterPicker=editorState(view,'loadout');return drawLoadoutEditor(charterPicker);}
 const body=header('<span class="fate-title fate-title-charter">'+escapeOnline(card.name)+'</span>','charter-picker-back','Back');
 if(card.condition==='dead'){
  const docked=s.fleet.activeHull!==view.id&&!s.fleet.orders[view.id];
  charterPickerDialog.innerHTML=body+charterFateSummary(card,{description:'DEAD · Cannot return to play.',showStats:false})+
   (view.rest?'<p>Lay '+card.name+' to rest permanently? Gain '+LAY_TO_REST_XP+' XP. Each surviving crew member on this ship gains one level, up to level 99. Gear returns to inventory.</p>':
    !docked?'<p>Return the starship to Carrier before laying her to rest.</p>':'')+
   button(view.rest?'Confirm Lay to Rest':'Lay to Rest','fleet-lay-to-rest',card.id,'wide',!docked)+button('Confirm','charter-picker-close','','primary wide');
  return;
 }
 const preview=charterChangePreview(view,card);
 if(preview){charterPickerDialog.innerHTML=preview;return;}
 const slot=card.kind==='crew'?charterCrewSlots(card,view):info.category==='Starship'?shipPartSlots(ship,view):'';
 const details=charterFateSummary(card)+(card.condition==='wounded'?'<p>WOUNDED · Starts combat at half health. A surviving Medic can restore her.</p>':'')+slot;
 const replace=info.type?charterOptions({...view,type:info.type,slot:info.slot}).length:0;
 const unused=['gear','part','crew','ship'].includes(card.kind)?fleetEquipmentSaleStack(s.fleet,card.id).length:0;
 charterPickerDialog.innerHTML=body+details+charterEditControls(card)+
  (unused?button('Sell Unused ('+unused+')','fleet-sale-review',card.id,'wide'):'')+
  (view.saleNotice?'<p role="status">'+escapeOnline(view.saleNotice)+'</p>':'')+
  (card.kind==='gear'&&info.type?button('Unequip','fleet-remove-card',card.id,'wide'):'')+
  (card.kind==='crew'||card.kind==='part'?'<p class="muted">Permanently assigned to this starship. Crew gear can still be changed.</p>':'')+
  (replace?button('Replace','fleet-replace-card',card.id,'wide'):'')+
  (card.kind==='crew'?button('Confirm','charter-picker-close','','primary wide'):'');
}
function charterOptions(view){
 const {available,ships}=fleetView(s.fleet);
 if(view.type==='crew-gear-draft'){
  const parent=view.parent,member=charterOptions(parent).find(c=>c.id===parent.review);
  if(!member||view.slot<0||view.slot>=crewGearSlotCount(member))return [];
  const otherSlots=new Set((parent.gearDraft??[]).flatMap((id,i)=>i!==view.slot&&id!=null?[fleetCard(s.fleet,id)?.key]:[]));
  const reserved=new Set(parent.type==='commission'?Object.entries(commissionGear).flatMap(([role,slots])=>role!==parent.slot?slots:[]):[]);
  return available.filter(c=>c.kind==='gear'&&!otherSlots.has(c.key)&&!reserved.has(c.id));
 }
 if(view.type==='inventory')return available;
 if(view.type==='commission')return available.filter(c=>view.slot==='Starship'?c.role==='Starship':charterCrewFits(c,view.slot));
 if(view.type==='structure'){
  const plot=carrierView(s.fleet).plots[view.id];
  return carrierOpen&&plot?.state==='empty'?available.filter(c=>c.kind==='structure'):[];
 }
 const ship=ships.find(x=>x.hull.id===view.id);
 if(!fleetOpen||!ship||s.fleet.orders[view.id])return [];
 if(view.type==='crew'){
  const occupied=String(view.slot).startsWith('Flex:')?ship.flex[Number(view.slot.slice(5))]:ship.primary[view.slot];
  return occupied?[]:available.filter(c=>charterCrewFits(c,view.slot));
 }
 if(view.type==='gear'){
  if(!view.slot||String(view.slot).startsWith('part:')){
   const i=view.slot?Number(view.slot.slice(5)):0;
   return i>=0&&i<ship.parts.length&&!ship.parts[i]?available.filter(c=>c.kind==='part'):[];
  }
  const {memberId,index}=gearSlotRef(view.slot),member=ship.crew.find(c=>c.id===memberId);
  if(!member||member.condition==='dead'||index<0||index>=crewGearSlotCount(member))return [];
  const other=new Set(member.gearSlots.flatMap((g,i)=>g&&i!==index?[g.key]:[]));
  return available.filter(c=>c.kind==='gear'&&!other.has(c.key));
 }
 return [];
}
function removableCharterChoice(view){
 if(view.type==='crew-gear-draft')return view.parent.gearDraft?.[view.slot]!=null;
 if(view.type==='commission')return !['Starship','Pilot'].includes(view.slot)&&Boolean(commissionDraft[view.slot]);
 if(view.type!=='gear'||!view.slot||String(view.slot).startsWith('part:')||s.fleet.orders[view.id])return false;
 const ship=s.fleet.ships.find(x=>x.hull===view.id);
 return Boolean(view.slot?loadoutSlot(editorShip(view.id),String(view.slot).startsWith('part:')?view.slot:'gear:'+view.slot)?.card:ship?.part);
}
const commonInstallSeconds=CARRIER_INSTALL_MS/1000;
const installSeconds=readyAt=>Math.max(0,Math.ceil((readyAt-Date.now())/1000));
const installCountdown=readyAt=>'<span data-carrier-ready="'+readyAt+'">'+installSeconds(readyAt)+'s</span>';
const carrierStructureDuration=levels=>{
 const minutes=levels*CARRIER_STRUCTURE_LEVEL_MS/60000,h=Math.floor(minutes/60),m=minutes%60;
 return [h?h+'h':'',m?m+'m':''].filter(Boolean).join(' ');
};
const carrierStructureClock=(readyAt,now=Date.now())=>{
 const sec=Math.max(0,Math.ceil((readyAt-now)/1000));
 return Math.floor(sec/3600)+':'+String(Math.floor(sec%3600/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
};
const carrierStructureCountdown=job=>'<span data-structure-ready="'+job.readyAt+'">'+carrierStructureClock(job.readyAt)+'</span>';
function drawCarrierStructure(view){
 const plot=carrierView(s.fleet).plots[view.id];
 const card=plot?.installing??carrierStructure(s.fleet,view.id);
 if(!card)return closeEditor();
 const header='<div class="dialog-top"><h2 id="charter-picker-title" class="fate-title fate-title-charter" tabindex="-1">'+card.name+'</h2>'+
  button(view.carrierReview?'Back':'Close',view.carrierReview?'charter-picker-back':'charter-picker-close')+'</div>';
 const art='<p class="muted charter-plot-context">Plot '+(view.id+1)+(plot.job?' · Installing':'')+'</p>';
 if(plot.job){
  charterPickerDialog.innerHTML=header+charterFateSummary(card,{showStats:false})+art+'<p>Installing. Online in '+installCountdown(plot.job.readyAt)+'.</p>'+
   timeSkipButton('install',view.id,plot.job.readyAt)+
  '<progress class="carrier-install-meter" data-carrier-progress="'+plot.job.readyAt+'" value="'+Math.max(0,commonInstallSeconds-installSeconds(plot.job.readyAt))+'" max="'+commonInstallSeconds+'" aria-label="Structure installation"></progress>';return;
 }
 const effect=plot.dock?'Berths one starship.'+(card.output?' The assigned ship earns '+card.output+'% more expedition Units.':' Upgrade to increase the assigned ship’s expedition Units.'):
  Object.entries(card.stats??{}).map(([key,n])=>wholeStat(n)+'% more '+VOYAGE_STAT_LABELS[key]+' from expeditions.').join(' ');
 if(plot.upgradeJob){
  const job=plot.upgradeJob,duration=(job.to-job.from)*CARRIER_STRUCTURE_LEVEL_MS;
  charterPickerDialog.innerHTML=header+charterFateSummary(card,{description:effect,showStats:false})+art+
   '<p>Upgrading Lv '+job.from+' → '+job.to+' · '+carrierStructureCountdown(job)+' left.</p>'+
   '<progress class="carrier-install-meter" data-structure-progress="'+job.readyAt+'" value="'+Math.max(0,Math.min(duration,Date.now()-job.startedAt))+'" max="'+duration+'" aria-label="Structure upgrade progress"></progress>'+
   '<p class="muted">Current level stays active until the upgrade completes.</p>'+timeSkipButton('structure',view.id,job.readyAt);return;
 }
 const next=carrierUpgradePlan(s,view.id),max=carrierUpgradePlan(s,view.id,true),salvage=carrierSalvagePlan(s.fleet,view.id);
 if(view.carrierReview?.type==='destroy'){
  charterPickerDialog.innerHTML=header+'<p>Permanently destroy this structure for '+money(salvage.refund)+'? That’s half its current value.'+
   (salvage.hull!==null?' Its ship will move to the open dock in Plot '+(salvage.next+1)+'.':'')+'</p>'+
   button('Confirm destroy','carrier-structure-confirm',view.id,'wide',!salvage.canDestroy);return;
 }
 if(view.carrierReview?.type==='upgrade'){
  const p=view.carrierReview.plan;
  const after=carrierStructure(s.fleet,view.id,p.level);
  const rows=[['Level',p.from,p.level],...(plot.dock?[['Assigned ship’s expedition Units','+'+card.output+'%','+'+after.output+'%']]:
   Object.entries(card.stats??{}).map(([key,val])=>[VOYAGE_STAT_LABELS[key],'+'+wholeStat(val)+'%','+'+wholeStat(after.stats[key])+'%']))];
  charterPickerDialog.innerHTML=header+fusionStats(rows)+'<p>Cost: '+money(p.cost)+' · '+carrierStructureDuration(p.level-p.from)+'</p>'+
   button(view.carrierReview.max===true?'Confirm Max Upgrade':view.carrierReview.max===UPGRADE_BATCH?'Confirm ×10 upgrade':'Confirm upgrade','carrier-structure-confirm',view.id,view.carrierReview.max===true?'wide max-affordable':'primary wide',s.units<p.cost);return;
 }
 charterPickerDialog.innerHTML=header+charterFateSummary(card,{description:effect,showStats:false})+art+'<p class="muted">Worth '+money(salvage.worth)+' · 10 min per upgrade level</p>'+
  (next.price===null?'<p class="muted">Max level · '+MAX_CHARTER_LEVEL+'</p>':'<div class="pair upgrade-triplet">'+
   button('Upgrade · '+money(next.price),'carrier-structure-upgrade',0,'',next.level===next.from)+
   tenUpgradeButton(carrierUpgradePlan(s,view.id,UPGRADE_BATCH),'carrier-structure-upgrade',2)+
   button('Max Affordable Upgrade','carrier-structure-upgrade',1,'max-affordable',max.level===max.from)+'</div>')+
  (plot.ship&&plot.state==='reserved'?button('Return to Carrier','structure-recall',plot.ship.hull.id,'wide'):'')+
  (plot.ship&&s.fleet.activeHull!==plot.ship.hull.id&&plot.state!=='reserved'?[...Object.entries(plot.ship.primary).map(([role,c])=>['crew:'+role,c]),...plot.ship.flex.map((c,i)=>['flex:'+i,c])].filter(([,c])=>c?.condition==='dead').map(([token,c])=>fleetVisualCard(c,c.role,'',token,plot.ship.hull.id).replace('manage-fitted-card','structure-crew')).join(''):'')+
  (plot.state==='open'?button('Commission in Fleet','structure-commission','','wide'):'')+
  button('Destroy · Refund '+money(salvage.refund),'carrier-structure-destroy',view.id,'wide',!salvage.canDestroy)+
  (!salvage.canDestroy?'<small>Open another dock before destroying this occupied berth.</small>':'');
}
function applyCarrierReview(){
 const v=charterPicker,review=v?.carrierReview;
 if(v?.type!=='carrier-panel'||!review||tab!=='charter'||!carrierOpen||fleetLocked())return;
 delete v.carrierReview;
 if(review.type==='upgrade'){
  const changed=upgradeCarrierStructure(s,v.id,review.max,review.plan);
  if(changed){sound.cue('carrier-upgrade');carrierNote='Upgrade started. Level '+review.plan.level+' will be ready in '+carrierStructureDuration(review.plan.level-review.plan.from)+'.';save();render();}
  else carrierNote='Upgrade quote changed. Review the new total.';
  drawCharterPicker();charterPickerDialog.querySelector('h2')?.focus();return;
 }
 const refund=destroyCarrierStructure(s,v.id,review.plan);
 if(!refund){drawCharterPicker();return;}
 sound.cue('carrier-salvage');carrierNote='Structure salvaged for '+money(refund)+'.';
 save();closeEditor();render();app.querySelector('[data-action="carrier-plot"][data-val="'+v.id+'"]')?.focus({preventScroll:true});
}
const commissionRoles=['Starship',...ROLES];
const openCommissionDock=()=>carrierView(s.fleet).plots.some(p=>p.state==='open');
function drawCommissionPlan(view){
 const slots=commissionRoles.map((role,i)=>{
  const options=charterOptions({type:'commission',slot:role});
  const picked=options.find(c=>c.id===commissionDraft[role]);
  if(!picked){delete commissionDraft[role];delete commissionGear[role];}
  return '<button type="button" class="commission-slot" data-action="commission-slot" data-val="'+i+'" aria-label="'+role+' slot'+(picked?', '+picked.name:', '+options.length+' available')+'">'+
   (picked?'<span class="commission-tile-art">'+charterFateFace(picked)+'</span>':'<span class="commission-plus" aria-hidden="true">+</span>')+
   '<strong>'+role+'</strong><small>'+(picked?'<span class="fate-title fate-title-charter">'+picked.name+'</span> · Lv '+picked.lv:options.length+' available · '+(i<2?'Required':'Optional'))+'</small></button>';
 }).join('');
 const dock=openCommissionDock(),locked=fleetLocked();
 const reason=!dock?'No empty Carrier dock. Install a Starship Dock on an open Carrier plot to add a berth.':
  locked?'Travel or combat is active. Finish the current leg before commissioning.':
  !commissionDraft.Starship||!commissionDraft.Pilot?'Choose a starship and pilot. The other crew slots are optional.':'Ready to commission.';
 const ready=dock&&!locked&&commissionDraft.Starship&&commissionDraft.Pilot;
 charterPickerDialog.innerHTML='<div class="dialog-top"><h2 id="charter-picker-title" tabindex="-1">Commission Starship</h2>'+button('Close','charter-picker-close')+'</div>'+
  '<div class="commission-slots" role="group" aria-label="Starship and crew slots">'+slots+'</div>'+
  '<p class="muted">Commissioning permanently assigns the chosen crew. Fitted ship parts also stay with the ship. Crew gear remains swappable.</p>'+
  (commissionAuto?'<small role="status">Best available hull and crew selected. Extra slots, parts, and gear will be fitted on confirmation.</small>':'')+
  button('Auto Fill Commission','auto-fill-commission','','wide',!dock||locked)+
  '<p class="muted" role="status">'+reason+'</p>'+
  button('Confirm commission','commission-confirm','','primary wide',!ready);
}
function openCommissionPlan(opener){
 if(tab!=='charter'||!fleetOpen||fleetLocked())return;
 charterPicker={type:'commission-plan',id:0,opener,page:0};
 drawCharterPicker();
 if(!charterPickerDialog.open){charterPickerDialog.showModal();document.documentElement.classList.add('fate-modal-open');}
 charterPickerDialog.scrollTop=0;charterPickerDialog.querySelector('h2')?.focus();
}
function drawCharterPicker(){
 const view=charterPicker;
 if(view.type==='orders')return drawShipOrders(view);
 if(view.type==='starship-viewer')return drawStarshipViewer(view);
 if(view.type==='ship-retirement')return drawShipRetirement(view);
 if(view.type==='loadout-upgrade')return drawLoadoutMax(view);
 if(view.type==='commission-plan')return drawCommissionPlan(view);
 if(view.type==='loadout'||view.type==='fitted')return drawLoadoutEditor(view);
 if(view.type==='carrier-panel')return drawCarrierStructure(view);
 const choices=charterOptions(view);
 const groups=groupFateChoices(choices,c=>c.key),group=groups.find(g=>g.key===view.group);
 const paging=choicePage(group?group.copies:groups,group?view.copyPage:view.page);
 if(group)view.copyPage=paging.page;else view.page=paging.page;
 const card=choices.find(c=>c.id===view.review);
 const heading='<div class="dialog-top"><h2 id="charter-picker-title" tabindex="-1">'+
  (card?'<span class="fate-title fate-title-charter">'+card.name+'</span>':group?'Choose '+group.lead.name+' copy':view.type==='inventory'?'Unassigned cards':view.type==='commission'?'Choose '+view.slot:view.type==='structure'?'Choose a structure':view.type==='crew'?'Choose a crew member':(view.type==='crew-gear-draft'||view.slot&&!String(view.slot).startsWith('part:'))?'Choose crew gear':'Choose a ship part')+
  '</h2>'+button(card||group||view.editor||view.type==='commission'||view.type==='crew-gear-draft'?'Back':'Close',card||group||view.editor||view.type==='commission'||view.type==='crew-gear-draft'?'charter-picker-back':'charter-picker-close')+'</div>';
 if(card){
  const preview=charterChangePreview(view,card);
  if(preview){charterPickerDialog.innerHTML=preview;return;}
  const mode=view.type==='commission'?'Select':view.type==='structure'?'Install':view.type==='crew'?'Assign':'Equip';
  const fitting=card.kind==='crew'&&['crew','commission'].includes(view.type);
  const summary=fitting?{...card,gearSlots:(view.gearDraft??[]).map(id=>fleetCard(s.fleet,id))}:card;
  charterPickerDialog.innerHTML=heading+charterFateSummary(card)+(card.kind==='crew'?charterCrewSlots(summary,fitting?view:null,fitting):'')+
   (fitting?'<small class="muted">Gear is fitted when '+(view.type==='commission'?'you commission the ship.':'you assign this crew member.')+'</small>':'')+
   charterEditControls(card)+(view.type==='inventory'&&fleetSaleValue(s.fleet,card.id,s.marketSales)?
    button('Sell · '+money(fleetSaleValue(s.fleet,card.id,s.marketSales)),'fleet-sale-review',card.id,'wide',fleetLocked()):'')+
   (view.type==='inventory'?'':button(mode,'charter-picker-confirm',card.id,'primary wide'));return;
 }
 const selected=view.type==='commission'?commissionDraft[view.slot]:null;
 charterPickerDialog.innerHTML=heading+(view.saleNotice?'<p role="status">'+escapeOnline(view.saleNotice)+'</p>':'')+(paging.cards.length?
  (group?'<p class="muted">Highest level first, then oldest copy.</p>':'')+'<div class="card-picker-grid">'+paging.cards.map(entry=>{
   const c=group?entry:entry.lead,multi=!group&&entry.count>1;
   const label=multi?'Choose '+entry.count+' copies of '+c.name:'Review '+c.name+' · #'+c.id;
   return '<button type="button" class="charter-choice-tile" aria-label="'+label+'"'+(selected===c.id?' aria-pressed="true"':'')+
    ' data-action="'+(multi?'charter-picker-group':'charter-picker-review')+'" data-val="'+c.id+'">'+
    '<span class="charter-choice-art">'+charterFateFace(c)+'</span><strong class="fate-title fate-title-charter">'+c.name+'</strong><small class="fate-meta fate-meta-charter">Lv '+c.lv+(multi?' · ×'+entry.count:' · #'+c.id)+'</small>'+'</button>';
  }).join('')+'</div>'+selectionPager(paging,'charter-picker-page'):
  '<p>No available cards for this slot.</p>')+
  (!group&&removableCharterChoice(view)?button(view.type==='commission'?'Clear selection':'Unequip current','charter-picker-clear',0,'wide'):'');

}
function applyCharterChoice(cardId){
 const v=charterPicker;
 if(!v||v.type==='inventory'||tab!=='charter'||fleetLocked()||(cardId!==null?!charterOptions(v).some(c=>c.id===cardId):!removableCharterChoice(v)))return;
 if(v.type==='crew-gear-draft'){
  const parent=v.parent,arr=(parent.gearDraft??[]).slice();
  while(arr.length<v.slot)arr.push(null);
  arr[v.slot]=cardId;while(arr.length&&arr.at(-1)==null)arr.pop();
  parent.gearDraft=arr;charterPicker=parent;sound.cue('claim');drawCharterPicker();
  charterPickerDialog.scrollTop=0;charterPickerDialog.querySelector('h2')?.focus();return;
 }
 if(v.type==='commission'){
  if(cardId===null){delete commissionDraft[v.slot];delete commissionGear[v.slot];}
  else{commissionDraft[v.slot]=cardId;commissionGear[v.slot]=v.gearDraft??[];}
  sound.cue('claim');return openCommissionPlan(v.opener);
 }else if(v.type==='structure'){
  const now=Date.now();
  if(!carrierOpen||!beginCarrierInstallation(s.fleet,v.id,cardId,now))return;
  const instant=instantBuildsActive();
  if(instant){s.fleet.carrier.installations[v.id].readyAt=now;settleCarrierInstallations(s.fleet,now);}
  carrierNote=instant?'Structure installed instantly.':'Installation started · 60 seconds.';
  sound.cue('carrier-install');save();render();
  charterPicker={...v,type:'carrier-panel',review:null,opener:app.querySelector('[data-action="carrier-plot"][data-val="'+v.id+'"]')};
  return drawCharterPicker();
 }else{
  const changed=v.type==='gear'?fitCharterSlot(v.id,v.slot,cardId):setShipCrew(s.fleet,v.id,v.slot,cardId,Date.now(),v.gearDraft??[]);
  if(!changed)return;
  fleetNote=v.type==='crew'?'Crew member assigned.':'Starship loadout updated.';
 }
 if(v.editor){
  if(v.parentToken)charterPicker=editorState(v,'fitted',{token:v.parentToken});
  sound.cue('claim');return refreshEditor(!v.parentToken);
 }
 if(v.type!=='commission')save();
 sound.cue('claim');charterPickerDialog.close();render();
 const next=[...app.querySelectorAll('[data-action="open-charter-picker"]')].find(x=>x.dataset.picker===v.type&&Number(x.dataset.val)===v.id&&x.dataset.slot===v.slot);
 (next??app.querySelector('.charter-tabs [aria-pressed="true"]'))?.focus({preventScroll:true});
}
charterPickerDialog.addEventListener('input',e=>{if(charterPicker?.sale)updateEquipmentQuote(charterPickerDialog,charterPicker.sale,e.target,fleetLocked());});
charterPickerDialog.addEventListener('click',e=>{
 if(e.target===charterPickerDialog)return closeEditor();
 const btn=e.target.closest('button[data-action]'),v=charterPicker;if(!btn||!v||btn.disabled)return;
 const action=btn.dataset.action,id=Number(btn.dataset.val);
 if(action==='open-time-skip')return openTimeSkip(btn);
 if(action==='charter-picker-close')return closeEditor();
 if(action==='charter-picker-back')return backCharterPicker();
 if(v.type==='orders')return handleShipOrder(v,btn);
 if(v.type==='starship-viewer'){
  const ship=editorShip(v.id),card=ship&&[ship.hull,...ship.parts,...ship.crew.flatMap(c=>[c,...c.gearSlots])].find(c=>c?.id===id);
  if(action==='inspect-fleet-card'&&card&&!charterCardDialog.open)showCharterCardDetails(card,btn);
  return;
 }
 if(v.type==='loadout'&&action==='preview-loadout-upgrade'&&v.id===id)return openLoadoutUpgrade(id,btn,v);
 if(v.type==='ship-retirement'&&action==='confirm-ship-retirement'&&id===v.id&&editAllowed(id)){
  const result=retireStarship(s,v.quote);
  if(!result){
   const latest=shipRetirementQuote(s,id);if(!latest)return closeEditor();
   v.quote=latest;v.error='The payout changed. Review the new total before confirming.';drawCharterPicker();return;
  }
  expandedFleetHull=null;fleetNote=escapeOnline(result.callSign)+' retired · +'+money(result.total)+'.';
  save();sound.cue('claim');charterPickerDialog.close();render();app.querySelector('#hangar-title')?.focus({preventScroll:true});return;
 }
 if(v.type==='loadout-upgrade'&&action==='confirm-loadout-upgrade'&&v.id===id){
  if(!editAllowed(id))return closeEditor();
  const q=v.quote;
  if(applyMaxLoadoutUpgrade(s,q)){
   const levels=q.rows.reduce((total,row)=>total+row.to-row.from,0);
   fleetNote='Upgraded '+q.rows.length+' '+(q.rows.length===1?'card':'cards')+' by '+levels+' total '+(levels===1?'level':'levels')+'. Spent '+money(q.cost)+'.';
   save();sound.cue('upgrade');render();return backCharterPicker();
  }
  const latest=maxLoadoutUpgradeQuote(s,id);if(!latest)return closeEditor();
  v.quote=latest;v.error='Your available Units or loadout changed. Review the new total before confirming.';drawCharterPicker();return;
 }
 if(v.type==='loadout'&&editAllowed(v.id)&&['auto-fill-ship-dialog','cancel-ship-fill','confirm-ship-fill'].includes(action)){
  if(action==='auto-fill-ship-dialog'){
   const report=autoFillStarship({fleet:structuredClone(s.fleet)},v.id);
   if(report.changed)v.fillReview=report;else v.fillNotice=starshipFillMessage(report);
  }else{
   if(action==='confirm-ship-fill'&&v.fillReview)v.fillNotice=applyStarshipAutoFill(v.id);
   delete v.fillReview;
  }
  drawCharterPicker();charterPickerDialog.querySelector('[data-action="'+(v.fillReview?'confirm-ship-fill':'auto-fill-ship-dialog')+'"]')?.focus({preventScroll:true});return;
 }
 if(v.type==='commission-plan'&&action==='auto-fill-commission'&&tab==='charter'&&fleetOpen&&!fleetLocked()&&openCommissionDock()){
  const now=Date.now(),score=c=>charterAutoScore(c,s.fleet,now);
  for(const role of commissionRoles){
   const available=charterOptions({type:'commission',slot:role});
   available.sort((a,b)=>score(b)-score(a)||a.id-b.id);
   if(!available.length)continue;
   if(commissionDraft[role]!==available[0].id)delete commissionGear[role];
   commissionDraft[role]=available[0].id;
  }
  commissionAuto=true;drawCharterPicker();return;
 }
 if(v.type==='commission-plan'&&action==='commission-slot'&&commissionRoles[id]){
  if(fleetLocked())return;
  charterPicker={type:'commission',id:0,slot:commissionRoles[id],opener:v.opener,page:0,review:null};
  drawCharterPicker();charterPickerDialog.scrollTop=0;charterPickerDialog.querySelector('h2')?.focus();return;
 }
 if(v.type==='commission-plan'&&action==='commission-confirm'){
  if(tab!=='charter'||!fleetOpen||fleetLocked()||!openCommissionDock())return;
  const hull=commissionDraft.Starship,crew=ROLES.map(role=>commissionDraft[role]).filter(Boolean);
  const gearByCrew=Object.fromEntries(ROLES.filter(role=>commissionDraft[role]).map(role=>[commissionDraft[role],commissionGear[role]??[]]));
  if(!commissionShip(s.fleet,hull,crew,s.accountName,gearByCrew)){
   const available=new Set(fleetView(s.fleet).available.map(c=>c.id));
   for(const role of ROLES)if(commissionGear[role])commissionGear[role]=commissionGear[role].map(gear=>available.has(gear)?gear:null);
   drawCharterPicker();
   charterPickerDialog.querySelector('.commission-slots')?.insertAdjacentHTML('afterend','<p role="status">A selected card was no longer available. Review the loadout and try again.</p>');return;
  }
  const fill=commissionAuto?autoFillStarship(s,hull):null;
  commissionDraft={};commissionGear={};commissionAuto=false;fleetPageIndex=Math.floor((s.fleet.ships.length-1)/FLEET_PAGE_SIZE);
  fleetNote=s.fleet.ships.at(-1).callSign+' commissioned at the Carrier.'+(fill?.changed?' '+starshipFillMessage(fill):'');save();sound.cue('claim');charterPickerDialog.close();render();
  app.querySelector('[data-action="open-commission"]')?.focus({preventScroll:true});return;
 }
 if(v.type==='carrier-panel'){
  if(action==='carrier-structure-upgrade'){
   const max=id===2?UPGRADE_BATCH:id===1,plan=carrierUpgradePlan(s,v.id,max);
   if(plan&&plan.level>plan.from){v.carrierReview={type:'upgrade',max,plan};sound.cue('carrier-open');}
  }
  if(action==='carrier-structure-destroy'){
   const plan=carrierSalvagePlan(s.fleet,v.id);
   if(plan?.canDestroy){v.carrierReview={type:'destroy',plan};sound.cue('carrier-open');}
  }
  if(action==='carrier-structure-confirm')return applyCarrierReview();
  if(action==='structure-crew'){
   const token=btn.dataset.token;
   if(fleetLocked()||!editorShip(id)||s.fleet.orders[id]||s.fleet.activeHull===id)return;
   fleetOpen=true;carrierOpen=false;colonyOpen=false;render();
   charterPicker={id,type:'fitted',token,editor:true,page:0,opener:null,review:null};
   drawCharterPicker();return;
  }
  if(action==='structure-commission'){
   fleetOpen=true;carrierOpen=false;colonyOpen=false;go('charter');return openCommissionPlan(app.querySelector('[data-action="open-commission"]'));
  }
  if(action==='structure-recall'&&recallStarship(s,id)){
   carrierNote='Starship returned to the Carrier.';sound.cue('carrier-ready');save();render();
  }
 }
 if(action==='stage-crew-gear'&&['commission','crew'].includes(v.type)){
  const card=charterOptions(v).find(c=>c.id===v.review);
  if(!fleetLocked()&&Number.isInteger(id)&&id>=0&&id<crewGearSlotCount(card)){
   charterPicker={type:'crew-gear-draft',id:v.id,slot:id,parent:v,page:0,opener:v.opener};
   drawCharterPicker();charterPickerDialog.scrollTop=0;charterPickerDialog.querySelector('h2')?.focus();
  }
  return;
 }
 if(action==='fleet-loadout-slot'&&editAllowed(v.id)){
  const token=btn.dataset.token,info=loadoutSlot(editorShip(v.id),token);if(!info)return;
  charterPicker=editorState(v,info.card?'fitted':info.type,{slot:info.slot,token,parentToken:v.type==='fitted'?v.token:undefined});
 }
 if(v.type==='fitted'&&editAllowed(v.id)){
  const info=fittedInfo(v),card=info?.card;
  if(action==='fleet-lay-to-rest'&&card?.id===id&&card.condition==='dead'){
   if(!v.rest){v.rest=true;drawCharterPicker();return;}
   if(layCrewToRest(s.fleet,v.id,id)){grant(s,0,LAY_TO_REST_XP);fleetNote=card.name+' was laid to rest.';sound.cue('claim');return refreshEditor(true);}
   return;
  }
  if(action==='fleet-replace-card'&&info?.type)charterPicker=editorState(v,info.type,{slot:info.slot,token:v.token,parentToken:v.parentToken});
  if(action==='fleet-remove-card'&&card?.id===id&&info.type){
   const changed=info.type==='gear'?fitCharterSlot(v.id,info.slot,null):setShipCrew(s.fleet,v.id,info.slot,null);
   if(changed){if(v.parentToken)charterPicker=editorState(v,'fitted',{token:v.parentToken});sound.cue('claim');return refreshEditor(!v.parentToken);}
  }
 }
 if(['inventory','fitted'].includes(v.type)&&(['fleet-sale-review','fleet-sale-all','fleet-sale-confirm'].includes(action)||Object.hasOwn(fateSaleSteps,action))){
  const saleAnchor=v.type==='inventory'?v.review:editAllowed(v.id)?fittedInfo(v)?.card?.id:null;
  if(!fleetLocked()&&id===saleAnchor){
   if(action==='fleet-sale-review')v.sale=equipmentSaleDraft(id,fleetEquipmentSaleStack(s.fleet,id,s.marketSales));
   else if(v.sale?.id===id&&Object.hasOwn(fateSaleSteps,action))return stepFateSale(v.sale,action,drawCharterPicker,charterPickerDialog,'fleet-sale-confirm');
   else if(action==='fleet-sale-all'&&v.sale?.stack.length>1){
    selectAllEquipment(charterPickerDialog,v.sale);
    charterPickerDialog.querySelector('[data-action="fleet-sale-confirm"]')?.focus();return;
   }else if(action==='fleet-sale-confirm'&&v.sale?.id===id){
    const quote=equipmentSaleQuote(v.sale.stack,v.sale.count),card=fleetCard(s.fleet,id);delete v.sale;
    if(card&&sellFleetEquipmentBatch(s,id,quote)){
     v.review=null;
     if(v.group&&!charterOptions(v).some(c=>c.key===v.group)){delete v.group;delete v.copyPage;}
     v.saleNotice='Sold '+(quote.rows.length>1?quote.rows.length+' copies of ':'')+card.name+' for '+money(quote.value)+'.';
     sound.cue('claim');return refreshEditor();
    }
    v.review=null;v.saleNotice='Availability or price changed. Review the sale again.';
   }
  }
  drawCharterPicker();charterPickerDialog.querySelector('h2')?.focus({preventScroll:true});return;
 }
 const managed=v.type==='fitted'&&editAllowed(v.id)?fittedInfo(v)?.card:!fleetLocked()?charterOptions(v).find(c=>c.id===v.review):null;
 if(managed&&!fleetLocked()){
  if(action==='toggle-charter-item-favorite'&&managed.id===id){
   if(toggleCharterItemFavorite(s.fleet,managed)===null)return;
   save();render();drawCharterPicker();
   charterPickerDialog.querySelector('[data-action="toggle-charter-item-favorite"]')?.focus({preventScroll:true});return;
  }
  if(action==='fleet-ascend-card'&&managed.id===id)v.ascension=charterAscensionQuote(s,id);
  if(action==='fleet-ascend-confirm'&&managed.id===id&&v.ascension){
   const q=v.ascension;delete v.ascension;
   if(applyCharterAscension(s,q)){sound.cue('upgrade');fleetNote=managed.name+' ascended to '+ascensionTier(q.to)+'.';return refreshEditor();}
  }
  if((action==='fleet-upgrade-card'||action==='fleet-upgrade-max'||action==='fleet-upgrade-ten')&&managed.id===id){
   const quote=charterUpgradeQuote(s,id,action==='fleet-upgrade-ten'?UPGRADE_BATCH:action==='fleet-upgrade-max');
   if(quote&&quote.to>quote.from)v.upgrade=quote;
  }
  if(action==='fleet-upgrade-confirm'&&managed.id===id&&v.upgrade){
   const quote=v.upgrade;delete v.upgrade;
   if(upgradeCharterCard(s,id,quote)){sound.cue('upgrade');return refreshEditor();}
  }
  if(action==='fleet-fuse-review'){
   const limit=id===1?1:Infinity,plan=charterFusePlan(s.fleet,managed.id,limit);
   if(plan.spares.length)v.fuse={limit,lv:plan.level,saleAfter:plan.saleAfter,ids:plan.spares.map(c=>c.id)};
  }
  if(action==='fleet-fuse-confirm'&&managed.id===id&&v.fuse){
   const {limit,ids,lv,saleAfter}=v.fuse;delete v.fuse;
   const current=charterFusePlan(s.fleet,id,limit);
   if(current.level===lv&&current.saleAfter===saleAfter&&fuseCharterCard(s.fleet,id,limit,ids)){sound.cue('merge');return refreshEditor();}
  }
 }
 if(action==='charter-picker-page'&&[-1,1].includes(id)){v[v.group?'copyPage':'page']+=id;v.review=null;}
 if(action==='charter-picker-group'){const c=charterOptions(v).find(card=>card.id===id);if(c){v.group=c.key;v.copyPage=0;}}
 if(action==='charter-picker-review'){
  v.review=id;
  if(['commission','crew'].includes(v.type))v.gearDraft=v.type==='commission'&&commissionDraft[v.slot]===id?(commissionGear[v.slot]??[]).slice():[];
 }
 if(action==='charter-picker-confirm')return applyCharterChoice(id);
 if(action==='charter-picker-clear')return applyCharterChoice(null);
 drawCharterPicker();charterPickerDialog.scrollTop=0;charterPickerDialog.querySelector('h2')?.focus();
});
charterPickerDialog.addEventListener('cancel',e=>{
 if(!charterPicker?.destinations&&charterPicker?.type!=='loadout-upgrade'&&charterPicker?.type!=='crew-gear-draft'&&charterPicker?.type!=='commission'&&!charterPicker?.review&&!charterPicker?.group&&!charterPicker?.token&&!charterPicker?.carrierReview&&!charterPicker?.upgrade&&!charterPicker?.ascension&&!charterPicker?.fuse)return;
 e.preventDefault();backCharterPicker();
});
charterPickerDialog.addEventListener('close',()=>{
 document.documentElement.classList.remove('fate-modal-open');
 if(charterPicker?.opener?.isConnected)charterPicker.opener.focus({preventScroll:true});
 charterPicker=null;
});
function fleetVisualCard(card,category,style='',token='',hull=null,count=null){
 const action=token?(hull===null?'fleet-loadout-slot':'manage-fitted-card'):'inspect-fleet-card';
 const title=card?(action==='inspect-fleet-card'?'Inspect ':'Manage ')+card.name+', '+category:'Choose '+category+(count===null?'':' · '+count+' eligible copies');
 const accessory=style==='fleet-crew-gear'||style==='fleet-ship-part';
 const attrs=' data-action="'+action+'" data-token="'+token+'" data-val="'+(hull??card?.id??0)+'" aria-label="'+escapeOnline(title)+'"'+(accessory?' title="'+escapeOnline(title)+'"':'');
 if(accessory)return card||token?'<button type="button" class="fleet-card-mini fleet-accessory '+style+(card?'':' is-empty')+'"'+attrs+'><span class="fleet-mini-art" aria-hidden="true">'+(card?charterFateFace(card):'+')+'</span></button>':'';
 if(!card)return token?'<button type="button" class="fleet-card-mini is-empty '+style+'"'+attrs+'><span class="fleet-mini-art" aria-hidden="true">+</span><span><small>'+category+'</small><strong>Empty'+(count===null?'':' · '+count)+'</strong></span></button>':'';
 return '<button type="button" class="fleet-card-mini '+style+'"'+attrs+'><span class="fleet-mini-art" aria-hidden="true">'+charterFateFace(card)+'</span><span><small class="fate-meta fate-meta-charter">'+category+' · '+(card.condition==='dead'?'DEAD':card.condition==='wounded'?'WOUNDED':'Lv '+card.lv)+'</small><strong class="fate-title fate-title-charter">'+card.name+'</strong></span></button>';
}
const fleetGearRail=gear=>gear?'<div class="fleet-gear-rail" role="group" aria-label="Crew equipment">'+gear+'</div>':'';
const fleetShipAndParts=(ship,parts)=>'<div class="fleet-ship-loadout">'+ship+(parts?
 '<div class="fleet-parts-rail" role="group" aria-label="Ship parts"><small>Ship parts</small>'+parts+'</div>':'')+'</div>';
const starshipFillMessage=result=>result.changed?'Auto Fill updated '+result.crew+' crew, '+result.parts+' ship parts, and '+result.gear+' crew items.':'This ship already has the best available loadout.';
function applyStarshipAutoFill(id){
 const result=autoFillStarship(s,id);
 if(result.changed){save();sound.cue('claim');}
 return starshipFillMessage(result);
}
function starshipViewer({hull,primary,flex,parts},placed){
 const members=[...ROLES.map(role=>['crew:'+role,role,primary[role]]),...flex.map((c,i)=>['flex:'+i,'Extra Crew '+(i+1),c])].flatMap(([token,role,member])=>
  member?['<li>'+placed(member,member.role==='Bandit'?'Bandit · '+role:role,'fleet-crew-main',token)+fleetGearRail(member.gearSlots.map((g,i)=>g?placed(g,'Gear '+(i+1),'fleet-crew-gear','gear:'+member.id+':'+i):'').join(''))+'</li>']:[]
 ).join('');
 return '<section class="starship-card-viewer" aria-label="Starship viewer">'+
  fleetShipAndParts(placed(hull,'Starship','fleet-hull-hero','hull'),parts.map((p,i)=>p?placed(p,'Ship Part '+(i+1),'fleet-ship-part',i===0?'part':'part:'+i):'').join(''))+
  '<ul class="fleet-member-grid fleet-crew-grid" aria-label="Crew and gear">'+members+'</ul></section>';
}
function drawStarshipViewer(view){
 const ship=editorShip(view.id);if(!ship)return closeEditor();
 charterPickerDialog.innerHTML='<div class="dialog-top"><h2 id="charter-picker-title" class="fate-title fate-title-charter" tabindex="-1">'+escapeOnline(ship.callSign??ship.hull.name)+'</h2>'+button('Close','charter-picker-close')+'</div>'+
  starshipViewer(ship,(card,category,style)=>fleetVisualCard(card,category,style));
}
function fleetLoadout(hull,primary,flex,parts,away,locked){
 const stats=voyageStats(s.fleet,hull.id),edit=!away&&!locked;
 const bonuses=Object.entries(VOYAGE_STAT_LABELS).filter(([key])=>stats[key]>0).map(([key,label])=>[label,'+'+wholeStat(stats[key])+'%']);
 return starshipViewer({hull,primary,flex,parts},(card,category,style,token)=>fleetVisualCard(card,category,style,edit?token:'',edit?hull.id:null))+
  charterStatPanel('Voyage bonuses',bonuses)+
  (away?'<small class="muted">Recall this ship to edit its loadout.</small>':
   '<div class="pair">'+button('Edit Loadout','edit-ship-loadout',hull.id,'wide',locked)+button('Review Auto Fill','auto-fill-ship',hull.id,'wide',locked)+'</div>'+
    button('Max Affordable Upgrade · Loadout','preview-loadout-upgrade',hull.id,'wide max-affordable',locked||Boolean(shipRepairUntil(s.fleet,hull.id))));
}
function shipMoraleBadge(log){
 const smiling=log.mood>=3;
 const remaining=log.retireAt?Math.max(0,Math.ceil((log.retireAt-Date.now())/60000)):null;
 const deadline=remaining===null?'':remaining===0?' · Retirement due':' · Retires in '+Math.floor(remaining/60)+'h '+remaining%60+'m';
 const mouth=smiling?'M7 13q3 4 6 0':'M7 15q3-4 6 0';
 return '<small class="fleet-morale-badge" data-fleet-morale="'+log.mood+'"'+(smiling?' data-positive="true"':'')+(remaining!==null?' data-retire-minutes="'+remaining+'" title="Raise morale before the deadline to prevent crew retirement."':'')+'>'+
  '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">'+
  '<circle cx="10" cy="10" r="8.5"/><path d="M7 8h.1m5.8 0h.1 '+mouth+'"/></svg>'+
  '<span><span class="visually-hidden">Morale: </span>'+log.morale+deadline+'</span></small>';
}
function fleetShipCard({hull,primary,flex,parts,callSign}){
 const id=hull.id,status=starshipStatus(s.fleet,id),locked=fleetLocked(),log=shipLogistics(s.fleet,id),expanded=expandedFleetHull===id;
 const title=escapeOnline(callSign??'Ship');
 const hasFavoriteCargo=[...parts,...Object.values(primary),...flex].flatMap(c=>[c,...(c?.gearSlots??[])])
  .some(c=>c&&isFavoriteItem(s.fleet,c.id))||log.battleCargo.some(id=>isFavoriteItem(s,id))||log.cargo.some(c=>isFavoriteItem(s.fleet,c.id)||(c.kind==='consumable'&&isFavoriteConsumable(s.fleet,c.key)));
 return '<article class="fleet-ship-row" data-crew-party="'+Boolean(log.partyUntil)+'" aria-labelledby="ship-title-'+id+'" data-fleet-hull="'+id+'">'+
  '<div class="fleet-ship-header"><h4 class="fleet-ship-heading"><button type="button" class="fleet-ship-toggle" data-action="toggle-fleet-ship" data-val="'+id+'" aria-expanded="'+expanded+'" aria-controls="ship-details-'+id+'">'+
  '<span class="fleet-ship-portrait">'+shipPortrait({hull})+'</span><span class="fleet-ship-identity"><span id="ship-title-'+id+'">'+title+'</span>'+shipActivityMarkup(id,status)+'</span></button></h4>'+shipMoraleBadge(log)+
  '<button type="button" class="fleet-ship-orders" data-action="open-ship-orders" data-val="'+id+'" aria-haspopup="dialog" aria-label="Orders for '+title+'"'+(locked?' disabled':'')+'>Orders</button></div>'+
  '<div id="ship-details-'+id+'" class="fleet-ship-body"'+(expanded?'':' hidden')+'><div class="fleet-row-top"><small class="fate-title fate-title-charter">'+hull.name+'</small>'+
  '<span class="fleet-ship-status" data-ship-state="'+status.state+'">'+statusLine(status)+'</span></div>'+
  (status.galaxy?'<progress max="1" value="'+status.progress+'" aria-label="Passive voyage progress"></progress><small class="fleet-ship-count">'+number(status.explored)+' successful expeditions in this galaxy</small>':'')+
  charterStatPanel('Ship at a glance',Object.entries(charterCardRows(hull)).filter(([name])=>['Hull integrity','Starship damage','Base travel speed'].includes(name)).concat([['Cargo capacity',log.capacity]]))+
  shipCargoPanel(id,log)+
  fleetLoadout(hull,primary,flex,parts,Boolean(status.galaxy),locked||Boolean(log.partyUntil))+
  '<small class="muted">'+number(shipSuccessfulExpeditions(s.fleet,id))+' successful expeditions recorded</small>'+
  '<small class="muted">Expedition Units deposit automatically.</small>'+
  (s.fleet.activeHull===id||s.fleet.orders[id]?'<small class="muted">Return to Carrier before retiring.</small>':
   (hasFavoriteCargo?'<small>Unfavorite items aboard before retiring.</small>':'')+
   button('Retire Starship','review-ship-retirement',id,'wide ship-retire-confirm',locked||!shipRetirementQuote(s,id)))+'</div></article>';
}
function shipCargoPanel(id,log=shipLogistics(s.fleet,id)){
 if(!log)return '';
 const cargo=[...log.cargo,...log.battleCargo.map(copyId=>itemById.get(s.itemInventory.find(c=>c.id===copyId)?.slug)).filter(Boolean)];
 return '<div class="ship-logistics" data-ship-logistics="'+id+'"><div><span>Cargo <strong>'+cargo.length+' / '+log.capacity+'</strong></span></div>'+
  (cargo.length?'<small>'+cargo.map(c=>c.name).join(' · ')+'</small>':'')+
  (s.fleet.orders[id]&&cargo.length>=log.capacity?'<small>Hold full · Unit income continues until recalled.</small>':'')+
  (log.partyUntil?'<small>Maraca party · '+Math.ceil((log.partyUntil-Date.now())/1000)+'s left</small>'+timeSkipButton('party',id,log.partyUntil):'')+timeSkipButton('repair',id,shipRepairUntil(s.fleet,id))+'</div>';
}
function consumableTime(ms){
 const sec=Math.max(0,Math.ceil(ms/1000));
 return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
}
function activeConsumableBonusLabel(active){
 return active+' active '+(active===1?'bonus':'bonuses');
}
function consumableBonusTracker(now=Date.now()){
 const {timed,discounts,banditWin,banditElimination}=packConsumableBonuses(s.fleet,now);
 const active=timed.length+discounts.length;
 const timedRows=timed.map(({label,detail,next,last})=>'<li><span><b>'+escapeOnline(label)+'</b><small>'+escapeOnline(detail)+
  '</small></span><span class="tracker-timer">'+(next<last?'<small>Next expires</small>':'')+'<time>'+consumableTime(next-now)+'</time>'+
  (next<last?'<small>All expire in '+consumableTime(last-now)+'</small>':'')+'</span></li>');
 const discountRows=discounts.map(({label,min,max,count,key})=>'<li><span><b>'+label+'</b><small>'+
  (min===max?min+'%':min+'% to '+max+'%')+' off · '+count+' '+(key==='ship'?(count===1?'ship':'ships'):(count===1?'Fate':'Fates'))+
  '</small></span><span class="tracker-timer"><small>No countdown</small><button type="button" data-discount-kind="'+key+'">'+
  (key==='ship'?'See starships':'See Fates')+'</button></span></li>');
 return '<strong>'+activeConsumableBonusLabel(active)+'</strong>'+
  (banditWin>1?'<p class="tracker-total">Bandit wins: <strong>'+banditWin+'× Units</strong>'+
   (banditElimination>1?' · Bandit eliminations: <strong>'+banditElimination+'× Units</strong>':'')+'</p>':'')+
  (active?'<ul>'+timedRows.concat(discountRows).join('')+'</ul>':'<p class="muted">No boosts active.</p>');
}
function refreshBonusDialog(now=Date.now()){
 const tracker=bonusesDialog.querySelector('[data-bonus-tracker]');
 const markup=consumableBonusTracker(now);
 if(tracker.dataset.markup===markup)return;
 const focused=tracker.contains(document.activeElement)?document.activeElement.dataset.discountKind:null;
 tracker.innerHTML=markup;tracker.dataset.markup=markup;
 if(focused)tracker.querySelector('[data-discount-kind="'+focused+'"]')?.focus({preventScroll:true});
}
function showDiscountTargets(kind){
 const tracker=bonusesDialog.querySelector('[data-bonus-tracker]');
 const target=bonusesDialog.querySelector('[data-discount-targets]');
 const crew=kind==='crew';
 const items=charterDiscountTargets(s.fleet,kind);
 const ships=fleetView(s.fleet).ships;
 target.innerHTML='<button type="button" data-discount-back="'+kind+'">‹ All bonuses</button><h3>Discounted '+(crew?'Fates':'starships')+'</h3>'+
  (items.length?'<ul class="discount-target-list">'+items.map(({card,percent})=>{
   const ship=ships.find(group=>crew?group.crew.some(member=>member.id===card.id):group.hull.id===card.id);
   return '<li><button type="button" data-open-discount="'+card.id+'" data-kind="'+kind+'" aria-haspopup="dialog"><span><strong class="fate-title'+(kind==='god'?'':' fate-title-charter')+'">'+escapeOnline(card.name)+'</strong><small>Lv '+card.lv+
    (ship?.callSign?' · '+escapeOnline(ship.callSign):'')+' · #'+card.id+'</small></span><span class="discount-active">'+percent+'% off <span aria-hidden="true">›</span></span></button></li>';
  }).join('')+'</ul>':'<p class="muted">No active discounts in this category.</p>');
 tracker.hidden=true;target.hidden=false;
 target.querySelector('[data-discount-back]').focus({preventScroll:true});
}
function openDiscountCard(id,kind){
 if(tab!=='consumables'||!bonusesDialog.open||commerceBusy||commerceNeedsReload||charterPickerDialog.open||charterCardDialog.open)return;
 if(!Number.isSafeInteger(id)||id<=0||!['ship','crew'].includes(kind))return;
 const match=charterDiscountTargets(s.fleet,kind).find(row=>row.card.id===id);
 if(!match){showDiscountTargets(kind);return;}
 const {card}=match,{available,ships}=fleetView(s.fleet);
 const shipIndex=ships.findIndex(ship=>kind==='ship'?ship.hull.id===id:ship.crew.some(member=>member.id===id));
 const ship=ships[shipIndex],hull=ship?.hull.id;
 const flex=ship?.flex.findIndex(member=>member?.id===id)??-1;
 const role=ship&&ROLES.find(key=>ship.primary[key]?.id===id);
 const token=kind==='ship'?'hull':flex>=0?'flex:'+flex:role?'crew:'+role:null;
 bonusesDialog.close();
 fleetOpen=true;carrierOpen=false;colonyOpen=false;
 if(ship){fleetPageIndex=Math.floor(shipIndex/FLEET_PAGE_SIZE);expandedFleetHull=hull;}
 go('charter');
 const opener=app.querySelector(ship?'[data-action="toggle-fleet-ship"][data-val="'+hull+'"]':'[data-picker="inventory"]');
 if(fleetLocked()||ship&&(!token||!editAllowed(hull))||!ship&&!available.some(copy=>copy.id===id)){
  const notice=ship&&s.fleet.orders[hull]?'Return this starship to the Carrier before upgrading.':ship&&shipLogistics(s.fleet,hull)?.partyUntil?
   'Upgrade after the crew finishes partying.':fleetLocked()?'Finish the current battle or voyage jump before upgrading.':'This copy isn’t available to upgrade right now.';
  showCharterCardDetails(card,opener,{notice});return;
 }
 charterPicker=ship?{id:hull,type:'fitted',token,editor:true,page:0,opener,review:null}:
  {id:0,type:'inventory',slot:'',page:0,opener,review:id};
 drawCharterPicker();
 charterPickerDialog.showModal();document.documentElement.classList.add('fate-modal-open');
 charterPickerDialog.scrollTop=0;charterPickerDialog.querySelector('h2')?.focus({preventScroll:true});
}
bonusesDialog.addEventListener('click',e=>{
 const selected=e.target.closest('button[data-open-discount]');
 if(selected){openDiscountCard(Number(selected.dataset.openDiscount),selected.dataset.kind);return;}
 const kind=e.target.closest('[data-discount-kind]')?.dataset.discountKind;
 if(kind==='crew'||kind==='ship'){showDiscountTargets(kind);return;}
 const back=e.target.closest('[data-discount-back]')?.dataset.discountBack;
 if(!back)return;
 bonusesDialog.querySelector('[data-discount-targets]').hidden=true;
 const tracker=bonusesDialog.querySelector('[data-bonus-tracker]');
 tracker.hidden=false;refreshBonusDialog();
 (tracker.querySelector('[data-discount-kind="'+back+'"]')??bonusesDialog.querySelector('button')).focus({preventScroll:true});
});
function encounterItemAction(key){
 const fate=encounterCrew(s.fleet,key);if(!fate)return '';
 const bounty=key==='bounty-poster',busy=bounty?normalizeVowrailBounty(s.vowrailBounty,s.fleet):normalizeBlueTwentyOne(s.blueTwentyOne,s.fleet);
 const label=bounty?'Start Vowrail’s bounty · 1 Bounty Poster':'Start Blue’s Twenty-One · 1 Nightclub Stamp';
 return '<div class="consumable-encounter-use"><div class="consumable-encounter-fate">'+bareCharterArt(fate)+'<span><small>Alternative use</small><strong>'+escapeOnline(fate.name)+'</strong></span></div>'+
  button(label,'open-item-encounter','','wide',Boolean(fleetLocked()||busy||!bounty&&blueStakeLimit(s.units)<1))+
  (busy?'<small>Finish or leave the existing encounter first.</small>':'')+'</div>';
}
function showConsumables(){
 const stacks=charterConsumableStacks(s.fleet),now=Date.now();
 const view=consumableSection!=='charter'||!stacks.length?'<p class="muted inventory-empty">No '+(consumableSection==='god'?'God':'Charter')+' consumables in your inventory.</p>':'<div class="grid collection-grid consumable-grid" data-consumable-market-hour="'+inventoryMarketHour(now)+'" aria-label="Owned Charter consumables">'+
  rankedFateChoices(stacks.map(stack=>({...stack,lead:stack.card}))).map(({card,count})=>{const favorite=isFavoriteConsumable(s.fleet,card.key),sellable=!favorite&&charterConsumableSale(card.key,card.finderLevel)>0;return '<div class="card-wrap"><button type="button" class="face-button'+(count>1?' stacked':'')+
   '" data-action="inspect-maraca" data-val="'+card.key+'" aria-haspopup="dialog" aria-label="'+escapeOnline(card.name)+', '+count+' owned"'+(sellable?' aria-describedby="market-'+card.key+'"':'')+'>'+
   charterFateFace(card)+
   (sellable?inventoryMarketArrow(card.key,now):'')+(count>1?'<span class="copy-count">×'+count+'</span>':'')+'</button></div>';}).join('')+'</div>';
 const {timed,discounts}=packConsumableBonuses(s.fleet,Date.now());
 return '<div class="inventory-heading" data-fit-pin><h2>Inventory</h2><button type="button" data-action="inventory-bonuses" aria-haspopup="dialog">'+
  '<span data-bonus-count>'+activeConsumableBonusLabel(timed.length+discounts.length)+'</span> <span aria-hidden="true">›</span></button></div>'+
  '<nav class="fates-page-nav" aria-label="Inventory categories">'+
  ['god','charter'].map(x=>'<button type="button" data-action="consumable-category" data-val="'+x+'" aria-pressed="'+(consumableSection===x)+'">'+(x==='god'?'God':'Charter')+'</button>').join('')+
  '</nav>'+
  (activeVowrailBounty(s)?.source==='item'?button('Resume Vowrail’s bounty','vowrail-open','','wide'):'')+
  (activeBlueTwentyOne(s)?.source==='item'?button('Resume Blue’s Twenty-One','blue21-open','','wide'):'')+view+(maracaNote?'<p role="status">'+maracaNote+'</p>':'');
}
let maracaNote='';
function refreshFleet(paint=true){
 if(commerceBusy||commerceNeedsReload||!s.fleet)return;
 const now=Date.now(),carrier=s.fleet.carrier;
 const receipt=account.signedIn()?constructionPerk.paidAt():null;
 let shortenedColony=false;
 if(receipt!==null){
  for(const job of Object.values(carrier.installations)){
   const ready=constructionReadyWithPurchase(job.readyAt,CARRIER_INSTALL_MS,receipt);
   if(ready<job.readyAt&&ready<=now)job.readyAt=ready;
  }
  for(const planet of s.colonies??[])for(const plot of planet.colonized?planet.plots:[]){
   if(!plot||plot.since!==plot.readyAt)continue;
   const ready=constructionReadyWithPurchase(plot.readyAt,PLANET_BUILD_MS,receipt);
   if(ready<plot.readyAt&&ready<=now){plot.since=ready;delete plot.readyAt;shortenedColony=true;}
  }
 }
 const times=[...new Set([...Object.values(carrier.installations),...Object.values(carrier.structureUpgradeJobs??{}),carrier.expansionJob].filter(j=>j&&j.readyAt<=now).map(j=>j.readyAt))].sort((a,b)=>a-b);
 const parties=settleMaracaParties(s.fleet,now);
 let expanded=false;
 const result={explored:0,units:0,retired:[]},finished=[],upgraded=[],beforeOrders=Object.keys(s.fleet.orders).length,beforeSchedule=JSON.stringify(s.fleet.orders);
 const settleFleetAt=time=>{
  const resultAt=tickFleetExpeditions(s,time,Math.random,{deferRetirementHull:fleetLocked()?s.fleet.activeHull:null});
  result.explored+=resultAt.explored;result.units+=resultAt.units;result.retired.push(...(resultAt.retired??[]));
 };
 for(const time of times){
  settleFleetAt(time);
  finished.push(...settleCarrierInstallations(s.fleet,time));
  upgraded.push(...settleCarrierStructureUpgrades(s.fleet,time));
  if(settleCarrierExpansion(s.fleet,time))expanded=true;
 }
 settleFleetAt(now);
 if(result.retired.length){
  fleetNote=result.retired.map(row=>row.callSign+' · '+row.names.length+' crew retired after 24 hours Distraught.').join(' ');
  if(tab==='charter'&&paint&&!fleetLocked()&&!charterPickerDialog.open)render();
 }
 if(result.retired.length||shortenedColony||result.explored>0||result.units>0||finished.length||upgraded.length||parties.length||expanded||beforeSchedule!==JSON.stringify(s.fleet.orders))save();
 if(beforeOrders!==Object.keys(s.fleet.orders).length&&tab==='charter'&&fleetOpen&&paint&&!fleetLocked()&&!charterPickerDialog.open)render();
 if(!paint)return;
 if(!instantBuildsActive())app.querySelector('[data-instant-build-perk]')?.remove();
 refreshTimeSkipButtons(now);
 for(const [selector,getOdds] of [['[data-charter-odds]',charterPackOdds],['[data-charter-rarity-odds]',charterPackRarityOdds]]){
  const nodes=packOddsDialog.querySelectorAll(selector);
  if(nodes.length)getOdds(s.fleet,now).forEach(({chance},i)=>{
   if(nodes[i])nodes[i].textContent=formatCharterChance(chance,getOdds===charterPackRarityOdds?3:2);
  });
 }
 const countLabel=app.querySelector('[data-bonus-count]');
 if(countLabel){
  const {timed,discounts}=packConsumableBonuses(s.fleet,now);
  const label=activeConsumableBonusLabel(timed.length+discounts.length);
  if(countLabel.textContent!==label)countLabel.textContent=label;
 }
 if(bonusesDialog.open&&!bonusesDialog.querySelector('[data-bonus-tracker]').hidden)refreshBonusDialog(now);
 if(tab==='charter'&&colonyOpen){
  const construction=[...app.querySelectorAll('[data-colony-ready]')];
  if(shortenedColony||construction.some(node=>Number(node.dataset.colonyReady)<=now)){
   colonyNotice='Planetary construction complete. The structure is online.';sound.cue('carrier-ready');render();
  }else for(const timer of construction)timer.textContent=colonyBuildTime(Number(timer.dataset.colonyReady));
  const collect=app.querySelector('[data-action="colony-collect"]');
  if(collect){const income=colonyYield(s,now);collect.textContent='Collect '+colonyIncomeText(income);collect.disabled=!(income.units||income.xp||income.standard);}
 }
 if(parties.length){
  maracaNote='Party complete. Living crew gained their party levels.';
  fleetNote=maracaNote;sound.cue('carrier-ready');
  if((tab==='consumables'||(tab==='charter'&&fleetOpen))&&!charterPickerDialog.open)render();
 }
 for(const timer of app.querySelectorAll('[data-party-hull]')){
  const id=Number(timer.dataset.partyHull),until=shipLogistics(s.fleet,id,now)?.partyUntil;
  if(until)timer.textContent=(editorShip(id)?.callSign??'Ship')+' · Crew party · '+Math.ceil((until-now)/1000)+'s left';
 }
 if(tab==='charter'&&carrierOpen){
  if(expanded){
   carrierExpansionReview=null;carrierNote='Carrier upgrade complete. Three new plots are ready.';
   sound.play('carrier-ready');render();
  }
  const expansion=carrierExpansionQuote(s.fleet);
  const expansionClock=app.querySelector('[data-expansion-countdown]');
  if(expansionClock&&expansion.job)expansionClock.textContent=carrierExpansionClock(expansion.job.readyAt,now);
  const expansionMeter=app.querySelector('[data-expansion-meter]');
  if(expansionMeter&&expansion.job)expansionMeter.value=Math.max(0,Math.min(CARRIER_EXPANSION_MS,now-expansion.job.startedAt));
  const expansionButton=app.querySelector('[data-action="review-carrier-expansion"],[data-action="start-carrier-expansion"]');
  if(expansionButton)expansionButton.disabled=expansion.cost===null||s.units<expansion.cost||fleetLocked();
  if(finished.length||upgraded.length){
   const notes=[finished.length?(finished.length===1?'Structure installed.':finished.length+' structures installed.'):'',
    upgraded.length?(upgraded.length===1?'Structure upgrade complete.':upgraded.length+' structure upgrades complete.'):''];
   carrierNote=notes.filter(Boolean).join(' ');
   sound.play('carrier-ready');render();
   if(charterPicker?.type==='carrier-panel'&&[...finished,...upgraded].includes(charterPicker.id)){
    charterPicker.opener=app.querySelector('[data-action="carrier-plot"][data-val="'+charterPicker.id+'"]');
    drawCharterPicker();
   }
  }
  for(const timer of document.querySelectorAll('[data-structure-ready]'))timer.textContent=carrierStructureClock(Number(timer.dataset.structureReady),now);
  for(const meter of document.querySelectorAll('[data-structure-progress]'))meter.value=Math.max(0,Math.min(meter.max,meter.max+now-Number(meter.dataset.structureProgress)));
  for(const timer of document.querySelectorAll('[data-carrier-ready]'))timer.textContent=installSeconds(Number(timer.dataset.carrierReady))+'s';
  for(const meter of document.querySelectorAll('[data-carrier-progress]'))meter.value=Math.max(0,commonInstallSeconds-installSeconds(Number(meter.dataset.carrierProgress)));
 }
 if(result.explored>0||result.units>0){
  const units=app.querySelector('.money strong'),xp=app.querySelector('.xp'),level=app.querySelector('.player-level');
  if(units)units.textContent=money(s.units);
  if(xp)xp.value=s.xp;
  if(level)level.textContent='Level '+s.level;
 }
 if(tab!=='charter')return;
 const chartControls=app.querySelector('.charter-destination[data-fleet-ready]');
 if(chartControls&&chartControls.dataset.fleetReady!==String(fleetReady())&&!warp&&!terminalDialog.open&&!banditDialog.open)render();
 for(const row of app.querySelectorAll('[data-fleet-hull]')){
  const id=Number(row.dataset.fleetHull),orderButton=row.querySelector('[data-action="open-ship-orders"]');
  if(orderButton)orderButton.disabled=fleetLocked();
  const log=shipLogistics(s.fleet,id,now),panel=row.querySelector('[data-ship-logistics]'),claim=row.querySelector('[data-action="claim-ship-units"]');
  const morale=row.querySelector('[data-fleet-morale]');
  if(log&&morale&&(Number(morale.dataset.fleetMorale)!==log.mood||(log.retireAt?String(Math.max(0,Math.ceil((log.retireAt-now)/60000))):undefined)!==morale.dataset.retireMinutes))morale.outerHTML=shipMoraleBadge(log);
  const partying=String(Boolean(log?.partyUntil));
  if(row.dataset.crewParty!==partying)row.dataset.crewParty=partying;
  if(log&&panel){const next=shipCargoPanel(id,log);if(panel.outerHTML!==next)panel.outerHTML=next;}
  if(log&&claim){claim.disabled=!log.pendingUnits;claim.textContent='Claim Units · '+money(log.pendingUnits);}

 }
 for(const row of app.querySelectorAll('[data-fleet-hull]')){
  const id=Number(row.dataset.fleetHull),status=starshipStatus(s.fleet,id,now);
  paintShipActivity(row,id,status);
  const label=row.querySelector('.fleet-ship-status'),progress=row.querySelector('progress'),count=row.querySelector('.fleet-ship-count');
  const str=statusLine(status);
  if(label&&label.textContent!==str){label.textContent=str;label.dataset.shipState=status.state;}
  if(progress)progress.value=status.progress;
  if(count){const txt=number(status.explored)+' successful expeditions in this galaxy';if(count.textContent!==txt)count.textContent=txt;}
 }
 if(charterPickerDialog.open&&charterPicker?.type==='orders'){
  const id=charterPicker.id, status=starshipStatus(s.fleet,id,now);
  paintShipActivity(charterPickerDialog,id,status);
  const detail=charterPickerDialog.querySelector('[data-orders-status]');
  if(detail&&detail.textContent!==statusLine(status))detail.textContent=statusLine(status);
 }
 const all=app.querySelector('[data-action="claim-all-fleet-units"]');
 if(all){const units=fleetClaimable(s.fleet);all.disabled=!units;all.textContent='Claim All Units · '+money(units);}
 if(result.explored>0){
  const fleet=app.querySelector('#fleet-explored');if(fleet)fleet.textContent=number(fleetExplored(s,s.galaxy));
  const combined=app.querySelector('#galaxy-explored');if(combined)combined.textContent=number(totalGalaxyExplored(s,s.galaxy));
  for(const tag of app.querySelectorAll('[data-galaxy-total]'))tag.textContent=number(totalGalaxyExplored(s,tag.dataset.galaxyTotal))+' explored';
 }
}
function showFleet(){
 const {available,ships}=fleetView(s.fleet);
 const page=fleetPage(ships,fleetPageIndex);fleetPageIndex=page.index;
 const pagers=page.pages>1?'<nav class="fleet-pagination" aria-label="Fleet pages">'+
  button('‹ Previous','fleet-page',-1,'',page.index===0)+'<span>Page '+(page.index+1)+' / '+page.pages+'</span>'+
  button('Next ›','fleet-page',1,'',page.index>=page.pages-1)+'</nav>':'';
 const fleetList='<div class="fleet-page-heading"><h3 id="fleet-ships-heading" tabindex="-1">Commissioned starships</h3>'+
  (page.total?'<small>'+number(page.start+1)+'–'+number(page.end)+' of '+number(page.total)+'</small>':'')+'</div>'+
  (page.total?'<div class="fleet-ship-list">'+page.ships.map(ship=>fleetShipCard(ship,available)).join('')+'</div>'+pagers:
   '<small>No ships commissioned yet.</small>');
 return '<section class="box hangar" aria-labelledby="hangar-title"><small class="eyebrow">Charter / Fleet</small><h2 id="hangar-title">Fleet</h2>'+
  (fleetNote?'<p role="status">'+fleetNote+'</p>':'')+
  '<small class="muted">Commanded ships earn 40× their former base Units. Your 60% share deposits directly into your balance, even while away (up to 24 hours). Recall to unload full holds; repairs resume automatically. Crew retirement still applies.</small>'+
  button('Commission Starship','open-commission','','wide',fleetLocked())+fleetList+
  charterChoiceButton('Unassigned cards · '+available.length,'inventory',0,'','wide')+
  button('Charter packs','charter-packs','','wide')+'</section>';
}
const shipPortrait=ship=>'<span class="charter-hull-thumbnail">'+charterFateFace(ship.hull)+'</span>';
let carrierExpansionReview=null;
const carrierExpansionClock=(readyAt,now=Date.now())=>new Date(Math.min(3600,Math.max(0,Math.ceil((readyAt-now)/1000)))*1000).toISOString().slice(11,19);
function carrierExpansionPanel({job,tier,plots,cost}){
 const heading='<section class="box carrier-expansion"><h3>Carrier Upgrade</h3><p>Tier '+tier+' · '+plots+' plots</p>';
 if(job)return heading+'<p>Upgrading to Tier '+job.to+' · <strong data-expansion-countdown>'+carrierExpansionClock(job.readyAt)+'</strong> left</p>'+
  '<progress data-expansion-meter aria-label="Carrier upgrade progress" max="'+CARRIER_EXPANSION_MS+'" value="'+Math.max(0,Math.min(CARRIER_EXPANSION_MS,Date.now()-job.startedAt))+'"></progress>'+
  '<p class="muted">Three new plots unlock when the upgrade completes.</p>'+timeSkipButton('expansion',0,job.readyAt)+'</section>';
 if(cost===null)return heading+'<p class="muted">Maximum upgrade tier reached.</p></section>';
 const reviewing=carrierExpansionReview?.tier===tier&&carrierExpansionReview.cost===cost,disabled=fleetLocked()||s.units<cost;
 return heading+'<p>+3 plots · 1 hour · '+money(cost)+'</p>'+
  (reviewing?button('Confirm · '+money(cost),'start-carrier-expansion','','primary wide',disabled)+button('Cancel','cancel-carrier-expansion','','wide'):
   button('Upgrade Carrier','review-carrier-expansion','','wide',disabled))+'</section>';
}
function showCarrier(){
 const carrier=carrierView(s.fleet),plot=carrier.plots[selectedPlot],structures=fleetView(s.fleet).available.filter(c=>c.kind==='structure');
 const nextLevel=carrier.level<CARRIER_MAX_LEVEL?carrier.level*10:null;
 const memorial=memorialFates(s.fleet).filter(c=>c.reason!=='Retired'),retired=memorialFates(s.fleet).filter(c=>c.reason==='Retired');
 const retiredRecords=retired.length?'<details class="box carrier-memorial"><summary>Retired crew · '+retired.length+'</summary><ul class="fleet-member-grid" aria-label="Retired crew">'+retired.map(c=>'<li class="fleet-card-mini"><span class="fleet-mini-art">'+charterFateFace(c)+'</span><span><small>Retired · Lv '+c.lv+'</small><strong class="fate-title fate-title-charter">'+c.name+'</strong></span></li>').join('')+'</ul></details>':'';
 const rest='<details class="box carrier-memorial"><summary>Rest in Peace · '+memorial.length+'</summary>'+
  (memorial.length?'<ul class="fleet-member-grid" aria-label="Lost ships, crew, and items">'+memorial.map(c=>
   '<li class="fleet-card-mini"><span class="fleet-mini-art">'+(c.kind==='god-item'?itemFace({slug:c.key,r:c.r,lv:c.lv}):charterFateFace(c))+'</span><span><small>'+c.reason+' · Lv '+c.lv+'</small><strong'+(c.kind==='god-item'?'':' class="fate-title fate-title-charter"')+'>'+c.name+'</strong></span></li>').join('')+'</ul>':
   '<p class="muted">No Fates lost.</p>')+'</details>'+retiredRecords;
 const tiles=carrier.plots.map(p=>{
  const structure=p.installing??p.structure??(p.dock?carrierStructure(s.fleet,p.index):null);
  const structureFace=structure?'<span class="charter-plot-card" aria-hidden="true">'+charterFateFace(structure)+'</span>':'';
  const name=structure?.name??'Empty plot',shipName=p.ship?.hull.name??'',callSign=p.ship?.callSign??'';
  const berth=p.state==='reserved'?'Away':p.state==='docked'?'Docked':p.state==='open'?'Open berth':'';
  const status=p.job?'Installing':p.upgradeJob?'Upgrading':berth;
  return '<button type="button" class="carrier-plot" data-action="carrier-plot" data-val="'+p.index+'" data-plot-state="'+p.state+'" aria-pressed="'+(p.index===selectedPlot)+'" aria-label="'+escapeOnline(['Plot '+(p.index+1),name,status,shipName,callSign&&callSign!==shipName?callSign:''].filter(Boolean).join(' · '))+'">'+
   '<small class="carrier-plot-index">Plot '+(p.index+1)+'</small>'+(structureFace||'<span aria-hidden="true" class="dock-glyph">+</span>')+
   '<strong class="carrier-plot-name">'+escapeOnline(name)+'</strong>'+
   (p.ship?'<span class="carrier-plot-ship"><span class="carrier-plot-ship-art" aria-hidden="true">'+shipPortrait(p.ship)+'</span><span><strong>'+escapeOnline(shipName)+'</strong><small>'+escapeOnline([callSign&&callSign!==shipName?callSign:'',berth].filter(Boolean).join(' · '))+'</small></span></span>':berth?'<small class="carrier-plot-status">'+berth+'</small>':'')+
   (p.job?'<small class="carrier-plot-timer">Installing · '+installCountdown(p.job.readyAt)+'</small>':p.upgradeJob?'<small class="carrier-plot-timer">Lv '+p.upgradeJob.to+' in '+carrierStructureCountdown(p.upgradeJob)+'</small>':'')+'</button>';
 }).join('');
 const detail=plot?.state==='empty'?'<section class="box carrier-plot-details" aria-label="Install on plot"><h3>Plot '+(plot.index+1)+'</h3><p>Pull a Starship Dock from a Charter pack to add a berth.</p>'+
  (structures.length?charterChoiceButton('Install a structure','structure',plot.index,'','wide'):'<p class="muted">No unassigned structure cards.</p>')+'</section>':'';
 return '<section class="carrier-screen" aria-labelledby="carrier-title"><div class="carrier-hover-stage"><img class="carrier-hero" src="./assets/carrier/'+(carrier.expansion.tier>1?'carrier-upgraded.png':'carrier-hover.png')+'" alt="The Carrier, an armored starship with a central docking bay" width="1020" height="340" decoding="async" draggable="false"></div>'+
  '<h2 id="carrier-title" class="visually-hidden">Carrier</h2>'+
  (instantBuildsActive()?'<p class="carrier-note" data-instant-build-perk>Instant construction active</p>':'')+carrierExpansionPanel(carrier.expansion)+'<div class="carrier-plot-grid" aria-label="Carrier plots">'+tiles+'</div>'+detail+
  (carrierNote?'<p class="carrier-note" role="status">'+carrierNote+'</p>':'')+
  (carrier.overflow.length?'<section class="box"><h3>Legacy berths</h3>'+carrier.overflow.map(({ship,state})=>'<p>'+(ship.callSign??ship.hull.name)+' · '+(state==='reserved'?'Away':'At carrier')+'</p>').join('')+'</section>':'')+
  (hasLegacyCharter(s.fleet)?button('Update older Charter cards','update-charter-cards','','wide'):'')+
  '<p class="carrier-level-note muted">Carrier Lv '+carrier.level+' · '+(nextLevel?'Reach player Lv '+nextLevel+' for better salvage.':'Max salvage bonus')+'</p>'+rest+'</section>';
}
const planetaryCard=card=>({...card,kind:'planetary',role:'Planetary Structure',lv:1,colonyArt:card.key+'.webp'});
const structureArt=card=>'<span class="colony-structure-art">'+charterFateFace(planetaryCard(card))+'</span>';
const colonyBuildTime=readyAt=>{const seconds=Math.max(0,Math.ceil((readyAt-Date.now())/1000));return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');};
const colonyBuildClock=readyAt=>'<span data-colony-ready="'+readyAt+'">'+colonyBuildTime(readyAt)+'</span>';
const colonyIncomeText=({units,xp,standard=0})=>[units?money(units):'',xp?number(xp)+' XP':'',standard?number(standard)+' Standard '+(standard===1?'Pack':'Packs'):''].filter(Boolean).join(' · ')||'0 ◈ · 0 XP';
function colonyArt(p){
 const look=worldAppearance(voyageOf(s,p.galaxy).seed,p.galaxy,p.leg);
 return '<img class="colony-planet-art" src="./assets/charter/worlds/world-'+look.sprite+'.png" alt="" width="160" height="160" style="filter:hue-rotate('+look.hue+'deg) saturate('+look.saturation+'%);transform:rotate('+look.tilt+'deg)" decoding="async">';
}
function colonyPager(page,group){
 return page.pages>1?'<div class="colony-pagination">'+
  button('Previous','colony-page',group+':'+(page.page-1),'',page.page<=0)+
  '<span>'+(page.page+1)+' / '+page.pages+'</span>'+
  button('Next','colony-page',group+':'+(page.page+1),'',page.page>=page.pages-1)+'</div>':'';
}
function showColony(){
 const planets=s.colonies??[],p=planets.find(planet=>planet.id===colonySelection),income=colonyYield(s),bonus=colonyBonuses(s);
 const bonusText=[['salvage','expedition Units'],['survey','expedition XP'],['sideSalvage','side objective Units'],['recon','side discovery chance'],['navigation','travel speed'],['health','crew HP'],['armor','crew defense'],['attack','crew attack']]
  .filter(([k])=>bonus[k]).map(([k,l])=>'+'+bonus[k]+(['armor','recon'].includes(k)?'':'%')+' '+l).join(' · ');
 const banner='<div class="colony-heading"><div><small class="eyebrow">Charter</small><h2>Colony</h2></div>'+
  (p?button('All planets','colony-close'): '<span class="fates-counter">'+planets.filter(c=>c.colonized).length+' colonized</span>')+'</div>'+
  (colonyNotice?'<p class="voyage-notice" role="status">'+colonyNotice+'</p>':'');
 if(!p){
  const list=(claimed,title,group,empty)=>{
   const all=planets.filter(c=>c.colonized===claimed),page=choicePage(all,colonyPages[group]);colonyPages[group]=page.page;
   return '<section class="box colony-list"><h3>'+title+'</h3>'+(all.length?'<div class="colony-cards">'+page.cards.map(p=>
    '<button type="button" class="colony-world-card" data-action="colony-open" data-val="'+p.id+'">'+colonyArt(p)+'<strong>'+p.name+'</strong><small>'+galaxyMeta(p.galaxy).name+'</small></button>').join('')+'</div>'+colonyPager(page,group):'<p class="muted">'+empty+'</p>')+'</section>';
  };
  return banner+(planets.some(c=>c.colonized)?'<section class="box colony-income"><h3>Colony production</h3>'+
   button('Collect '+colonyIncomeText(income),'colony-collect','','wide',!(income.units||income.xp||income.standard))+
   '<p class="muted">Production stores up to 12 hours per structure.</p>'+(bonusText?'<small>'+bonusText+'</small>':'')+'</section>':'')+
   list(true,'Colonized planets','built','No colonies yet.')+list(false,'Discovered planets','found','No vacant planets discovered yet.')+
   '<p class="muted">Vacant planet chance: '+new Intl.NumberFormat('en-US',{style:'percent',maximumFractionDigits:2}).format(VACANT_PLANET_CHANCE)+' per main-route planet (about 1 in '+Math.round(1/VACANT_PLANET_CHANCE).toLocaleString('en-US')+').</p>';
 }
 const selected=colonyPlot!==null?p.plots[colonyPlot]:null;
 let panel='';
 if(p.colonized&&colonyPlot!==null){
  if(selected){
   const card=planetStructure(selected.key);
   const status=planetStructureReady(selected)?'':'<p class="colony-construction">Under construction · '+colonyBuildClock(selected.readyAt)+' remaining. The effect starts when it finishes.</p>'+timeSkipButton('colony',p.id,selected.readyAt,colonyPlot);
   const framed=planetaryCard(card);
   panel='<section class="box colony-build" aria-label="'+escapeOnline(card.name)+'">'+charterFateSummary(framed)+status+'</section>';
  }else{
   const options=PLANET_STRUCTURES.filter(card=>planetStructureCopies(s,card.key)>0&&!p.plots.some(plot=>plot?.key===card.key)),page=choicePage(options,colonyPages.build);colonyPages.build=page.page;
   panel='<section class="box colony-build"><h3>Install on plot '+(colonyPlot+1)+'</h3><p class="muted">One of each structure per planet. '+(instantBuildsActive()?'Instant construction is active.':'Construction takes '+(PLANET_BUILD_MS/60000)+' minutes.')+'</p>'+
    (options.length?'<div class="colony-blueprints">'+page.cards.map(card=>'<div class="colony-blueprint">'+button(structureArt(card),'inspect-colony-card',card.key,'charter-display-button')+'<div><strong>'+card.name+'</strong><small>'+card.description+'</small><small>'+planetStructureCopies(s,card.key)+' owned</small></div>'+
     button('Install · '+money(card.cost),'colony-install',card.key,'',card.cost>s.units).replace(' data-action',' aria-label="Install '+card.name+' for '+number(card.cost)+' Units" data-action')+'</div>').join('')+'</div>'+colonyPager(page,'build'):'<p>No eligible structures in inventory. Pull Planetary Structures from Charter Packs.</p>'+button('Charter Packs','charter-packs','','wide'))+'</section>';
  }
 }
 return banner+'<section class="box colony-detail"><div class="colony-world-header">'+colonyArt(p)+'<div><small class="eyebrow">'+galaxyMeta(p.galaxy).name+'</small><h3>'+p.name+'</h3>'+
  '<small>'+(p.colonized?p.plots.filter(Boolean).length+' / 9 plots used':'Vacant planet')+'</small></div></div>'+
  (p.colonized?'<div class="colony-plots" role="group" aria-label="Nine structure plots">'+p.plots.map((plot,i)=>'<button type="button" data-action="colony-plot" data-val="'+i+'" aria-label="Plot '+(i+1)+': '+(plot?planetStructure(plot.key).name:'empty')+'" aria-pressed="'+(colonyPlot===i)+'"><small>Plot '+(i+1)+'</small>'+(plot?structureArt(planetStructure(plot.key)):'')+'<strong>'+(plot?planetStructure(plot.key).name:'+ Empty')+'</strong>'+(plot&&!planetStructureReady(plot)?'<small class="colony-construction">Building · '+colonyBuildClock(plot.readyAt)+'</small>':'')+'</button>').join('')+'</div>':
   button('Colonize planet','colony-colonize',p.id,'primary wide'))+'</section>'+panel;
}
function showCharter(){
 const selected=colonyOpen?'colony':carrierOpen?'carrier':fleetOpen?'fleet':'chart';
 const nav='<nav class="charter-tabs" aria-label="Charter sections">'+[['chart','Star Chart'],['fleet','Fleet'],['carrier','Carrier'],['colony','Colony']].map(([id,label])=>
  '<button type="button" data-action="charter-section" data-val="'+id+'" aria-pressed="'+(selected===id)+'"'+(warp?' disabled':'')+'>'+label+'</button>').join('')+'</nav>';
 return (expeditionMode?'':nav)+(colonyOpen?showColony():carrierOpen?showCarrier():fleetOpen?showFleet():showStarChart());
}
const ignoresDerelicts=()=>s.derelictHacked===true&&skipHacking;
const charterSwitch=(action,label,enabled,allowTransit=false)=>
 '<button type="button" class="auto-side-quests" data-action="'+action+'" role="switch" aria-checked="'+enabled+'"'+(warp&&!allowTransit?' disabled':'')+'>'+
 '<span>'+label+'</span><small aria-hidden="true">'+(enabled?'On':'Off')+'</small></button>';
function battleSpeedControls(competitive=false){
 return '<div class="battle-speed-setup" role="group" aria-label="Battle speed"><span>Battle Speed</span><div>'+
  BATTLE_SPEEDS.filter(n=>!competitive||n!==5).map(n=>'<button type="button" data-action="set-battle-speed" data-val="'+n+'" aria-pressed="'+(n===(competitive&&speed===5?2:speed))+'">'+n+'×</button>').join('')+
  '</div></div>';
}
function expeditionOptionsButton(){
 return '<button type="button" class="wide" data-action="expedition-options" aria-haspopup="dialog">Expedition Options</button>';
}
function openExpeditionOptions(){
 if(expeditionOptionsDialog.open||!(tab==='charter'&&!fleetOpen&&!carrierOpen&&!colonyOpen||tab==='battle'&&expeditionMode&&expeditionBattle?.match===b))return;
 expeditionOptionsDialog.innerHTML='<div class="dialog-top"><h2 id="expedition-options-title">Expedition Options</h2><form method="dialog"><button autofocus>Close</button></form></div>'+
  '<div class="expedition-options-controls">'+battleSpeedControls()+
  (s.derelictHacked?charterSwitch('ignore-derelicts','Ignore derelict carriers',ignoresDerelicts(),true):'')+
  charterSwitch('skip-expedition-minigames','Skip minigames in Auto Expedition',skipExpeditionMinigames,true)+
  charterSwitch('hide-expedition-popups','Hide reward and decision popups in Auto Expedition',hideExpeditionPopups,true)+
  '<p class="muted">Turn both on for uninterrupted auto runs. Optional minigames are bypassed, not auto-played; existing games are kept. Rewards still settle normally. Ignoring surrender prompts leaves the Bandit behind. Manual expeditions are unchanged.</p>'+
  charterSwitch('ignore-bandit-surrenders','Ignore bandit surrenders',s.ignoreBanditSurrenders===true,true)+
  charterSwitch('auto-side-quests','Always complete side quests',autoSideQuests,true)+
  (expeditionMode?button(expeditionStopLabel(),'stop-expedition','','wide'):'')+'</div>';
 expeditionOptionsDialog.showModal();
}
function setBattleSpeed(value){
 if(value===5&&competitiveModeActive())return;
 speed=s.battleSpeed=battleSpeed(value);
 if(b)b.expeditionFrameDebt=0;
 lastTick=performance.now();save();sound.cue('tick');
 for(const choice of document.querySelectorAll('[data-action="set-battle-speed"]'))choice.setAttribute('aria-pressed',String(Number(choice.dataset.val)===speed));
 const current=app.querySelector('[data-action="speed"]');if(current)current.textContent='Speed ×'+speed;
 schedule();
}
function showStarChart(){
 const {galaxy,meta,origin,v,outer,node,arrived,blocked,leg,miles,prev,detour}=charterLocation();
 const active=activeStarship(s.fleet);
 const known=arrived?node:prev,history=pastDetours(s,galaxy);
 const map=starMap({cursor:leg,docked:arrived,palette:known?.palette,seed:v.seed,galaxy,detour,history,limit:meta.limit,scanning:warp?.kind==='scan-fork'});
 const side=detour?.stage,sideCarrier=side==='docked'&&detour.kind==='derelict',sideCombat=side==='docked'&&detour.kind==='combat',stalled=blocked||Boolean(sideCombat&&detour.failed);
 const ready=Boolean(active)&&fleetReady(),fighting=Boolean(b&&!b.done);
 const running=Boolean(expeditionMode),manual=expeditionMode==='manual';
 let controls='';
 if(warp){
  controls='<small class="voyage-transit" tabindex="-1" role="status">'+(warp.kind==='side'?'In transit · Nearby signal':warp.kind==='rejoin'?'In transit · Rejoining plotted course':'In transit · Main route')+'</small>';
 }else if(!ready){
  const repairing=active&&shipRepairUntil(s.fleet,s.fleet.activeHull);
  controls='<p>'+(repairing?'Your active starship is under repair. Expeditions will be available when repairs finish.':'Equip a crewed starship before starting an expedition. Only its crew fights on Charter voyages.')+'</p>'+
   (!active?button('Assign Starship','hangar','','primary wide'):button('Open Fleet','hangar','','wide'))+(repairing?timeSkipButton('repair',active.hull.id,repairing):'');
 }else if(fighting){
  controls='<p>Your squad is in battle.</p>'+button('Return to battle',expeditionBattle?.match===b?'resume-expedition-encounter':'tab',expeditionBattle?.match===b?'':'battle','primary wide');
 }else if(activeVowrailBounty(s)&&!skipsAutoMinigames()){
  controls='<p class="muted">Vowrail picked up a bounty signal. Complete the assignment or leave it to continue your route.</p>'+
   button('Open Vowrail Assignment','vowrail-open','','primary wide')+button('Leave Assignment','vowrail-decline','','wide')+(!running&&skipExpeditionMinigames?button('Auto Expedition','auto-expedition','','wide',stalled):'');
 }else if(activeBlueTwentyOne(s)&&!skipsAutoMinigames()){
  controls='<p class="muted">Blue found a table for one hand of Twenty-One. Use in-game Units or pass and keep exploring.</p>'+
   button('Open Blue’s Twenty-One','blue21-open','','primary wide')+(!running&&skipExpeditionMinigames?button('Auto Expedition','auto-expedition','','wide',stalled):'');
 }else if(!running){
  controls='<p class="muted">'+(stalled?'This expedition is stalled. Try the current objective again or switch galaxies.':arrived?node.hint:'Choose how to run the expedition.')+'</p>'+
   button('Manual Expedition','open-expedition-window','','primary wide')+
   button('Auto Expedition','auto-expedition','','wide',stalled);
 }else if(manual&&sideCarrier){
  const automatic=carrierDetour(s)?.mode==='automatic';
  controls='<p class="muted">'+(automatic?'Hack opens this carrier’s cache automatically.':'With Wireright, solve the terminal and earn double rewards.')+'</p>'+
   button(automatic?'Proceed · Let Hack recover the cache':'Proceed · Solve for double rewards','expedition-go','','primary wide')+button('Leave derelict carrier','leave-derelict','','wide');
 }else if(manual&&sideCombat){
  controls='<p class="muted">'+(stalled?'This side objective is stalled. Win to resume the detour.':'Hostiles are guarding this nearby system.')+'</p>'+
   button(stalled?'Retry Side Objective':'Proceed to Side Objective','expedition-go','','primary wide');
 }else if(manual&&!arrived&&['fork','mapped'].includes(side)){
  const choices=detour.available.map(q=>button('Proceed to Side Objective · '+(q.kind==='derelict'?(q.trial?'Derelict trial '+q.trial:'Derelict carrier'):(q.lane<0?'Upper signal':'Lower signal')+' '+(q.id+1)),'expedition-go','side:'+q.id,'wide')).join('');
  controls=button('Proceed to Main Objective','expedition-go',side==='mapped'?'rejoin':'straight','primary wide')+
   (choices?'<div class="side-quest-choices">'+choices+'</div>':'<p class="muted">All nearby side objectives are complete.</p>');
 }else if(manual){
  controls='<p class="muted">'+(blocked?'Win the same encounter to advance.':arrived?node.hint:'Voyage to the next charted signal.')+'</p>'+
   button(blocked?'Retry Main Objective':'Proceed to Main Objective','expedition-go','','primary wide');
 }else controls='<small role="status" class="voyage-transit">Auto expedition underway</small>';
 if(!running&&ready&&!fighting&&!warp)controls+='<p class="muted">A battle defeat permanently loses your primary starship, crew, and everything aboard.</p>';
 return '<div class="charter-header"><div><small class="eyebrow">'+(running?(manual?'Manual Expedition':'Auto Expedition'):'Navigation / Charter')+'</small><h2><button type="button" class="expedition-galaxy-trigger" data-action="open-galaxy-picker" aria-haspopup="dialog" aria-controls="expedition-galaxy-dialog">'+meta.name+' <span aria-hidden="true">▾</span></button></h2></div>'+
 '<div class="charter-header-tools"><small class="chart-coords">SYSTEM<br>'+String(leg+1).padStart(3,'0')+'</small></div></div>'+(facesGods(galaxy)?'<p class="silver-hazard"><strong>Gods detected.</strong> Every combat encounter here is against Gods. Silver expedition rewards: 1,000× Crimson’s Units and XP.</p>':'')+(active?'<div class="active-charter-ship"><small>Active starship</small> <strong>'+escapeOnline(active.callSign??active.hull.name)+'</strong> '+
 button('View Starship','open-starship-viewer',active.hull.id,'active-starship-view',running||fighting||Boolean(warp))+'</div>':'')+
 '<section class="chart-frame" aria-label="Star chart"><div class="chart-viewport">' +map+'</div>'+routeMarkers({arrived,node,prev,leg,origin,galaxy,v,detour,ready:!warp&&!autoExpedition&&fleetReady()&&!(b&&!b.done),limit:meta.limit})+'</section>'+
 '<div class="voyage-telemetry"><span><strong>'+number(miles)+'</strong> light-years charted</span><span><strong>'+number(leg)+'</strong> personal systems</span><span><strong id="fleet-explored">'+number(fleetExplored(s,galaxy))+'</strong> fleet systems</span><span><strong id="galaxy-explored">'+number(totalGalaxyExplored(s,galaxy))+'</strong> explored total</span><span><strong>'+wholePercent(galaxyDifficulty(s,galaxy)-1)+'</strong> above base difficulty</span></div>'+
 '<section class="box charter-destination" data-fleet-ready="'+ready+'" aria-labelledby="jump-target"><small class="eyebrow">'+(warp?'Voyage underway':stalled?'Expedition stalled':sideCombat?'On site · Hostile side quest':arrived?'On site · '+(outer?signal[node.kind]:'Hostile contact'):detour?.stage==='fork'?'Route fork':detour&&['docked','mapped'].includes(detour.stage)?'On site · Detour':'Next system')+'</small>'+
 '<h3 id="jump-target">'+(warp?'On course':arrived?node.name:detour&&['docked','mapped'].includes(detour.stage)?detour.name:detour?.stage==='fork'?'Nearby system discovered':node.name)+'</h3>'+controls+'</section>'+

 planetDiscoveryNote()+(navNotice?'<p class="voyage-notice" role="status">'+navNotice+'</p>':'')+
 (running?'':expeditionOptionsButton());
}
function cancelWarp(){
 cancelAnimationFrame(warpFrame);voyageArrival.clear();warp=null;
}
function chartSnapshot(){
 if(reduceMotion())return null;
 const layer=app.querySelector('.chart-viewport > .charter-map:not(.chart-departing)');
 if(!layer)return null;
 const departing=layer.cloneNode(true);
 departing.className=layer.className.replace(/chart-arriving/g,'')+' chart-departing';
 departing.removeAttribute('data-ship-x');departing.removeAttribute('data-ship-y');
 departing.setAttribute('aria-hidden','true');
 // Keep old/new SVG fragment references independent while both maps are mounted.
 const key='chart-fog-out';
 departing.querySelector('#chart-fog').id=key;
 departing.querySelector('[fill="url(#chart-fog)"]').setAttribute('fill','url(#'+key+')');
 return departing;
}
function renderChartShift(departing){
 render();
 if(!departing)return;
 const viewport=app.querySelector('.chart-viewport'),incoming=viewport?.querySelector('.charter-map');
 if(!incoming)return;
 viewport.append(departing);viewport.style.setProperty('--chart-slide-ms',CHART_SLIDE_MS+'ms');
 incoming.classList.add('chart-pending');
 const start=()=>{
  if(!viewport.isConnected||!incoming.classList.contains('chart-pending'))return;
  incoming.classList.replace('chart-pending','chart-arriving');
  departing.classList.add('chart-fading');
  setTimeout(()=>departing.remove(),CHART_SLIDE_MS+45);
 };
 const img=incoming.querySelector('.chart-tile');
 (img?.decode?.()??Promise.resolve()).then(start,start);
 setTimeout(start,380);
}
function voyageInterrupted(message){
 stopExpedition();navNotice=message;if(tab==='charter')render();
}
function finishWarp(target){
 if(!target||warp!==target)return;
 if(document.hidden)return; // Visibility recovery resumes a due arrival rather than discarding it.
 cancelWarp();
 if(tab!=='charter'||fleetOpen||carrierOpen||colonyOpen||s.galaxy!==target.galaxy)return;

 const current=charterLocation();
 if(current.arrived){resolveExpeditionStop();return;}
 if(current.leg!==target.leg)return voyageInterrupted('Your route changed. Choose the next destination to continue.');
 if(target.kind==='scan-fork'){
  if(target.direct&&autoExpedition){autoExpedition=false;expeditionMode='manual';}
  navNotice='New signal detected off your plotted course.';sound.play('arrival');render();

  if(autoExpedition)return jump(autoSideQuests&&automaticSideObjective(currentDetour(s))?'side':'straight');
  app.querySelector('[data-val^="side:"]')?.focus({preventScroll:true});return;
 }
 const fault=checkMechanicalFailure(s.fleet,s.fleet.activeHull);
 if(fault&&!fault.onboard){
  save();stopExpedition();navNotice='Mechanical failure. Your starship returned to the Carrier for '+(CARRIER_REPAIR_MS/60_000)+' minutes. Assign an Engineer in Fleet to repair it in five seconds.';render();return;
 }
 if(fault?.onboard)sound.play('carrier-install');
 if(target.kind==='side'){
  if(!visitDetour(s,target.galaxy,target.leg,target.nodeId))return voyageInterrupted('That side objective moved. Choose another signal or continue straight.');
  recordCharterArrival(s.fleet);sound.play('arrival');save();return claimDetourReward();
 }
 if(target.outer){
  if(!markArrival(s,target.index,target.galaxy))return voyageInterrupted('Could not dock at that system. Tap Voyage to retry.');
 }else{
  if(s.cleared!==target.index)return voyageInterrupted('Your route changed. Choose the next destination to continue.');
  s.innerSeen=target.index;
 }
 recordCharterArrival(s.fleet);
 if(current.detour)closeDetour(s,target.galaxy,target.leg,target.kind);
 vacantDiscovery=discoverPlanet(s,target.galaxy,target.leg,starshipPerks(s.fleet).planetChance??0);
 const stop={galaxy:target.galaxy,leg:target.leg};
 const bounty=!skipsAutoMinigames()&&offerVowrailBounty(s,stop),blue=!skipsAutoMinigames()&&offerBlueTwentyOne(s,stop);
 save();sound.play('arrival');
 if(bounty)return openVowrailBounty();
 if(blue)return openBlueTwentyOne();
 resolveExpeditionStop();
}
function jump(mode,nodeId=null,direct=false){
 if(warp||fleetOpen||carrierOpen||colonyOpen||tab!=='charter'||!fleetReady()||(b&&!b.done))return;
 const {galaxy,outer,arrived,v,leg,detour}=charterLocation();
 if(arrived)return;
 const stage=detour?.stage;
 const jumpStats=charterJumpStatus(s.fleet),colony=colonyBonuses(s);
 const discovery=mode==='scan'&&!stage&&detectDetour(s,galaxy,voyageStats(s.fleet).recon+colony.recon,jumpStats.sideChance,jumpStats.scanner);
 if(discovery)save();
 if(!((!stage&&mode==='scan')||(stage==='fork'&&['side','straight'].includes(mode))||(stage==='mapped'&&['rejoin','side'].includes(mode))))return;
 if(mode==='side'){
  const next=nodeId===null?(autoExpedition?automaticSideObjective(detour):nextSideObjective(detour,false)):detour?.available.find(q=>q.id===nodeId);
  if(!next)return;
  nodeId=next.id;
 }
 const duration=reduceMotion()?0:Math.max(100,Math.round(VOYAGE_MS*(discovery?.62:1)/(Math.max(.20,1+(jumpStats.navigation+colony.navigation)/100)*(1+(jumpStats.jumpSpeed??0)/100))));
 navNotice='';vacantDiscovery=null;
 const target=warp={galaxy,outer,direct,kind:discovery?'scan-fork':mode,nodeId,leg,index:outer?v.legs:s.cleared,arriveAt:Date.now()+duration};
 // The map never owns progression. A suspended/replaced animation still arrives on its deadline.
 voyageArrival.start(target,duration);
 sound.cue('jump');
 if(!duration){voyageArrival.finish(target);return;}
 render();
 const marker=app.querySelector('.chart-ship-marker');
 if(!marker)return;
 const scanning=warp.kind==='scan-fork',currentBranch=currentDetour(s,galaxy);
 const geo=routeGeometry(leg,v.seed,Boolean(currentBranch)),{departure,start,forward}=geo;
 const from=scanning?departure:currentBranch?.at==null?start:detourNodePoint(geo,currentBranch,currentBranch.at);
 const to=scanning?start:mode==='side'?detourNodePoint(geo,currentBranch,nodeId):forward;
 const angle=Math.atan2(to[1]-from[1],to[0]-from[0])*180/Math.PI+45;
 const sky=app.querySelector('.chart-sky'),stops=currentBranch?.visited.length??0;
 const skyStart=skyProgress(leg,false,currentBranch?.stage,{scanning,stops});
 const skyDelta=scanning?2:mode==='side'?3*.5**stops:(stage==='mapped'?6*.5**stops:stage==='fork'?6:8);
 const began=performance.now();
 const frame=now=>{
  if(warp!==target||!marker.isConnected||tab!=='charter')return;
  const p=Math.min(1,(now-began)/duration),t=p*p*(3-2*p);
  marker.setAttribute('transform','translate('+(from[0]+(to[0]-from[0])*t)+' '+(from[1]+(to[1]-from[1])*t)+') rotate('+angle+')');
  sky?.style.setProperty('--sky-shift',(skyStart+skyDelta*t)+'%');
  if(p>=1)voyageArrival.finish(target);else warpFrame=requestAnimationFrame(frame);
 };
 warpFrame=requestAnimationFrame(frame);
 app.querySelector('.voyage-transit')?.focus({preventScroll:true});
}
const foundItem=item=>item?rewardCard({name:item.name,art:itemFace({slug:item.id,r:item.r,lv:item.lv}),list:true,godFrame:true,category:item.inCargo?'Equipment stowed aboard':item.duplicate?'Item copy found':'Equipment found'}):'';
const foundCrewGear=gear=>gear?rewardCard({charterFrame:true,list:true,name:gear.name,art:charterFateFace(gear),category:gear.kind==='consumable'?'Charter consumable found':gear.duplicate?'Crew item copy found':'Crew item found',
 detail:gear.finderLevel?'Sell for '+money(charterConsumableResaleValue(s,gear.key,gear.finderLevel)):gear.inCargo?'Stowed aboard '+gear.shipName+' until return':gear.kind==='consumable'?'Available in Consumables':'Available in Fleet inventory'}):'';
const foundCacheCard=c=>rewardCard({charterFrame:true,name:c.name,art:charterFateFace(c),category:c.role,list:true,charterFate:['crew','ship'].includes(c.kind)});
const rewardCards=result=>rewardCardGrid([
 foundItem(result.item),foundCrewGear(result.crewGear),...(result.specialLoot??[]).map(foundCrewGear),...(result.rewards??[]).map(foundCacheCard)
],{label:result.vowrail?'Vowrail bounty items':'Reward cards'});
const cacheCargoNote=result=>result.rewards?.length&&result.inCargo?'<small>'+(result.recruit?'Recruit aboard':'Cache stowed aboard')+' until your starship returns.</small>':'';
const CIRCUIT_COLORS=['#ff6968','#73e2ba','#6db2f3','#e6bd66','#d19aef','#fe914d','#ed80aa','#c7e869'];
const CIRCUIT_PINS=[
 ['circle','M 12 3 A 9 9 0 1 1 12 21 A 9 9 0 1 1 12 3 Z'],
 ['triangle','M 12 2 L 23 21 H 1 Z'],
 ['diamond','M 12 1 L 23 12 L 12 23 L 1 12 Z'],
 ['square','M 3 3 H 21 V 21 H 3 Z'],
 ['plus','M 9 2 H 15 V 9 H 22 V 15 H 15 V 22 H 9 V 15 H 2 V 9 H 9 Z'],
 ['star','M 12 1 L 15 8 L 23 9 L 17 14 L 19 22 L 12 18 L 5 22 L 7 14 L 1 9 L 9 8 Z'],
 ['ring','M 12 2 A 10 10 0 1 1 12 22 A 10 10 0 1 1 12 2 Z M 12 7 A 5 5 0 1 0 12 17 A 5 5 0 1 0 12 7 Z'],
 ['hexagon','M 5 3 H 19 L 23 12 L 19 21 H 5 L 1 12 Z']
];
function drawTerminalBoard(){
 const state=terminalState;if(!state)return;
 const {board,paths}=state,owners=new Map();
 paths.forEach((p,i)=>p.forEach((n,j)=>owners.set(n,{i,neighbors:[p[j-1],p[j+1]].filter(x=>x!==undefined)})));
 const cells=terminalDialog.querySelectorAll('[data-circuit-cell]');
 for(const cell of cells){
  const n=Number(cell.dataset.circuitCell),pin=pairAt(board,n),owned=owners.get(n),idx=pin!==-1?pin:owned?.i??-1;
  cell.dataset.powered=String(idx!==-1&&pairPowered(board,paths[idx],idx));
  cell.style.setProperty('--wire',CIRCUIT_COLORS[idx]??'#3c4e5e');
  const x=n%board.size,y=Math.floor(n/board.size);
  cell.querySelector('.wire-lines').setAttribute('d',(owned?.neighbors??[]).map(m=>
   'M 50 50 L '+(50+(m%board.size-x)*50)+' '+(50+(Math.floor(m/board.size)-y)*50)).join(' '));
 }
 const count=paths.filter((p,i)=>pairPowered(board,p,i)).length;
 const solved=circuitSolved(board,paths);
 terminalDialog.querySelector('[data-circuit-status]').textContent=solved?'Terminal powered · Cache unlocked':count+' / '+board.pairs.length+' circuits powered';
 return solved;
}
function openCarrierTerminal(){
 if(expeditionMode!=='auto'||expeditionControls.hidden)closeExpeditionOptions();
 const site=carrierDetour(s);if(site?.mode!=='manual'||terminalDialog.open)return;
 const board=carrierBoard(site.seed);
 terminalState={site,hull:s.fleet.activeHull,galaxy:s.galaxy,board,paths:board.pairs.map(()=>[]),selected:-1,pointer:null,opener:document.activeElement};
 terminalDialog.innerHTML='<div class="dialog-top"><h2 id="carrier-terminal-title" tabindex="-1">Derelict Carrier</h2><button type="button" data-terminal-action="'+(expeditionMode?'stop':'close')+'">'+(expeditionMode?expeditionStopLabel():'Close')+'</button></div>'+
  '<p class="terminal-crew-note"><strong>Wireright · Double rewards</strong></p><p>'+board.size+' × '+board.size+' board · '+board.pairs.length+' circuits. Connect matching symbols. Fill every square without crossing wires. Drag from a pin, or tap it and then tap neighboring squares.</p>'+
  (autoExpedition?'<p class="terminal-auto-note" role="status">Auto Expedition is paused until you solve the terminal.</p>':'')+
  '<div class="circuit-board" style="grid-template-columns:repeat('+board.size+',minmax(0,1fr))" role="group" aria-label="Carrier circuit board">'+Array.from({length:board.size**2},(_,i)=>{
   const p=pairAt(board,i),pin=CIRCUIT_PINS[p];
   return '<button type="button" data-circuit-cell="'+i+'" aria-label="Row '+(Math.floor(i/board.size)+1)+', column '+(i%board.size+1)+(pin?', '+pin[0]+' terminal':'')+'">'+
    '<svg class="circuit-wire" viewBox="0 0 100 100" aria-hidden="true"><path class="wire-lines"/></svg>'+
    (pin?'<svg class="circuit-pin" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="'+pin[1]+'"/></svg>':'')+'</button>';
  }).join('')+'</div><p class="circuit-status" data-circuit-status role="status"></p>'+
  '<div class="pair"><button type="button" data-terminal-action="reset">Reset board</button><button type="button" data-terminal-action="abandon">Abandon terminal</button></div>';
 sound.cue('hack-open');drawTerminalBoard();showExpeditionDecision(terminalDialog);terminalDialog.querySelector('h2')?.focus({preventScroll:true});
}
function abandonTerminal(){
 const site=carrierDetour(s);if(!site||!finishCarrierDetour(s,s.galaxy,site.leg,site.node,false))return;
 if(terminalDialog.open)terminalDialog.close();
 terminalState=null;
 if(vowrailDialog.open)vowrailDialog.close();
 sound.cue('hack-close');save();navNotice='Derelict carrier left behind. No salvage claimed.';render();
 if(autoExpedition)runExpedition();
}
function completeCarrierTerminal(state){
 if(state!==terminalState||!terminalDialog.open||state.galaxy!==s.galaxy||state.hull!==s.fleet.activeHull)return;
 const result=resolveCarrierCache(s,state.paths,{id:state.galaxy});
 if(!result){
  stopExpedition();terminalDialog.querySelector('[data-circuit-status]').textContent='Could not recover the cache. Close and reopen the terminal to try again.';return;
 }
 terminalState=null;terminalDialog.close();
 sound.cue('hack-solved');showExpeditionReward('Wireright recovered double rewards',result);
}
function touchCircuit(cell,begin){
 const state=terminalState;if(!state)return;
 const {board,paths,selected}=state;
 if(selected!==-1){
  const path=paths[selected],length=path.length;
  if(extendCircuit(board,paths,selected,cell)){
   if(drawTerminalBoard())return completeCarrierTerminal(state);
   if(path.length>length&&pairPowered(board,path,selected))sound.cue('hack-powered',selected);
   else sound.cue(path.length>length?'hack-zip':'hack-retract',selected);
   return;
  }
 }
 if(!begin)return;
 const next=startCircuit(board,paths,cell);
 if(next!==-1){state.selected=next;drawTerminalBoard();sound.cue('hack-pin',next);}
 else sound.cue('hack-blocked');
}
terminalDialog.addEventListener('contextmenu',e=>{
 if(e.target.closest('.circuit-board'))e.preventDefault();
});
terminalDialog.addEventListener('pointerdown',e=>{
 const button=e.target.closest('[data-circuit-cell]'),state=terminalState;
 if(!button||!state||!e.isPrimary||e.button!==0)return;
 const grid=button.closest('.circuit-board');state.pointer=e.pointerId;
 grid.setPointerCapture(e.pointerId);e.preventDefault();touchCircuit(Number(button.dataset.circuitCell),true);
});
terminalDialog.addEventListener('pointermove',e=>{
 const state=terminalState;if(!state||e.pointerId!==state.pointer)return;
 const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-circuit-cell]');
 if(cell&&terminalDialog.contains(cell)){
  const goal=Number(cell.dataset.circuitCell),tail=state.paths[state.selected]?.at(-1);
  for(const next of straightCircuitCells(tail,goal,state.board.size)){
   if(terminalState!==state)break;
   touchCircuit(next,false);
   if(state.paths[state.selected]?.at(-1)!==next)break;
  }
 }
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])terminalDialog.addEventListener(type,e=>{
 if(terminalState?.pointer===e.pointerId)terminalState.pointer=null;
});
terminalDialog.addEventListener('click',e=>{
 const state=terminalState,b=e.target.closest('button');if(!state||!b||b.disabled)return;
 if(b.hasAttribute('data-circuit-cell')){if(e.detail===0)touchCircuit(Number(b.dataset.circuitCell),true);return;}
 const action=b.dataset.terminalAction;
 if(action==='close'){sound.cue('hack-close');return closeExpeditionWindow();}
 if(action==='abandon')return abandonTerminal();
 if(action==='reset'){state.paths=state.board.pairs.map(()=>[]);state.selected=-1;drawTerminalBoard();sound.cue('hack-reset');return;}
});
terminalDialog.addEventListener('keydown',e=>{
 const cell=e.target.closest('[data-circuit-cell]'),state=terminalState;
 if(!cell||!state)return;
 const current=Number(cell.dataset.circuitCell),n=state.board.size;
 const dx={"ArrowLeft":-1,"ArrowRight":1}[e.key]??0,dy={"ArrowUp":-1,"ArrowDown":1}[e.key]??0;
 if(!dx&&!dy)return;
 e.preventDefault();const row=Math.floor(current/n)+dy,col=current%n+dx;
 if(row<0||col<0||row>=n||col>=n)return;
 const next=row*n+col;
 terminalDialog.querySelector('[data-circuit-cell="'+next+'"]')?.focus({preventScroll:true});
 if(state.selected!==-1)touchCircuit(next,false);
});
terminalDialog.addEventListener('cancel',e=>{e.preventDefault();sound.cue('hack-close');closeExpeditionWindow();});
terminalDialog.addEventListener('close',()=>{
 const opener=terminalState?.opener;terminalState=null;
 if(opener?.isConnected)opener.focus({preventScroll:true});
});
const cargoReturnNote=result=>result.cargoReturned?'<p>Cargo full. Starship returned to the Carrier and unloaded.</p>':'';
const planetDiscoveryNote=()=>vacantDiscovery?'<p class="colony-discovery">Vacant planet discovered: <strong>'+vacantDiscovery.name+'</strong>. Saved in Colony.</p>':'';
const expeditionLoot=result=>'<p>+'+money(result.paidUnits??0)+' · +'+result.xp+' XP</p>'+cargoReturnNote(result)+
 (result.charterPack?'<p class="colony-discovery">Scrapyard Continent found '+result.charterPack+' Charter '+(result.charterPack===1?'Pack':'Packs')+'. Ready to open in Packs.</p>':'')+
 (result.bonusStardust?'<p class="colony-discovery">Smuggler found <strong>'+result.bonusStardust+' bonus Stardust</strong>.</p>':'')+
 rewardCards(result)+cacheCargoNote(result);
function showExpeditionReward(title,result){
 const quiet=hidesAutoPopups();
 closeExpeditionReward();
 if(result.cargoReturned)stopExpedition();
 expeditionReward={...result,kind:'reward',title,galaxy:s.galaxy};
 navNotice=quiet?(title+(result.cargoReturned?' · Cargo full. Starship returned to the Carrier and unloaded.':'')):'';
 if(!result.rewards?.length)sound.cue('claim');save();render();
 openExpeditionReward(expeditionReward,quiet?'':expeditionLoot(result)+planetDiscoveryNote()+galaxyMilestoneNote(result)+(result.discovered?'<p>A new side quest opened up from this stop.</p>':''),quiet);
}
function claimDetourReward(){
 const kind=currentDetour(s)?.kind;
 if(kind==='combat')return begin('detour',s.galaxy,true);
 if(kind==='derelict'){
  const site=carrierDetour(s);
  if(!site)return;
  if((skipsAutoMinigames()&&site.mode==='manual')||(!site.trial&&autoExpedition&&ignoresDerelicts()))return abandonTerminal();
  if(site.mode==='automatic'){
   const result=resolveCarrierCache(s,[],{automatic:true});
   if(result){sound.cue('hack-solved');return showExpeditionReward('Hack recovered the derelict carrier cache',result);}
   return voyageInterrupted('Hack could not recover the cache. Reopen the expedition to try again.');
  }
  render();return openCarrierTerminal();
 }
 const result=voyageReward(s,surveyDetour(s,s.galaxy),undefined,true,s.galaxy,true);
 if(!result)return;
 recordShipExpedition(s.fleet,s.fleet.activeHull,s.galaxy);settleVoyageReward(s,result,s.galaxy,true);showExpeditionReward(result.name+' surveyed',result);
}
function encounterViewAllowed(event){
 return tab==='consumables'?event.source==='item':tab==='charter'&&!fleetOpen&&!carrierOpen&&!colonyOpen;
}
function finishBlueReceipt(table){
 if(!blueDialog.open||activeBlueTwentyOne(s)!==table||table.stage!=='settled'||!leaveBlueTwentyOne(s))return;
 clearTimeout(blueReceiptTimer);blueReceiptTimer=null;
 save();sound.cue('blue-close');blueDialog.close();render();
}
function blueReceipt(table,delay=0){
 clearTimeout(blueReceiptTimer);
 sound.cue(table.folded?'blue-fold':'blue-'+table.outcome,delay);
 blueReceiptTimer=setTimeout(()=>finishBlueReceipt(table),BLUE_RECEIPT_MS);
}
function openBlueTwentyOne(){
 const table=activeBlueTwentyOne(s);
 if(!table||!encounterViewAllowed(table)||blueDialog.open||vowrailDialog.open||document.hidden||fleetLocked())return;
 stopExpedition();render();disposeBlue?.();
 const act=(handler,cue,value)=>{
  if(activeBlueTwentyOne(s)!==table||!handler(s,value))return false;
  save();
  if(cue)sound.cue(cue);
  if(table.stage==='settled')blueReceipt(table,cue?1:0);
  return true;
 };
 disposeBlue=mountBlueTwentyOne(blueDialog.querySelector('[data-blue21-stage]'),{
  getState:()=>table,getBalance:()=>s.units,getMaxStake:()=>blueStakeLimit(s.units),
  onDeal:n=>act(dealBlueTwentyOne,'blue-deal',n),onHit:()=>act(hitBlueTwentyOne,'blue-hit'),onStand:()=>act(standBlueTwentyOne,'blue-stand'),
  onFold:()=>act(foldBlueTwentyOne,null),onDone:()=>finishBlueReceipt(table)
 });
 blueDialog.showModal();
 if(table.stage==='settled')blueReceipt(table);else sound.cue('blue-open');
}
blueDialog.addEventListener('cancel',e=>e.preventDefault());
blueDialog.addEventListener('close',()=>{
 if(blueDialog.open)return;clearTimeout(blueReceiptTimer);blueReceiptTimer=null;disposeBlue?.();disposeBlue=null;
 (app.querySelector('[data-action="blue21-open"]')??document.querySelector('#menu-toggle'))?.focus({preventScroll:true});
});
function openVowrailBounty(){
 const pending=activeVowrailBounty(s);
 if(!pending||!encounterViewAllowed(pending)||vowrailDialog.open||blueDialog.open||document.hidden||fleetLocked())return;
 stopExpedition();render();
 const host=vowrailDialog.querySelector('[data-vowrail-stage]');
 vowrailResult=null;vowrailDialog.querySelector('.vowrail-options').hidden=false;
 disposeVowrail?.();
 disposeVowrail=mountVowrailAssignment(host,{
  state:pending.ticket,portraits:vowrailPortraits,targetPortrait:vowrailPortraits[pending.ticket.seed%9],
  rewardText:money(vowrailBountyUnits(pending))+' · 5 Charter items',soundEnabled:()=>sound.enabled,
  onChange(state){if(activeVowrailBounty(s)===pending){pending.ticket=restoreVowrailAssignment(state,pending.ticket.seed);save();}},
  onClaim({seed}){
   if(activeVowrailBounty(s)!==pending)return false;
   const result=collectVowrailBounty(s,seed);if(!result)return false;
   vowrailResult=result;save();vowrailDialog.querySelector('.vowrail-options').hidden=true;return true;
  },
  onDone:finishVowrailClaim
 });
 vowrailDialog.showModal();
}
function finishVowrailClaim(){
 const result=vowrailResult;if(!result)return;
 vowrailResult=null;vowrailDialog.close();showExpeditionReward('Vowrail bounty claimed',result);
}
function leaveVowrailBounty(){
 if(!activeVowrailBounty(s))return;
 delete s.vowrailBounty;
 if(vowrailDialog.open)vowrailDialog.close();
 navNotice='Vowrail assignment declined. No bounty collected.';save();render();
}
vowrailDialog.querySelector('[data-vowrail-close]').addEventListener('click',()=>vowrailResult?finishVowrailClaim():vowrailDialog.close());
vowrailDialog.addEventListener('cancel',e=>{if(vowrailResult){e.preventDefault();finishVowrailClaim();}});
vowrailDialog.querySelector('[data-vowrail-decline]').addEventListener('click',leaveVowrailBounty);
vowrailDialog.addEventListener('close',()=>{if(vowrailDialog.open)return;disposeVowrail?.();disposeVowrail=null;app.querySelector('[data-action="vowrail-open"]')?.focus({preventScroll:true});});
function resolveExpeditionStop(){
 const {galaxy,outer,arrived,node}=charterLocation();if(!arrived)return;
 if(!outer||node.kind==='hostile')return begin(outer?'frontier':s.cleared,galaxy,true);
 const result=resolveSurvey(s,node.index,node.kind,galaxy);
 if(result)showExpeditionReward(node.kind==='survey'?'System surveyed':'Cargo recovered',result);
 else{stopExpedition();render();}
}
function runExpedition(choice=''){
 if(s.banditEncounter)return openBanditDecision();
 if(tab==='charter'&&!skipsAutoMinigames()&&activeVowrailBounty(s))return openVowrailBounty();
 if(tab==='charter'&&!skipsAutoMinigames()&&activeBlueTwentyOne(s))return openBlueTwentyOne();
 if(tab!=='charter'||fleetOpen||carrierOpen||colonyOpen||warp||terminalDialog.open||document.hidden||!sections.hidden||!fleetReady()||b&&!b.done)return;
 closeExpeditionReward();
 if(stageDerelictTrials(s))save();
 const {arrived,detour}=charterLocation(),side=detour?.stage;
 if(arrived)return resolveExpeditionStop();
 if(side==='docked')return claimDetourReward();
 if(['fork','mapped'].includes(side)){
  if(/^side:[0-6]$/.test(choice))return jump('side',Number(choice.slice(5)));
  const trial=detour.available.find(n=>n.trial&&(!skipsAutoMinigames()||derelictTerminalMode(s.fleet)==='automatic'));
  if(trial&&(!choice||choice==='main'))return jump('side',trial.id);
  if(!choice&&autoExpedition&&autoSideQuests&&automaticSideObjective(detour))return jump('side');
  return jump(side==='mapped'?'rejoin':'straight');
 }
 jump('scan',null,choice==='main');
}
function leaveExpeditionBattle(){
 const tracked=expeditionBattle;
 if(!tracked||tracked.match!==b||!b.done)return;
 closeExpeditionReward();expeditionBattle=null;
 const resume=autoExpedition&&b.won&&fleetReady();
 if(hidesAutoPopups()&&!resume)navNotice=b.won?'Expedition stopped after victory. Check ship readiness and cargo.':'Defeat · Expedition stopped. See Carrier → Rest in Peace for ship and crew losses.';
 if(!resume&&(!b.won||!fleetReady()||expeditionMode!=='manual'))stopExpedition();
 b=null;go('charter',true);
 if(resume)runExpedition();
}
async function refreshRankedMenu(){
 const standing=()=>gameReady&&!document.hidden&&tab==='battle'&&battleMenu==='ranked'&&!b&&!rankedPending;
 if(!standing())return;
 if(account.signedIn()){
  if(await account.refreshRank()&&standing())render();
 }else{
  const rating=app.querySelector('.rank-progress-title [data-rank-elo]');
  if(rating&&Number(rating.dataset.rankElo)!==rankedInactivity(s.ranked).elo)render();
 }
}
const battleModeTitle={unranked:'Unranked',ranked:'Ranked'};
const BATTLE_BACKDROPS=Object.freeze({ranked:'./assets/battle/ranked.webp',unranked:'./assets/battle/unranked.webp'});
function battleModeArt(mode){
 const art=Object.hasOwn(BATTLE_BACKDROPS,mode)?BATTLE_BACKDROPS[mode]:'';
 return art?` style="--battle-mode-art:url('${art}')"`:'';
}
function rankedProgressPanel(record){
 const elo=Number.isSafeInteger(record?.elo)?record.elo:500,rank=rankOf(elo),placement=currentPlacement(record);
 if(placement&&!placement.complete)return '<div class="rank-progress"><strong>Unranked · Placements</strong>'+
  '<p>Projected rank: '+placement.projected+'</p>'+
  '<progress value="'+placement.played+'" max="'+placement.required+'" aria-label="Ranked placement matches" aria-valuetext="'+placement.played+' of '+placement.required+' placement matches"></progress>'+
  '<small>'+placement.played+' / '+placement.required+' placements · '+placement.wins+' W / '+placement.losses+' L</small></div>';
 const rankHeader='<div class="rank-progress-title"><strong>'+rank.name+'</strong><span data-rank-elo="'+elo+'">'+number(elo)+' Elo</span></div>';
 if(!rank.next)return '<div class="rank-progress">'+rankHeader+'<progress max="1" value="1" aria-label="Highest rank reached" aria-valuetext="'+rank.name+', highest rank"></progress><small>Highest rank reached</small></div>';
 const value=Math.max(0,Math.min(rank.next.min-rank.min,elo-rank.min));
 return '<div class="rank-progress">'+rankHeader+
  '<progress value="'+value+'" max="'+(rank.next.min-rank.min)+'" aria-label="Progress to '+rank.next.name+'" aria-valuetext="'+number(elo)+' of '+number(rank.next.min)+' Elo"></progress>'+
  '<small>Next: '+rank.next.name+' · '+number(rank.next.min)+' Elo ('+number(rank.next.min-elo)+' to go)</small></div>';
}
function battleModePreview(mode){
 const hint={unranked:'No Elo changes',ranked:'Compete for rank'}[mode];
 return '<button type="button" class="battle-mode-card battle-mode-'+mode+'" data-action="battle-mode" data-val="'+mode+'"'+battleModeArt(mode)+'>'+
  '<strong>'+battleModeTitle[mode]+'</strong><small>'+hint+'</small></button>';
}
let autoBattleWindow=null;
const autoBattleWindowOpen=()=>Boolean(autoBattleWindow);
const competitiveStage=stage=>stage==='ranked'||stage==='unranked';
const activeBattleSpeed=(match,value)=>competitiveStage(match?.stage)&&value===5?2:value;
const competitiveModeActive=()=>tab==='battle'&&competitiveStage(b?.stage??autoBattleWindow?.mode??battleMenu);
const compactBattleOpen=()=>autoBattleWindowOpen()||competitiveStage(b?.stage);
function autoBattlePanel(heading,body){
 const auto=autoBattleWindowOpen(),stopping=autoBattleWindow?.stopping,finished=stopping&&b?.done;
 const label=auto?battleModeTitle[autoBattleWindow.mode]+' Auto Battle':b.name;
 const footer=auto?button(finished?'Back to battle menu':stopping?'Stopping after this battle…':'Stop Auto Battle',
   finished?'close-auto-battle-window':'stop-auto-battle-window','','wide',Boolean(stopping&&!finished)):
   b.done?'<div class="pair">'+(b.stage==='unranked'?button('New Unranked Battle','new-unranked-battle','','primary'):'')+button('Back to battle menu','battle-menu')+'</div>':'';
 return '<section class="active-play-window auto-battle-window" aria-label="'+label+'">'+
  '<div class="active-play-window-main">'+heading+body+'</div>'+(footer?'<div class="active-play-window-footer">'+footer+'</div>':'')+'</section>';
}
function stopAutoBattleWindow({focus=false,close=false}={}){
 if(!autoBattleWindowOpen())return false;
 const mode=autoBattleWindow.mode;
 stopRematch();rankedNotice='';
 if(mode==='ranked'&&account.signedIn()){s.onlineRankAuto=false;save();}
 if(b?.stage===mode&&(!close||!b.done)){
  stopAutoBattle(b);
  autoBattleWindow.stopping=true;
 }else{
  autoBattleWindow=null;
  if(b?.stage===mode&&b.done){clearTimeout(finishingTimer);b=null;}
  battleMenu=mode;
 }
 if(focus){
  render();
  (autoBattleWindowOpen()?app.querySelector('.auto-battle-window h2'):app.querySelector('#screen h2'))?.focus({preventScroll:true});
 }
 return true;
}
function showBattle(){
 const dedicated=autoBattleWindowOpen();
 if(!b){
  if(dedicated)return autoBattlePanel('<div class="battle-heading"><h2 tabindex="-1">'+battleModeTitle[autoBattleWindow.mode]+' Auto Battle</h2>'+
   button('Speed ×'+activeBattleSpeed({stage:autoBattleWindow.mode},speed),'speed','','speed-control')+'</div>',
   '<p class="auto-battle-match-status" role="status">'+escapeOnline(rankedNotice||'Finding next match…')+'</p>');
  if(!battleMenu)return '<h2 tabindex="-1">Battle</h2><nav class="battle-mode-list" aria-label="Battle modes">'+
   ['unranked','ranked'].map(battleModePreview).join('')+'</nav>';
  const rankedMenu=battleMenu==='ranked',hasTeam=team(s).length>0;
  const heading='<div class="battle-heading"><h2 tabindex="-1">'+battleModeTitle[battleMenu]+'</h2>'+
   button('Back','battle-menu','','battle-menu-back',rankedPending||Boolean(b?.autoWindowDetached))+'</div>';
  const squad=(hasTeam?'<details class="battle-balance"'+(squadFillNotice?' open':'')+'><summary>Squad &amp; options</summary>'+
   (s.owned.length?button('Auto Fill Squad','auto-fill-gods','','wide',fleetLocked()||rankedPending):'')+
   (squadFillNotice?'<small role="status">'+escapeOnline(squadFillNotice)+'</small>':'')+
   combatTriangle(s,team(s),'Deployed squad'):'<section class="box" aria-label="Battle squad"><p>Open a pack to field your squad.</p>'+button('Go to Packs','tab','packs','wide'));
  const online=rankedMenu&&account.signedIn(),record=online?account.profile():{...s.ranked,elo:rankedInactivity(s.ranked).elo};
  const finding=Boolean(rankedPending||rankedWaitTimer),disabled=finding||!hasTeam;
  const privacy=rankedMenu?'<button type="button" class="auto-side-quests wide" data-action="anonymous-commander" role="switch" aria-checked="'+s.anonymousCommander+'" aria-describedby="anonymous-commander-help">'+
   '<span>Anonymous Commander</span><small aria-hidden="true">'+(s.anonymousCommander?'On':'Off')+'</small></button>'+
   '<small id="anonymous-commander-help">Hide your commander name from other players in multiplayer.</small>':'';
  return heading+'<section class="box battle-mode-setup battle-mode-'+battleMenu+'"'+battleModeArt(battleMenu)+'>'+
   '<small class="battle-setup-kicker">'+(rankedMenu?(online?'Online Ranked':'Ranked Practice'):'Local battle · No Elo changes')+'</small>'+
   (rankedMenu?rankedProgressPanel(record)+'<small>Lose one rank for every 100 days without a completed Ranked match, down to Iron.'+(online?' Decay starts after placements.':'')+'</small>':'')+
   '<div class="battle-setup-actions">'+button(finding?'Finding match…':'Start Battle','start-mode-battle','single','primary wide',disabled)+
   button('Start Auto Battle','start-mode-battle','auto','wide',disabled)+'</div>'+
   battleSpeedControls(true)+
   (rankedMenu?'<small>'+(online?'Shared leaderboard · 3× Unranked Units and XP':'Local ladder · Sign in to compete online.')+'</small>':'')+
   (rankedNotice?'<small role="status">'+escapeOnline(rankedNotice)+'</small>':'')+'</section>'+
   squad+(hasTeam?(rankedMenu?(online?button('View Ranked Loadout','ranked-squad','','wide',finding):button('Sign In for Online Ranked','online-account','','wide'))+privacy:'')+'</details>':'</section>');
 }
 const mode=rematchMode(b.stage),ranked=b.stage==='ranked',frontier=b.stage==='frontier',auto=mode&&rematch.isFor(b),limit=auto?rematch.totalSeconds():REMATCH_SECONDS;
 const searching='<div class="rematch-row"><strong>Searching for next match</strong></div>';
 const queue=auto?'<div class="rematch-strip">'+searching+
  '<progress id="rematch-progress" value="'+rematch.elapsedSeconds()+'" max="'+limit+'" aria-label="Searching for next match"></progress></div>':
  b.onlineResult&&rankedAutoConnecting&&!b.autoRematchStopped?'<div class="rematch-strip" role="status">'+searching+
  '<progress aria-label="Searching for next match"></progress></div>':
  mode&&b.autoRematchStopped?'<p class="muted rematch-strip" role="status">Auto Battle stopped. No next match queued.</p>':'';
 const expedition=expeditionBattle?.match===b;
 const matchup=ranked&&!b.done?(b.wasPlacement?'<small class="ranked-matchup">Anonymous Commander</small>':'<small class="ranked-matchup">Anonymous Commander · '+b.ranked.opponentRank+' · '+number(b.ranked.opponent)+' Elo · Lv '+b.ranked.enemyLevel+(b.ranked.enemyRarity?' · Up to '+b.ranked.enemyRarity:'')+' · '+b.ranked.enemyGear+' equipped</small>'):'';
 const placement=b.done&&b.onlineResult&&currentPlacement(b.onlineResult);
 const assigned=b.wasPlacement&&placement?.complete;
 const rank=ranked&&b.done&&(!placement||placement.complete)?rankReveal(b.ranked):null;
 const celebrate=assigned||(rank?.promoted&&!b.wasPlacement);
 const announceRank=celebrate&&performance.now()<(b.rankAnimationUntil??0);
 const elo=placement&&!placement.complete?placementSummary(placement):rank?'<div class="ranked-result'+(celebrate?' ranked-promoted':'')+(announceRank?' rank-animate':'')+'" style="--rank-color:'+rank.color+'">'+
  (assigned?'<small class="rank-up-label">Rank assigned · 10 / 10</small>':celebrate?'<small class="rank-up-label">Rank up</small>':'')+'<strong class="rank-name">'+rank.name+'</strong>'+
  (assigned?'<small>'+number(b.ranked.after)+' starting Elo</small>':'<small><b>'+(b.ranked.delta>0?'+':'')+b.ranked.delta+' Elo</b> · '+number(b.ranked.after)+' Elo total</small>')+'</div>':'';
 const board='<section class="screen" id="fight-board">'+arenaMarkup(b)+'</section>';
 if(dedicated||competitiveStage(b.stage)){
  const label=dedicated?battleModeTitle[autoBattleWindow.mode]+' Auto Battle':b.name;
  const heading='<div class="battle-heading"><h2 tabindex="-1">'+label+'</h2>'+
   button('Speed ×'+activeBattleSpeed(b,speed),'speed','','speed-control')+'</div>';
  const summary=b.done?'<section class="auto-battle-result-overlay"><div class="auto-battle-result" role="status"><strong>'+(b.won?'Victory':'Defeat')+'</strong>'+
   battleMvpMarkup(b)+'<p>+'+money(b.reward)+' · +'+b.xp+' XP</p>'+elo+(dedicated?queue:'')+
   (rankedNotice&&!rankedAutoConnecting?'<p role="status">'+escapeOnline(rankedNotice)+'</p>':'')+'</div></section>':'';
  return autoBattlePanel(heading,'<div class="auto-battle-stage">'+board+summary+'</div>');
 }
 const result=b.done&&!expedition?'<section class="box battle-result"><div role="status"><h3>'+(b.won?'Victory':'Defeat')+'</h3>'+battleMvpMarkup(b)+('<p>+'+money(b.crewHull!=null?(b.paidUnits??0):b.reward)+' · +'+b.xp+' XP</p>')+cargoReturnNote(b)+rewardCards(b)+cacheCargoNote(b)+elo+'</div>'+
  (mode?
   '<div class="pair">'+button('Open Packs','tab','packs')+button('Upgrade Team','tab','fates')+'</div>'+queue+
   button(rankedPending&&b.onlineResult?'Finding match…':'Play Next Now',mode.action,'','primary wide',Boolean(rankedPending&&b.onlineResult))+
   (b.onlineResult&&rankedNotice&&!rankedAutoConnecting?'<p class="rematch-strip" role="status">'+escapeOnline(rankedNotice)+'</p>':'')+
   (auto||b.onlineResult&&(rankedWaitTimer||rankedAutoConnecting)&&autoBattleEnabled(b)?button('Stop auto-rematch','stop-rematch','','wide'):'')+
   button('Back to battle menu','battle-menu','','wide'):
   (b.won?button(frontier||b.stage==='detour'?'Continue voyage':'Return to Charter','tab','charter','primary wide'):
    button(b.stage==='detour'?'Retry side quest':'Retry expedition','stage',b.stage==='detour'?'detour:'+b.galaxy:frontier?'frontier:'+b.galaxy:b.stage,'primary wide')+button('Back to Charter','tab','charter','wide'))+
   '<div class="pair">'+button('Open Charter Packs','charter-packs')+button('Upgrade Crew','hangar')+'</div>'+
   button('Unranked','unranked','','wide')+button('Back to battle menu','battle-menu','','wide'))+'</section>':'';
 const title='<div class="battle-heading"><h2>'+b.name+'</h2>'+(!b.done?'<div class="battle-heading-controls">'+(expedition?'':button('Speed ×'+speed,'speed','','speed-control'))+(!expedition&&mode?autoBattleEnabled(b)?button('Stop Auto Battle','stop-rematch','','speed-control'):'<small class="auto-battle-off" role="status">Auto Battle off</small>':'')+'</div>':'')+'</div>';
 const triangleBonus=b.triangleProfiles?'<p class="muted triangle-battle-bonus">Triangle synergy: You ×'+b.triangleProfiles.allies.boost.toFixed(2)+' · Rival ×'+b.triangleProfiles.enemies.boost.toFixed(2)+'</p>':'';
 return title+triangleBonus+matchup+result+board;
}
function soundIcon(){
 const wave=sound.enabled?'<path d="M14.7 8.2a5 5 0 0 1 0 7.6m2.6-10a8.3 8.3 0 0 1 0 12.4"/>':'<path d="m15 10 5 5m0-5-5 5"/>';
 return '<span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 5.8 6.5 10H3.5v4h3l5 4.2z"/>'+wave+'</svg></span>';
}
function fatesPage(){
 const showingItems=tab==='items';
 return '<h2>Fates</h2><nav class="fates-page-nav" aria-label="Fates categories">'+
  '<button type="button" data-action="fates-page" data-val="fates" aria-pressed="'+!showingItems+'">Gods</button>'+
  '<button type="button" data-action="fates-page" data-val="items" aria-pressed="'+showingItems+'">Items</button></nav>'+
  (showingItems?showItems():showFates());
}
let fitPackScreen;
function render(){
 const merchantScroll=tab==='merchant'&&app.dataset.packView==='merchant'?app.querySelector('#screen')?.scrollTop??0:0;
 portraitChoices=godPortraitChoices(s.owned,f=>fateStatsAt(s,f));
 let screen=tab==='home'?showHome():tab==='leaderboard'?showLeaderboard():tab==='merchant'?showMerchant():tab==='network'?showNetwork():tab==='packs'?showPacks():(tab==='fates'||tab==='items')?fatesPage():tab==='charter'?showCharter():tab==='consumables'?showConsumables():showBattle();
 const showingExpedition=Boolean(expeditionMode&&(tab==='charter'||tab==='battle'&&expeditionBattle?.match===b));
 const showingAutoBattle=tab==='battle'&&compactBattleOpen();
 if(showingExpedition)screen=expeditionWindow(screen);
 app.classList.toggle('pack-expedition-window',showingExpedition);
 if(expeditionControls.hidden===showingExpedition)expeditionControls.hidden=!showingExpedition;
 if(showingExpedition&&expeditionStop.textContent!==expeditionStopLabel())expeditionStop.textContent=expeditionStopLabel();
 app.classList.toggle('pack-auto-battle-window',showingAutoBattle);
 document.querySelector('#pack-corner').hidden=!gameReady||showingExpedition||showingAutoBattle;
 app.innerHTML='<header class="pack-player-header"><div class="player-identity"><h1 class="pack-header-title"><img class="pack-header-logo" src="./assets/pack-chrome-splash.webp" width="1199" height="400" alt="PACK" decoding="async"></h1><div class="commander-identity"><button type="button" class="commander-avatar" data-action="profile-avatar" aria-label="Change Commander Portrait" aria-haspopup="dialog">'+profilePortrait(displayFate(portraitChoices,profilePreferences(s.profileDisplay).avatar),'commander-icon')+'</button><div class="commander-name"></div></div><small class="eyebrow player-level">Level '+s.level+'</small></div><div class="header-right"><div class="money commerce-balances"><div class="header-units"><strong>'+money(s.units)+'</strong> <small class="eyebrow">Units</small></div><small class="gem-header" data-gem-total>'+number(gemTotal())+' Gems</small></div><div class="header-actions"><button type="button" class="sound-toggle" data-action="sound" aria-label="Sound effects" aria-pressed="'+sound.enabled+'" title="Sound '+(sound.enabled?'on':'off')+'">'+soundIcon()+'</button><button type="button" class="progress-save" data-action="save-progress" aria-label="Save Progress" title="Save Progress" aria-disabled="'+Boolean(account.manualRemaining())+'">'+onlineSaveIcon+'<span>Save</span></button></div></div></header><p id="pack-save-notice" class="pack-save-notice" role="status">'+escapeOnline(account.notice())+'</p>'+
 '<progress class="xp" max="'+xpForNextLevel(s.level)+'" value="'+s.xp+'" aria-label="Level progress" aria-valuetext="'+s.xp.toLocaleString()+' of '+xpForNextLevel(s.level).toLocaleString()+' XP"></progress><div class="screen'+(tab==='consumables'?' box consumables-screen':'')+'" id="screen">'+screen+'</div><footer>PACK · Early Access '+PACK_RELEASE+' · '+(account.signedIn()?'Online account':saveOk?'Local save':'Save unavailable')+'</footer>';
 app.querySelector('.commander-name').textContent=s.accountName;
 const leader=app.querySelector('.leaderboard-commander');if(leader)leader.textContent=s.accountName;
 const wallpaper=byFateName.get(displayFate(portraitChoices,profilePreferences(s.profileDisplay).wallpaper)?.name);
 const showBackdrop=tab==='home'&&Boolean(wallpaper);
 app.classList.toggle('has-home-wallpaper',showBackdrop);
 app.classList.toggle('pack-fit-page',tab==='packs');
 homeBackdrop.hidden=!showBackdrop;
 if(showBackdrop&&homeBackdrop.dataset.fate!==wallpaper.slug){
  const full='./assets/'+fatePortraitPath(wallpaper.slug,true),fallback='./assets/'+fatePortraitPath(wallpaper.slug);
  homeBackdrop.style.setProperty('--home-scene','url("'+full+'")');
  homeBackdrop.innerHTML='<img class="home-wallpaper" alt="" decoding="async" src="'+full+'">';
  const backdropImage=homeBackdrop.querySelector('img');
  backdropImage.onerror=()=>{backdropImage.onerror=null;backdropImage.src=fallback;homeBackdrop.style.setProperty('--home-scene','url("'+fallback+'")');};
  homeBackdrop.dataset.fate=wallpaper.slug;
 }else if(!showBackdrop&&homeBackdrop.dataset.fate){
  homeBackdrop.replaceChildren();homeBackdrop.style.removeProperty('--home-scene');delete homeBackdrop.dataset.fate;
 }
 if(wallpaper)sections.style.setProperty('--menu-wallpaper','url("./assets/'+fatePortraitPath(wallpaper.slug)+'")');
 else sections.style.removeProperty('--menu-wallpaper');
 for(const btn of sections.querySelectorAll('button[data-nav]')){
  if(btn.dataset.nav===(tab==='items'?'fates':tab))btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');
 }
 app.dataset.packView=tab;
 if(tab==='merchant')app.querySelector('#screen').scrollTop=merchantScroll;
 tomeGuide.schedule();
 if(tab==='packs'&&!pulls.length)updateBulkPrices();
 const pageControls=document.querySelector('#pack-screen-pager');
 if(pageControls){
  fitPackScreen??=createScreenPages({app,dock:document.querySelector('#pack-corner'),menu,pager:pageControls});
  fitPackScreen(tab+(tab==='packs'?(pulls.length?':reveal':':shop'):tab==='merchant'?':'+merchantTab:tab==='consumables'?':'+consumableSection:tab==='charter'?':'+(colonyOpen?'colony':carrierOpen?'carrier':fleetOpen?'fleet':'chart'):tab==='battle'?':'+(b?'match':'setup'):''));
 }
}
function cancelBattleFrame(){
 if(timer===undefined)return;
 if(battleTimerHidden)clearTimeout(timer);else cancelAnimationFrame(timer);
 timer=undefined;
}
function schedule(){
 cancelBattleFrame();
 if(!b||b.done)return;
 battleTimerHidden=document.hidden;
 timer=battleTimerHidden?setTimeout(tick,65):requestAnimationFrame(tick);
}
function tick(){
 if(!b||b.done)return;
 const now=performance.now(),delta=Math.min(100,Math.max(0,now-lastTick));lastTick=now;
 const current=b,playbackSpeed=activeBattleSpeed(current,speed),wave=current.wave,alive=[...b.a,...b.e].filter(f=>f.cur>0).length;
 let finished;
 if(current.onlineResult){
  finished=Boolean(stepOnline(current,delta*playbackSpeed));
  if(finished){
   current.done=true;current.won=current.onlineResult.won;current.ranked=current.onlineResult.ranked;
   // The server settles Elo; the verified outcome is paid once before playback.
  }
 }else if(current.galaxy){
  // Run fixed combat steps at the selected playback speed.
  let rest=Math.min(800,(current.expeditionFrameDebt??0)+delta*speed);
  const until=performance.now()+7,events=[];
  try{
   finished=false;
   while(!finished&&rest>=40&&performance.now()<until){
    rest-=40;finished=advanceBattle(s,current,40);
    events.push(...current.actions.slice(-48));
   }
  }catch(error){
   console.error('Expedition could not finish a combat step.',error);
   // Do not leave a permanent live-looking arena. A failed simulation
   // can re-enter the arrived encounter from the route.
   if(!current.done){
    cancelBattleFrame();b=null;go('charter');
    return voyageInterrupted('Combat was interrupted. Tap the current objective to try again.');
   }
   finished=true;
  }
  current.expeditionFrameDebt=finished?0:rest;current.actions=events.slice(-48);
 }else finished=advanceBattle(s,current,delta*playbackSpeed);
 if(finished){
  if(current.stage==='frontier'&&current.won)navNotice='Contact cleared · '+current.name;
  save();
  if(current.expeditionWindowStopped){
   if(expeditionBattle?.match===current)expeditionBattle=null;
   b=null;navNotice=current.won?'Battle finished. Expedition stopped.':'Battle lost. Expedition stopped.';
   if(tab==='charter'||tab==='battle')render();
   return;
  }
  if(tab==='battle'){
   clearTimeout(finishingTimer);
   finishingTimer=setTimeout(()=>{
    if(b!==current||tab!=='battle')return;
    if(current.stage==='ranked'&&(current.wasPlacement?currentPlacement(current.onlineResult)?.complete:rankReveal(current.ranked).promoted)){current.rankAnimationUntil=performance.now()+950;sound.play('rank-promotion');}
    if(autoBattleEnabled(current))rematch.start(current);
    else if(expeditionBattle?.match===current){
     if(!current.won||current.cargoReturned)autoExpedition=false;
     if(document.hidden||!sections.hidden)return leaveExpeditionBattle();
     expeditionBattle.title=current.won?'Victory':'Defeat';
     render();
     if(s.banditEncounter)return openBanditDecision();
     return openExpeditionReward(expeditionBattle,hidesAutoPopups()?'':expeditionLoot(current)+planetDiscoveryNote()+galaxyMilestoneNote(current)+
      (current.lostShip?'<p>Starship '+current.lostShip+' destroyed. The ship, crew, and everything aboard were recorded in Carrier → Rest in Peace.</p>':'')+
      (current.casualties?.length?'<ul aria-label="Crew status">'+current.casualties.map(c=>'<li>'+c.name+' · '+c.condition.toUpperCase()+'</li>').join('')+'</ul>':'')+
      (current.detourReward?.discovered?'<p>A new side quest opened up from this stop.</p>':''));
    }
    render();

   },Math.max(160,600/playbackSpeed));
  }else{
   const moneyTag=app.querySelector('.money strong');if(moneyTag)moneyTag.textContent=money(s.units);
   const xp=app.querySelector('.xp');if(xp)xp.value=s.xp;
   const level=app.querySelector('.player-level');if(level)level.textContent='Level '+s.level;
  }
 }
 schedule();
 // Arm the next frame or finish timer before painting. A browser's rejected
 // cosmetic animation must never stop an active fight or its reward.
 if(tab==='battle'&&!document.hidden){
  const compactEffects=Boolean(current.galaxy&&(speed>=4||current.a.length>=7||current.wave>1));
  if(!current.simpleArena){
   current.pendingPaintActions=[...(current.pendingPaintActions??[]),...current.actions].slice(-96);
   const waveDirty=wave!==current.wave||(current.paintedWave??1)!==current.wave;
   if(finished||waveDirty||!current.paintAt||now-current.paintAt>=(compactEffects?46:27)){
    current.paintAt=now;
    const actions=current.actions;current.actions=current.pendingPaintActions;
    current.pendingPaintActions=[];
    try{
     const panel=app.querySelector('#fight-board');
     if(panel){paintArena(panel,current,playbackSpeed,{compactEffects});current.paintedWave=current.wave;}
    }catch(error){
     current.simpleArena=true;
     console.warn('Battle effects paused; simulation is still running.',error);
    }finally{current.actions=actions;}
   }
  }
  if(current.simpleArena&&(!current.simpleArenaAt||now-current.simpleArenaAt>=50||finished)){
   current.simpleArenaAt=now;
   const panel=app.querySelector('#fight-board');
   if(panel)try{paintArena(panel,current,playbackSpeed,{simple:true});}
   catch(error){console.warn('Battle display could not refresh.',error);}
  }
  try{
  if(finished){
   const celebrates=current.stage==='ranked'&&(current.wasPlacement?currentPlacement(current.onlineResult)?.complete:rankReveal(current.ranked).promoted);
   if(!celebrates)sound.play(current.won?'win':'loss');
  }
  else if(current.actions.length){
   const k=current.actions.find(a=>!a.secondary)?.kind??current.actions[0].kind;
   if(k!=='projectile-miss'&&(!compactEffects||!current.effectSoundAt||now-current.effectSoundAt>115)){
    current.effectSoundAt=now;sound.play([...b.a,...b.e].filter(f=>f.cur>0).length<alive?'knockout':k.endsWith('-launch')?'ability':k.includes('heal')?'heal':['redirect','shield','cover'].includes(k)?'guard':['ward','word','weaken','interrupt','backstab','interrupted'].includes(k)?'ability':'hit');
   }
  }
  }catch(error){console.warn('Battle audio unavailable.',error);}
 }

}
function begin(stage,galaxy=s.galaxy,fromExpedition=false,{autoRun}={}){
 if(s.banditEncounter)return openBanditDecision();
 if(stage!==null&&stage!=='ranked'&&stage!=='unranked'&&!fleetReady()){fleetOpen=true;carrierOpen=false;colonyOpen=false;fleetNote='Equip a crewed starship before departing.';return go('charter');}
 if(b&&!b.done){go('battle');return;}
 const keepAutoOff=tab==='battle'&&b?.done&&b.stage===stage&&b.autoRematchStopped;
 const next=createBattle(s,stage,Math.random,galaxy,{basicActionKits:true,rankedChallenge:stage==='ranked',rankedElite:stage==='ranked',itemAbilityScaling:stage==='ranked'||stage==='unranked',
  opponentElo:stage==='unranked'&&account.signedIn()?account.profile()?.elo:undefined});
 if(!next){if(fromExpedition)voyageInterrupted('Could not start this encounter. Tap the objective again to retry.');return;}
 stopRematch();clearTimeout(finishingTimer);
 b=next;if(autoRun!==undefined||keepAutoOff)b.autoRematchStopped=autoRun===undefined?true:!autoRun;if(fromExpedition)expeditionBattle={kind:'battle',match:next};
 sound.cue('start');go('battle',fromExpedition);lastTick=performance.now();schedule();
}
const silverDialog=document.querySelector('#silver-entry-dialog');
let pendingSilver=null;
function warnSilver(opener,label,accept){
 if(silverDialog.open)return;
 pendingSilver={opener,accept};stopExpedition();
 silverDialog.returnValue='cancel';
 silverDialog.querySelector('[value="enter"]').textContent=label;
 silverDialog.showModal();
}
silverDialog.addEventListener('close',()=>{
 const request=pendingSilver;pendingSilver=null;
 if(!request)return;
 if(silverDialog.returnValue==='enter')request.accept();
 else if(request.opener.isConnected)request.opener.focus({preventScroll:true});
});
function travelToGalaxy(val){
 if(tab!=='charter'||fleetLocked()||s.galaxy===val)return;
 const departing=chartSnapshot();
 if(!selectGalaxy(s,val))return;
 stopExpedition();expeditionReward=null;navNotice='';vacantDiscovery=null;save();sound.cue('tick');renderChartShift(departing);
 app.querySelector('[data-action="open-galaxy-picker"]')?.focus({preventScroll:true});
}
function shipOrderState(id){
 const now=Date.now(),active=s.fleet.activeHull===id,assigned=s.fleet.orders?.[id]?.galaxy??null;
 const busy=Boolean(shipRepairUntil(s.fleet,id,now)||shipLogistics(s.fleet,id,now)?.partyUntil);
 const ready=!fleetLocked()&&!busy&&shipHasPilot(s.fleet,id);
 return {active,assigned,canEquip:ready&&!active&&!assigned,canDispatch:ready&&!active};
}
function drawShipRetirement(view){
 const q=view.quote;
 const header='<div class="dialog-top"><h2 id="charter-picker-title" tabindex="-1">Retire '+escapeOnline(q.callSign)+'?</h2>'+button('Cancel','charter-picker-close')+'</div>';
 const rows=q.rows.map(c=>'<li><span>'+escapeOnline(c.name)+' · Lv '+c.lv+'</span><strong>'+money(c.value)+'</strong></li>').join('');
 charterPickerDialog.innerHTML=header+'<p>This permanently removes the hull, assigned crew, ship parts, and any gear or cargo still aboard. Unequip gear you want to keep before confirming.</p>'+
  (view.error?'<p role="status">'+escapeOnline(view.error)+'</p>':'')+
  '<ul class="ship-retirement-values">'+rows+'</ul><dl class="ship-retirement-values">'+
  '<div><dt>Ship and contents</dt><dd>'+money(q.contents)+'</dd></div>'+
  '<div><dt>'+number(q.expeditions)+' successful expeditions × '+number(RETIRE_UNITS_PER_VOYAGE)+'</dt><dd>'+money(q.bonus)+'</dd></div>'+
  '<div><dt>Unclaimed ship earnings</dt><dd>'+money(q.unclaimed)+'</dd></div></dl>'+
  button('Confirm Retirement · '+money(q.total),'confirm-ship-retirement',q.hull,'wide ship-retire-confirm');
}
function drawShipOrders(view){
 const {id,destinations}=view,ship=editorShip(id);
 const {active,assigned,canEquip,canDispatch}=shipOrderState(id);
 const header='<div class="dialog-top"><h2 id="charter-picker-title" tabindex="-1">'+(destinations?'Order to Galaxy':'Order Starship')+'</h2>'+
  button(destinations?'Back':'Close',destinations?'charter-picker-back':'charter-picker-close')+'</div>';
 const current=ship&&starshipStatus(s.fleet,id);
 const status=ship?'<p class="ship-orders-label"><strong>'+escapeOnline(ship.callSign)+'</strong>'+shipActivityMarkup(id,current)+'<span data-orders-status>'+escapeOnline(statusLine(current))+'</span></p>':'<p>This ship is no longer available.</p>';
 if(destinations){
  charterPickerDialog.innerHTML=header+status+(ship?'<div class="galaxy-picker ship-order-galaxies" role="group" aria-label="Choose a galaxy for this starship">'+unlockedGalaxyIds(s).map(g=>
   '<button type="button" data-action="dispatch-ship-galaxy" data-val="'+g+'"'+(!canDispatch||g===assigned?' disabled':'')+'>'+
   galaxyArtwork(g)+'<strong>'+galaxyMeta(g).name+'</strong>'+(g===assigned?'<small>Current orders</small>':'')+'</button>').join('')+'</div>':'');
  return;
 }
 charterPickerDialog.innerHTML=header+status+(ship?'<div class="ship-order-actions">'+
  button('Order to Galaxy','show-ship-galaxies',id,'wide',!canDispatch)+
  button('Return to Carrier',active?'return-primary-ship':'recall-spare-ship',id,'wide ship-order-return',fleetLocked()||(!assigned&&!active))+
  button(active?'Primary Starship Equipped':'Equip as Primary Starship Crew','equip-active-ship',id,'wide',!canEquip)+
  (current.state==='repair'?timeSkipButton('repair',id,current.nextAt):
   current.state==='party'?timeSkipButton('party',id,current.nextAt):
   assigned?timeSkipButton('passive',id,current.nextAt):'')+
  '</div>':'');
}
function handleShipOrder(view,btn){
 const {id}=view,{action,val}=btn.dataset;
 if(tab!=='charter'||fleetLocked()||!editorShip(id))return;
 const {active,assigned,canEquip,canDispatch}=shipOrderState(id);
 if(action==='show-ship-galaxies'&&canDispatch){
  view.destinations=true;drawCharterPicker();charterPickerDialog.scrollTop=0;charterPickerDialog.querySelector('h2')?.focus();return;
 }
 if(action==='equip-active-ship'&&canEquip){
  closeEditor();return applyFleetOrder(action,id);
 }
 if(action==='recall-spare-ship'&&assigned){
  closeEditor();return applyFleetOrder(action,id);
 }
 if(action==='return-primary-ship'&&active){
  closeEditor();
  if(!equipStarship(s.fleet,null))return;
  fleetNote='Starship returned to the Carrier.';save();sound.cue('carrier-ready');render();
  app.querySelector('[data-action="open-ship-orders"][data-val="'+id+'"]')?.focus({preventScroll:true});return;
 }
 if(action!=='dispatch-ship-galaxy'||!canDispatch||assigned===val||!galaxyUnlocked(s,val))return;
 const dispatch=()=>{closeEditor();applyFleetOrder('command-spare-ship',id,val);};
 if(facesGods(val))return warnSilver(btn,'Dispatch to Silver Galaxy',dispatch);
 dispatch();
}
function applyFleetOrder(action,id,target){
 if(tab!=='charter'||fleetLocked())return;
  const changed=action==='equip-active-ship'?equipStarship(s.fleet,id):action==='recall-spare-ship'?recallStarship(s,id):commandStarship(s,id,target);
  if(!changed){save();if(action==='command-spare-ship'&&s.fleet.orders?.[id]?.galaxy===target){fleetNote='Already exploring '+galaxyMeta(target).name+'.';render();}return;}
  fleetNote=action==='equip-active-ship'?'Active starship equipped.':action==='recall-spare-ship'?'Starship returned to the Carrier.':'Starship dispatched to '+galaxyMeta(target).name+'.';
  if(carrierOpen&&action==='recall-spare-ship')carrierNote=fleetNote;
  save();sound.cue('tick');render();
  app.querySelector('[data-action="open-ship-orders"][data-val="'+id+'"]')?.focus({preventScroll:true});return;
}
const enemyFateDialog=document.querySelector('#enemy-fate-dialog');
let enemyFateOpener=null;
enemyFateDialog.addEventListener('close',()=>{
 if(enemyFateOpener?.isConnected)enemyFateOpener.focus({preventScroll:true});
 enemyFateOpener=null;
});
function handleGameClick(e){
 const btn=e.target.closest('button[data-action]');if(!btn||btn.disabled)return;
 const {action,val}=btn.dataset,id=Number(val);
 if(action==='inspect-enemy-fate'){
  if(tab!=='battle'||enemyFateDialog.open)return;
  const details=enemyFateDetails(b,id);if(!details)return;
  enemyFateOpener=btn;enemyFateDialog.innerHTML=details;enemyFateDialog.showModal();return;
 }
 if(action==='open-time-skip')return openTimeSkip(btn);
 if(action==='shop-reload')return location.reload();
 if(commerceBusy||commerceNeedsReload)return;
 if(action==='save-progress'){void account.manualSave();updateSaveCooldown();return;}
 if(action==='auto-fill-gods'&&['fates','battle'].includes(tab)&&s.owned.length&&!fleetLocked()&&!rankedPending){
  const result=autoFillGods(s);
  squadFillNotice=result.changed?'Auto Fill: '+result.team+' deployed, '+result.gear+' new '+(result.gear===1?'item':'items')+' equipped.'+(result.unequipped?' '+result.unequipped+' unequipped from departing Fates.':''):'Your squad is already set. No compatible spare items fit.';
  if(result.changed){save();sound.cue('claim');}
  render();app.querySelector('[data-action="auto-fill-gods"]')?.focus({preventScroll:true});return;
 }
 if(action==='auto-fill-ship'&&editAllowed(id)&&!charterPickerDialog.open){
  const report=autoFillStarship({fleet:structuredClone(s.fleet)},id);
  charterPicker={id,opener:btn,editor:true,page:0,type:'loadout',...(report.changed?{fillReview:report}:{fillNotice:starshipFillMessage(report)})};
  drawCharterPicker();charterPickerDialog.showModal();document.documentElement.classList.add('fate-modal-open');
  charterPickerDialog.querySelector('h2')?.focus({preventScroll:true});return;
 }
 if(action==='merchant-tab'&&tab==='merchant'&&['charter','god','consumables','gem'].includes(val)){
  merchantTab=val;merchantNotice='';render();app.querySelector('#screen')?.scrollTo(0,0);return;
 }
 if(action==='merchant-refresh'&&tab==='merchant')return void refreshMerchantShop(val);
 if(action==='merchant-buy-units'||action==='merchant-buy-gems'){
  if(tab==='merchant'&&merchantTab!=='gem')void merchantPurchase(val,action.endsWith('gems')?'gems':'units',Number(btn.dataset.marketCost));return;
 }
 if(action==='stripe-gems'){
  if(tab==='merchant'&&merchantTab==='gem')void startGemCheckout(id);return;
 }
 if(action==='bulk-open-units'||action==='bulk-open-gems')return void purchaseBulkPacks(action.endsWith('gems')?'gems':'units',btn);
 if(action==='pack-count'){
  if(!shopAvailable()||tab!=='packs'||pulls.length)return;
  if(!BULK_PACK_PRESETS.includes(id))return;
  bulkPackCount=id;bulkPackNotice='';
  const notice=app.querySelector('[data-bulk-notice]');if(notice)notice.textContent='';
  rememberPackQuantity();
  sound.cue('tick');updateBulkPrices();return;
 }
 if(action==='online-account')return account.open();
 if(action==='sign-out-pack')return void account.logout();
 if(action==='tome-guide')return tomeGuide.preview();
 if(action==='pack-privacy')return document.querySelector('#pack-privacy-dialog').showModal();
 if(action==='delete-pack-account'&&account.signedIn()){
  deleteForm.reset();deleteForm.querySelector('[data-delete-status]').textContent='';
  return deleteDialog.showModal();
 }
 if(action==='view-leaderboard'&&account.signedIn())return go('leaderboard');
 if(action==='view-public-commander'&&['home','leaderboard'].includes(tab))return void openPublicCommander(val,btn);
 if(action==='leaderboard-page'&&tab==='leaderboard'&&Number.isInteger(id)&&id>=0)return void account.loadBoard(id);
 if(action==='review-collection-fusion')return openBulkFusion(val);
 if(action==='profile-avatar'||action==='profile-wallpaper')return openProfilePicker(action==='profile-avatar'?'avatar':'wallpaper',btn);
 if(action==='change-commander-name'&&tab==='network')return openRename();
 if(action==='reset-progress'&&tab==='network'){
  resetDialog.querySelector('p').textContent=account.signedIn()?'This clears your cloud adventure progress, Fates, fleet, Units, and local ranked practice. Your account, commander name, and online rank stay.':'This permanently clears the Fates, fleet, Units, and ranked progress saved in this browser. Your commander name stays.';
  resetDialog.querySelector('[role="alert"]').textContent='';resetDialog.showModal();document.documentElement.classList.add('fate-modal-open');return;
 }
 if(action==='anonymous-commander'){
  if(tab!=='battle'||b)return;
  const enabled=s.anonymousCommander=!s.anonymousCommander;
  save();btn.setAttribute('aria-checked',String(enabled));btn.querySelector('small').textContent=enabled?'On':'Off';
  sound.cue('menu-select');return;
 }
 if(action==='sound'){
  sound.set(!sound.enabled);btn.setAttribute('aria-pressed',String(sound.enabled));btn.title='Sound '+(sound.enabled?'on':'off');btn.innerHTML=soundIcon();
  sound.cue('menu-select');refreshVoiceControls();return;
 }
 if(action==='pack-odds'){
  if(tab!=='packs'||pulls.length||packOddsDialog.open)return;
  packOddsDialog.innerHTML=packOdds();packOddsDialog.showModal();return;
 }
 if(action==='pack-settings'){
  refreshVoiceControls();packSettings.showModal();document.documentElement.classList.add('fate-modal-open');return;
 }
 if(action==='tab'){sound.cue('tick');return go(val);}
 if(tab==='consumables'&&action==='inventory-bonuses'){
  if(!bonusesDialog.open){
   bonusesDialog.querySelector('[data-discount-targets]').hidden=true;
   bonusesDialog.querySelector('[data-bonus-tracker]').hidden=false;
   refreshBonusDialog();
   bonusesDialog.showModal();
  }
  return;
 }
 if(tab==='consumables'&&action==='consumable-category'){
  if(!['god','charter'].includes(val))return;
  if(consumableSection===val)return;
  sound.cue('menu-select');consumableSection=val;render();return;
 }
 if(tab==='consumables'&&action==='inspect-maraca'){
  if(charterCardDialog.open)return;
  charterCardFocus=btn;maracaDialog={key:val,pick:false,page:0,amount:1};
  if(drawMaracaDialog()===false){maracaDialog=null;charterCardFocus=null;return;}
  charterCardDialog.showModal();document.documentElement.classList.add('fate-modal-open');
  charterCardDialog.querySelector('h2')?.focus({preventScroll:true});return;
 }
 if(['claim-ship-units','claim-all-fleet-units'].includes(action)){
  if(tab!=='charter'||!fleetOpen)return;
  refreshFleet(false);
  const units=claimFleetUnits(s,action==='claim-ship-units'?id:null);
  if(units){fleetNote='Claimed '+money(units)+' from your fleet.';sound.cue('claim');save();render();}
  return;
 }
 if(action==='fates-page'){
  if((tab!=='fates'&&tab!=='items')||(val!=='fates'&&val!=='items')||tab===val)return;
  sound.cue('menu-select');go(val);app.querySelector('.fates-page-nav [aria-pressed=true]')?.focus({preventScroll:true});return;
 }
 if(action==='stage')return val.startsWith('detour:')?begin('detour',val.split(':')[1],true):val.startsWith('frontier:')?begin('frontier',val.split(':')[1]):begin(id);
 if(action==='open-galaxy-picker')return openGalaxyPicker();
 if(action==='galaxy'){
  if(tab!=='charter'||fleetOpen||carrierOpen||colonyOpen||fleetLocked()||autoExpedition||!galaxyUnlocked(s,val))return;
  if(expeditionGalaxyDialog.open)expeditionGalaxyDialog.close();
  if(s.galaxy===val)return;
  const opener=app.querySelector('[data-action="open-galaxy-picker"]')??btn;
  if(facesGods(val))return warnSilver(opener,'Enter Silver Galaxy',()=>travelToGalaxy(val));
  return travelToGalaxy(val);
 }
 if(action==='expedition-objective'){
  const {arrived,detour}=charterLocation();
  const command=chartObjectiveCommand(val,{arrived,detour,ready:tab==='charter'&&!fleetOpen&&!carrierOpen&&!colonyOpen&&!warp&&fleetReady()&&!(b&&!b.done)});
  if(command&&!autoExpedition){
   if(!expeditionMode){expeditionMode='manual';menuState(false);render();window.scrollTo(0,0);}
   return runExpedition(command);
  }
  return;
 }
 if(action==='open-expedition-window'||action==='expedition-go'){
  if(tab!=='charter'||fleetOpen||carrierOpen||colonyOpen||warp||!fleetReady()||b&&!b.done||autoExpedition)return;
  if(!expeditionMode){
   expeditionMode='manual';menuState(false);render();window.scrollTo(0,0);
   if(s.banditEncounter)return openBanditDecision();
   if(action==='open-expedition-window'||!val)return;
  }
  return runExpedition(val);
 }
 if(action==='resume-expedition-encounter'&&expeditionBattle?.match===b&&b&&!b.done){
  b.expeditionWindowStopped=false;expeditionMode='manual';return go('battle',true);
 }
 if(action==='blue21-open')return openBlueTwentyOne();
 if(action==='vowrail-open')return openVowrailBounty();
 if(action==='vowrail-decline')return leaveVowrailBounty();
 if(action==='leave-derelict')return abandonTerminal();
 if(action==='expedition-options')return openExpeditionOptions();
 if(action==='skip-expedition-minigames'||action==='hide-expedition-popups'){
  if((tab!=='charter'||fleetOpen||carrierOpen||colonyOpen||warp)&&!btn.closest?.('#expedition-options-dialog'))return;
  const minigames=action==='skip-expedition-minigames',enabled=minigames?(skipExpeditionMinigames=!skipExpeditionMinigames):(hideExpeditionPopups=!hideExpeditionPopups);
  try{localStorage.setItem(minigames?MINIGAME_PREF:POPUP_PREF,enabled?'1':'0');}catch{}
  btn.setAttribute('aria-checked',String(enabled));btn.querySelector('small').textContent=enabled?'On':'Off';
  sound.cue('menu-select');
  if(expeditionMode==='auto'&&enabled){
   if(minigames&&terminalDialog.open)return abandonTerminal();
   if(!minigames&&banditDialog.open)return openBanditDecision();
   if(!minigames&&rewardDialog.open)rewardDialog.close();
  }
  if(!expeditionMode&&tab==='charter')render();
  return;
 }
 if(action==='ignore-derelicts'||action==='ignore-bandit-surrenders'){
  if((tab!=='charter'||fleetOpen||carrierOpen||colonyOpen||warp )&&!btn.closest?.('#expedition-options-dialog'))return;
  let enabled;
  if(action==='ignore-derelicts'){
   if(!s.derelictHacked)return;
   enabled=skipHacking=!skipHacking;
   try{localStorage.setItem(HACK_PREF,enabled?'1':'0');}catch{}
  }else{
   enabled=s.ignoreBanditSurrenders=!s.ignoreBanditSurrenders;
   if(enabled&&!banditDialog.open)delete s.banditEncounter;
   save();
  }
  btn.setAttribute('aria-checked',String(enabled));btn.querySelector('small').textContent=enabled?'On':'Off';
  sound.cue('menu-select');return;
 }
 if(action==='auto-side-quests'){
  if((tab!=='charter'||fleetOpen||carrierOpen||colonyOpen||warp )&&!btn.closest?.('#expedition-options-dialog'))return;
  autoSideQuests=!autoSideQuests;
  try{localStorage.setItem(SIDE_QUEST_PREF,autoSideQuests?'1':'0');}catch{}
  btn.setAttribute('aria-checked',String(autoSideQuests));
  btn.querySelector('small').textContent=autoSideQuests?'On':'Off';
  sound.cue('tick');return;
 }
 if(action==='auto-expedition'){
  if(tab!=='charter'||fleetOpen||carrierOpen||colonyOpen||warp||document.hidden||!sections.hidden||charterLocation().blocked||currentDetour(s)?.failed||!fleetReady()||b&&!b.done)return;
  autoExpedition=true;expeditionMode='auto';menuState(false);render();window.scrollTo(0,0);
  return runExpedition();
 }
 if(action==='stop-expedition')return closeExpeditionWindow();
 if(action==='return-expedition'){
  stopExpedition();return leaveExpeditionBattle();
 }
 if(action==='quick')return begin(null);
 if(action==='toggle-sale-confirmation'&&tab==='network'&&R[id]){
  setFateSaleConfirmation(s,id,!confirmsFateSale(s,id));save();
  btn.setAttribute('aria-checked',String(confirmsFateSale(s,id)));
  btn.querySelector('small').textContent=confirmsFateSale(s,id)?'Confirm':'Skip';
  return;
 }
 if(action==='start-mode-battle'&&tab==='battle'&&!b&&!rankedPending&&!rankedWaitTimer&&['unranked','ranked'].includes(battleMenu)){
  const autoRun=val==='auto',mode=battleMenu;
  if(autoRun)autoBattleWindow={mode};
  if(mode==='ranked'&&account.signedIn()){void startOnlineRanked({autoRun});}
  else{
   begin(mode,s.galaxy,false,{autoRun});
   if(autoRun&&!b)stopAutoBattleWindow();
  }
  if(autoRun&&autoBattleWindowOpen())app.querySelector('.auto-battle-window h2')?.focus({preventScroll:true});
  return;
 }
 if(action==='ranked')return account.signedIn()?void startOnlineRanked():begin('ranked');
 if(action==='unranked')return begin('unranked');
 if(action==='ranked-squad'&&account.signedIn())return openOnlineRanked();
 if(action==='battle-mode'&&tab==='battle'&&!b&&!rankedPending&&['unranked','ranked'].includes(val)){
  battleMenu=val;render();window.scrollTo(0,0);app.querySelector('#screen h2')?.focus({preventScroll:true});void refreshRankedMenu();return;
 }
 if(action==='battle-menu'&&tab==='battle'&&!rankedPending){
  stopRematch();clearTimeout(finishingTimer);b=null;battleMenu='';render();window.scrollTo(0,0);app.querySelector('#screen h2')?.focus({preventScroll:true});return;
 }
 if(action==='new-unranked-battle'&&tab==='battle'&&b?.done&&b.stage==='unranked'&&!autoBattleWindowOpen()&&!rankedPending){
  battleMenu=b.stage;b=null;clearTimeout(finishingTimer);
  return begin('unranked',s.galaxy,false,{autoRun:false});
 }
 if(action==='stop-auto-battle-window'&&tab==='battle')return stopAutoBattleWindow({focus:true});
 if(action==='close-auto-battle-window'&&tab==='battle'&&b?.done)return stopAutoBattleWindow({focus:true,close:true});
 if(action==='stop-rematch'){
  if(tab!=='battle'||!stopAutoBattle(b))return;
  rematch.stop();
  if(b.onlineResult){clearTimeout(rankedWaitTimer);rankedWaitTimer=null;rankedAutoConnecting=false;rankedNotice='';s.onlineRankAuto=false;save();}
  if(!b.done){
   btn.outerHTML='<small class="auto-battle-off" role="status">Auto Battle off</small>';
   app.querySelector('[data-action="speed"]')?.focus({preventScroll:true});
  }else{
   render();app.querySelector('[data-action="'+rematchMode(b.stage).action+'"]')?.focus({preventScroll:true});
  }
  return;
 }
 if(action==='set-battle-speed'&&BATTLE_SPEEDS.includes(id))return setBattleSpeed(id);
 if(action==='speed')return setBattleSpeed(competitiveModeActive()?(speed===1?2:1):nextBattleSpeed(speed));
 if(['review-carrier-expansion','start-carrier-expansion','cancel-carrier-expansion'].includes(action)){
  if(tab!=='charter'||!carrierOpen||fleetLocked())return;
  if(action==='cancel-carrier-expansion'){carrierExpansionReview=null;render();return;}
  const quote=carrierExpansionQuote(s.fleet);
  if(action==='review-carrier-expansion'){
   if(!quote.job&&quote.cost!==null&&s.units>=quote.cost)carrierExpansionReview={tier:quote.tier,cost:quote.cost};
   render();app.querySelector('[data-action="start-carrier-expansion"]')?.focus({preventScroll:true});return;
  }
  if(beginCarrierExpansion(s,carrierExpansionReview)){
   carrierNote='Carrier upgrade started. Three plots will open in one hour.';
   sound.cue('carrier-open');save();
  }
  carrierExpansionReview=null;render();return;
 }
 if(action==='review-ship-retirement'){
  if(!editAllowed(id)||charterPickerDialog.open)return;
  const quote=shipRetirementQuote(s,id);if(!quote)return;
  charterPicker={type:'ship-retirement',id,opener:btn,quote};
  drawCharterPicker();charterPickerDialog.showModal();document.documentElement.classList.add('fate-modal-open');charterPickerDialog.querySelector('h2')?.focus();return;
 }
 if(action==='open-starship-viewer'){
  if(tab!=='charter'||fleetLocked()||charterPickerDialog.open||s.fleet.activeHull!==id||!editorShip(id))return;
  charterPicker={type:'starship-viewer',id,opener:btn};drawCharterPicker();
  charterPickerDialog.showModal();document.documentElement.classList.add('fate-modal-open');
  charterPickerDialog.scrollTop=0;charterPickerDialog.querySelector('h2')?.focus();return;
 }
 if(action==='open-ship-orders'){
  if(tab!=='charter'||fleetLocked()||charterPickerDialog.open||!editorShip(id))return;
  charterPicker={type:'orders',id,opener:btn};
  drawCharterPicker();charterPickerDialog.showModal();document.documentElement.classList.add('fate-modal-open');
  charterPickerDialog.scrollTop=0;charterPickerDialog.querySelector('h2')?.focus();return;
 }
 if(action==='preview-loadout-upgrade'&&!charterPickerDialog.open)return openLoadoutUpgrade(id,btn);
 if(action==='edit-ship-loadout'||action==='manage-fitted-card'){
  if(!editAllowed(id)||charterPickerDialog.open)return;
  const token=btn.dataset.token,context=action==='manage-fitted-card'?{type:'fitted',token}:{type:'loadout'};
  charterPicker={id,opener:btn,editor:true,page:0,review:null,...context};
  drawCharterPicker();charterPickerDialog.showModal();document.documentElement.classList.add('fate-modal-open');
  charterPickerDialog.querySelector('h2')?.focus();return;
 }
 if(action==='open-commission')return openCommissionPlan(btn);
 if(action==='open-charter-picker'){
  if(tab!=='charter'||fleetLocked()||charterPickerDialog.open)return;
  charterPicker={type:btn.dataset.picker,id,slot:btn.dataset.slot??'',page:0,opener:btn,review:null};
  if(charterPicker.type==='structure')sound.cue('carrier-open');
  drawCharterPicker();charterPickerDialog.showModal();document.documentElement.classList.add('fate-modal-open');
  charterPickerDialog.querySelector('h2')?.focus();return;
 }
 if(action==='toggle-fleet-ship'){
  if(tab!=='charter'||!fleetOpen||!s.fleet.ships.some(ship=>ship.hull===id))return;
  expandedFleetHull=expandedFleetHull===id?null:id;
  for(const row of app.querySelectorAll('[data-fleet-hull]')){
   const open=Number(row.dataset.fleetHull)===expandedFleetHull;
   row.querySelector('.fleet-ship-toggle').setAttribute('aria-expanded',String(open));
   row.querySelector('.fleet-ship-body').hidden=!open;
  }
  sound.cue(expandedFleetHull===null?'menu-close':'menu-select');
  if(expandedFleetHull!==null)btn.scrollIntoView({block:'nearest'});
  return;
 }
 if(action==='fleet-page'){
  if(tab!=='charter'||!fleetOpen||![-1,1].includes(id))return;
  const next=fleetPage(s.fleet.ships,fleetPageIndex+id);
  if(next.index===fleetPageIndex)return;
  fleetPageIndex=next.index;expandedFleetHull=null;sound.cue('tick');render();
  const head=app.querySelector('#fleet-ships-heading');head?.focus({preventScroll:true});head?.scrollIntoView({block:'start'});return;
 }
 if(action==='inspect-charter-offer'){
  if(tab!=='merchant'||merchantTab==='god')return;
  const offer=merchantStock(s)[merchantTab]?.find(q=>q.id===val);
  if(offer&&offer.category!=='god')showCharterCardDetails(offer.card,btn);return;
 }
 if(action==='inspect-colony-card'){
  const card=tab==='charter'&&colonyOpen&&planetStructure(val);
  if(card)showCharterCardDetails(planetaryCard(card),btn);return;
 }
 if(action==='inspect-fleet-card'){
  if(tab!=='charter')return;
  const card=fleetCard(s.fleet,id);
  if(card)showCharterCardDetails(card,btn,{assignedCrew:card.kind==='crew'&&Boolean(btn.closest('[data-fleet-hull]'))});return;
 }
 if(action==='hangar'){stopExpedition();fleetOpen=true;carrierOpen=false;colonyOpen=false;return go('charter');}
 if(action==='charter-section'||action==='star-chart'){
  if(tab!=='charter'||warp)return;
  sound.cue('menu-select');fleetOpen=val==='fleet';carrierOpen=val==='carrier';colonyOpen=val==='colony';colonyPlot=null;selectedPlot=null;stopExpedition();
  go('charter');app.querySelector('.charter-tabs [aria-pressed=true]')?.focus({preventScroll:true});return;
 }
 if(action.startsWith('colony-')){
  if(tab!=='charter'||!colonyOpen||fleetLocked())return;
  const selection=(s.colonies??[]).find(p=>p.id===colonySelection);
  colonyNotice='';
  if(action==='colony-open'){
   if(!s.colonies?.some(p=>p.id===val))return;
   colonySelection=val;colonyPlot=null;window.scrollTo(0,0);
  }else if(action==='colony-close'){
   colonySelection=null;colonyPlot=null;window.scrollTo(0,0);
  }else if(action==='colony-page'){
   const [group,page]=val.split(':');if(!Object.hasOwn(colonyPages,group)||!Number.isInteger(Number(page)))return;colonyPages[group]=Number(page);
  }else if(action==='colony-colonize'){
   if(selection?.id!==val||!colonizePlanet(s,val))return;
   colonyNotice=selection.name+' colonized. Nine plots are ready.';save();sound.cue('carrier-ready');
  }else if(action==='colony-plot'){
   if(!selection?.colonized||!Number.isInteger(id)||id<0||id>=selection.plots.length)return;
   colonyPlot=id;colonyPages.build=0;render();
   app.querySelector('.colony-build')?.scrollIntoView({block:'nearest'});return;
  }else if(action==='colony-install'){
   const now=Date.now();
   if(!selection||colonyPlot===null||!installPlanetStructure(s,selection.id,colonyPlot,val,now))return;
   const instant=instantBuildsActive();
   if(instant){const plot=selection.plots[colonyPlot];plot.since=now;delete plot.readyAt;}
   colonyNotice=planetStructure(val).name+(instant?' installed instantly on ':' construction started on ')+selection.name+(instant?'.':'. Ready in 10 minutes.');save();sound.cue('carrier-install');
  }else if(action==='colony-collect'){
   const income=collectColonyYield(s);if(!income.units&&!income.xp&&!income.standard)return;
   grant(s,income.units,income.xp);save();colonyNotice='Collected '+colonyIncomeText(income)+'.';sound.cue('claim');
  }else return;
  render();return;
 }
 if(action==='update-charter-cards'){
  if(tab!=='charter'||!carrierOpen||fleetLocked())return;
  const count=updateLegacyCharter(s.fleet);
  if(count){
   save();carrierNote=saveOk?(count+' older Charter '+(count===1?'card updated.':'cards updated.')+' Your fleet and progress are intact.'):'Could not save the Charter update on this device.';
   render();app.querySelector('.carrier-note')?.scrollIntoView({block:'nearest'});
  }
  return;
 }
 if(action==='carrier-plot'){
  if(tab!=='charter'||!carrierOpen||warp)return;
  const plot=carrierView(s.fleet).plots[id];if(!plot)return;
  selectedPlot=id;sound.cue('carrier-open');
  if(plot.state==='empty'){carrierNote='';render();app.querySelector('.carrier-plot[aria-pressed=true]')?.focus({preventScroll:true});return;}
  charterPicker={type:'carrier-panel',id,slot:'',page:0,review:null,opener:btn};
  drawCharterPicker();charterPickerDialog.showModal();document.documentElement.classList.add('fate-modal-open');charterPickerDialog.querySelector('h2')?.focus();return;
 }
 if(action==='charter-packs'){selectPackTier(1);return go('packs');}
 if(action==='pack-tier'){
  if(tab!=='packs'||pulls.length||![-1,1].includes(id)||!packs[packTier+id])return;
  const shop=app.querySelector('.pack-shop'),picker=shop.querySelector('.pack-picker');
  selectPackTier(packTier+id);bulkPackNotice='';saleNotice='';sound.cue('tick');
  const template=document.createElement('template');template.innerHTML=packShop();
  const next=template.content.firstElementChild;
  const incoming=next.querySelector('.pack-picker');
  // Keep both animated wrappers connected so spin and bob never restart.
  const front=picker.querySelector('.booster-front'),nextFront=incoming.querySelector('.booster-front');
  for(const side of ['.booster-front','.booster-rear']){
   picker.querySelector(side).style.setProperty('--booster-art',incoming.querySelector(side).style.getPropertyValue('--booster-art'));
  }
  const body=front.querySelector('.booster-panel-body'),nextGloss=nextFront.querySelector('.foil-gloss');
  body.querySelector('.foil-gloss')?.remove();
  if(nextGloss)body.append(nextGloss);
  for(const arrow of picker.querySelectorAll('.pack-arrow')){
   const updated=incoming.querySelector('[data-val="'+arrow.dataset.val+'"]');
   arrow.disabled=updated.disabled;
  }
  for(const el of [...shop.children])if(el!==picker)el.remove();
  for(const el of [...next.children])if(el!==incoming)shop.append(el);
  updateBulkPrices();tomeGuide.schedule();
  (app.querySelector('[data-action="pack-tier"][data-val="'+id+'"]:not(:disabled)')??
    app.querySelector('.pack-edition-title')).focus({preventScroll:true});
  return;
 }
 if(action==='starter'){
  if(tab!=='packs'||pulls.length||!claimStarter(s))return;
  save();sound.cue('claim');go('fates');app.querySelector('#screen h2')?.scrollIntoView({block:'nearest'});return;
 }
 if(['review-bulk-pull-sale','confirm-bulk-pull-sale','cancel-bulk-pull-sale'].includes(action)){
  if(tab!=='packs'||!openingComplete||!pulls.length||!bulkSummary?.batch||commerceBusy||commerceNeedsReload)return;
  if(action==='review-bulk-pull-sale'){
   const quote=bulkPullSaleQuote(s,bulkSummary.batch);if(!quote?.rows.length)return;
   sellReview=null;bulkSaleReceipt='';bulkSaleReview=quote;render();app.querySelector('#bulk-pull-sale-title')?.focus();return;
  }
  if(action==='cancel-bulk-pull-sale'){
   bulkSaleReview=null;render();app.querySelector('[data-action="review-bulk-pull-sale"]')?.focus({preventScroll:true});return;
  }
  const result=sellBulkPulls(s,bulkSummary.batch,bulkSaleReview);bulkSaleReview=null;
  if(result){
   s=result.draft;
   return returnToOpenedPackAfterSale('Sold '+number(result.rows.length)+' Fates for '+money(result.proceeds)+'.');
  }else bulkSaleReceipt='Eligible pulls changed. Review Sell All again.';
  render();app.querySelector('[data-bulk-sale-receipt]')?.focus({preventScroll:true});return;
 }else if(action==='cancel-pull-sale'){
  if(tab!=='packs'||!openingComplete||sellReview?.id!==id)return;
  const origin=sellReview.charter?'sell-charter-pull':'sell-pull';sellReview=null;render();
  app.querySelector('[data-action="'+origin+'"][data-val="'+id+'"]')?.focus({preventScroll:true});return;
 }else if(['sell-pull','confirm-pull-sale'].includes(action)){
  if(tab!=='packs'||!openingComplete||pulls.length!==1||pulls[0].kind||pulls[0].id!==id)return;
  const f=s.owned.find(card=>card.id===id),worth=fateSaleValue(f);if(!worth||isFavoriteFate(s,id))return;
  const removeFromTeam=s.team.includes(id);
  if(action==='sell-pull'&&confirmsFateSale(s,f.r)){
   sellReview={id,worth,removeFromTeam};render();app.querySelector('#pull-sale-title')?.focus({preventScroll:false});return;
  }
  if(action==='confirm-pull-sale'&&(sellReview?.id!==id||sellReview.worth!==worth||sellReview.removeFromTeam!==removeFromTeam))return;
  const skip=action==='confirm-pull-sale'&&app.querySelector('.pull-sale-review [data-skip-sale-confirmation]')?.checked===true;
  if(!sellFate(s,id,worth,{removeFromTeam}))return;
  if(skip)setFateSaleConfirmation(s,f.r,false);
  return returnToOpenedPackAfterSale('Sold '+f.name+' for '+money(worth)+'.');
 }else if(action==='turn-pack-card'){
  if(tab!=='packs'||openingComplete||!Number.isInteger(id)||!pulls[id]||pulls[id].kind)return;
  const flight=btn.closest('.flight-card.dealt');
  if(!flight)return;
  if(godPullCinematic(pulls[id])){
   btn.setAttribute('aria-label','Revealing card '+(id+1));
   revealPlayback?.startFirstCinematic(id);
   return;
  }
  if(turnPackCard(flight,pulls[id],{manual:true})){
   sound.play('card-flip');
   if(revealFast)accelerateOpeningAnimations(app.querySelector('.flight-reveal'),revealAnimations);
  }
  return;
 }else if(action==='inspect-charter-pull'){
  if(tab!=='packs'||!openingComplete)return;
  const card=pulls.find(f=>f.kind&&f.id===id);if(card)return showCharterCardDetails(card,btn);
 }else if(action==='sell-charter-pull'||action==='confirm-charter-pull-sale'){
  if(tab!=='packs'||!openingComplete||commerceBusy||commerceNeedsReload)return;
  const card=pulls.find(f=>f.kind&&f.id===id),worth=card&&fleetSaleValue(s.fleet,id,s.marketSales);
  if(!worth)return;
  if(action==='sell-charter-pull'){
   sellReview={id,worth,charter:true};bulkSaleReview=null;render();app.querySelector('#pull-sale-title')?.focus();return;
  }
  if(!sellReview?.charter||sellReview.id!==id||sellReview.worth!==worth||!sellFleetCard(s,id,worth))return;
  return returnToOpenedPackAfterSale('Sold '+card.name+' for '+money(worth)+'.');
 }else if(action==='speed-opening'){
  if(!openingComplete&&revealPlayback?.speedUp()){
   revealFast=true;btn.setAttribute('aria-disabled','true');btn.textContent='Reveal speed · 3×';
   accelerateOpeningAnimations(app.querySelector('.flight-reveal'),revealAnimations);
  }
  return;
 }else if(action==='claim'||action==='claim-carrier'){
  if(!openingComplete||!pulls.length||(action==='claim-carrier'&&!pulls[0].kind))return;
  sound.stopVoice();finishOpening();pulls=[];sellReview=null;sound.cue('claim');
  if(action==='claim-carrier'){fleetOpen=false;carrierOpen=true;colonyOpen=false;selectedPlot=null;return go('charter');}
 }

 else if(action==='inspect'){sound.cue('tick');return showInspect(id,btn);}
 else if(action==='inspect-item'){sound.cue('tick');return showItemInspect(id,btn);}
 else if(action==='shift-formation'){
  const direction=Number(btn.dataset.direction);if(!shiftSquadFate(s,id,direction))return;
  sound.cue('deploy');save();render();
  const arrows=[...app.querySelectorAll('[data-action="shift-formation"][data-val="'+id+'"]:not(:disabled)')];
  (arrows.find(a=>Number(a.dataset.direction)===direction)??arrows[0])?.focus({preventScroll:true});return;
 }
 else if(action==='equip'){if(!toggleEquip(id))return;}else return;
 save();render();
}
app.addEventListener('submit',async e=>{
 const form=e.target;
 if(form.id!=='gem-code-form')return;
 e.preventDefault();
 if(!account.signedIn()||commerceBusy||commerceNeedsReload)return;
 const input=form.elements.namedItem('code'),submit=form.querySelector('button[type="submit"]');
 const code=input.value.trim();
 const announce=message=>{
  gemCodeNotice=message;
  const status=app.querySelector('.gem-code-notice');if(status)status.textContent=message;
 };
 if(!/^[a-z0-9-]{8,48}$/i.test(code)){announce('Check the code and try again.');return;}
 commerceBusy=true;input.readOnly=true;submit.disabled=true;announce('Checking code…');
 try{
  const result=await redeemGemCode(code);
  if(!account.signedIn())return;
  if(['redeemed','already_redeemed'].includes(result?.status)&&Number.isSafeInteger(result.balance)&&result.balance>=0){
   ++walletReadVersion;wallet=result.balance;syncGemLabels();
   if(result.status==='redeemed'&&Number.isSafeInteger(result.gems)&&result.gems>0){
    announce(number(result.gems)+' Gems added.');input.value='';sound.cue('claim');
   }else announce('This account already redeemed that code.');
  }else if(result?.status==='unavailable')announce('This code is invalid, expired, or out of claims.');
  else announce('Couldn’t check the code. Try again in a moment.');
 }catch{announce('Couldn’t check the code. Try again in a moment.');}
 finally{commerceBusy=false;input.readOnly=false;submit.disabled=false;}
});
app.addEventListener('error',e=>{
 const image=e.target;
 // No dead black thumbnail if an art download fails. Re-rendering the
 // merchant will retry the original image URL without changing the offer.
 if(image instanceof HTMLImageElement&&image.closest('.merchant-art')){
  image.closest('.merchant-art').dataset.artMissing='true';
 }
},true);
app.addEventListener('click',handleGameClick);
expeditionOptionsDialog.addEventListener('click',handleGameClick);
expeditionGalaxyDialog.addEventListener('click',handleGameClick);
usernameDialog.addEventListener('cancel',e=>{if(!renaming||commerceBusy)e.preventDefault();});
usernameDialog.querySelector('form').addEventListener('submit',async e=>{
 e.preventDefault();
 const input=usernameDialog.querySelector('input'),error=usernameDialog.querySelector('#username-error');
 const name=chosenUsername(input.value);
 if(!name){
  error.textContent='Enter a valid username to continue.';error.hidden=false;input.setAttribute('aria-invalid','true');input.focus();return;
 }
 if(renaming){
  if(!shopAvailable())return;
  if(name===s.accountName){usernameDialog.close();return;}
  if(!validCommanderName(name)){error.textContent='Use 3–20 letters, numbers, underscores, or hyphens.';error.hidden=false;return;}
  if(gemTotal()<COMMANDER_RENAME_GEMS){error.textContent='You need '+COMMANDER_RENAME_GEMS+' Gems to change your name.';error.hidden=false;return;}
  const submit=usernameDialog.querySelector('[type="submit"]'),cancel=usernameDialog.querySelector('[data-action="cancel-rename"]');
  commerceBusy=true;submit.disabled=true;cancel.disabled=true;input.disabled=true;
  try{
   if(account.signedIn()){
    const reply=await account.rename(name,result=>{s.gems=result.gems;wallet=result.balance;s.accountName=result.profile.name;});
    if(!reply.ok){
     if(Number.isSafeInteger(reply.balance)&&reply.balance>=0){++walletReadVersion;wallet=reply.balance;}
     if(reply.reason==='uncertain')commerceNeedsReload=true;
     const messages={uncertain:'The rename may have finished. Reload PACK before trying again.',conflict:'Another device saved first. Resolve the conflict in Save Progress and try again.',insufficient:'You need '+COMMANDER_RENAME_GEMS+' Gems to change your name.'};
     error.textContent=messages[reply.reason]??'Save your progress online before changing your name.';
     error.hidden=false;return;
    }
   }else{
    const previous=s;
    s={...s,accountName:name,gems:s.gems-COMMANDER_RENAME_GEMS};
    save();if(!saveOk){s=previous;error.textContent='Couldn’t save this rename. No Gems were spent.';error.hidden=false;return;}
   }
   account.announce('Commander name changed · '+COMMANDER_RENAME_GEMS+' Gems spent.');
  }catch(err){error.textContent=cloudError(err);error.hidden=false;return;}
  finally{commerceBusy=false;submit.disabled=false;cancel.disabled=false;input.disabled=false;}
 }else{s.accountName=name;needsUsername=false;save();}
 usernameDialog.close();document.documentElement.classList.remove('fate-modal-open');
 render();app.querySelector('h1')?.setAttribute('tabindex','-1');app.querySelector('h1')?.focus({preventScroll:true});
});
function openOnlineRanked(){
 if(rankedPending||b&&!b.done||!team(s).length)return;
 rankedForm.querySelector('[data-online-gods]').innerHTML=team(s).map(f=>{
  const items=equippedItems(s,f);
  return '<div class="box"><strong class="fate-title">'+escapeOnline(f.name)+'</strong><small class="fate-meta">Lv '+number(f.lv)+' · '+escapeOnline(fateDisplayClass(f))+(f.ascended?' · Ascended':'')+'</small><p>'+number(f.hp)+' HP · '+number(f.atk)+' ATK'+(f.heal?' · '+number(f.heal)+' HEAL':'')+'</p><p>'+
   (items.length?items.map(it=>escapeOnline(it.name)+' · Lv '+it.lv).join(' / '):'No items equipped')+'</p></div>';
 }).join('');
 rankedForm.querySelector('[data-ranked-status]').textContent='';
 rankedDialog.showModal();
}
rankedForm.querySelector('[data-ranked-close]').addEventListener('click',()=>{if(!rankedPending)rankedDialog.close();});
rankedDialog.addEventListener('cancel',e=>{if(rankedPending)e.preventDefault();});
rankedForm.addEventListener('submit',e=>{
 e.preventDefault();if(rankedPending)return;
 rankedDialog.close();go('fates');
});
async function startOnlineRanked({automatic=false,retried=false,autoRun=b?.onlineResult?!b.autoRematchStopped:s.onlineRankAuto!==false}={}){
 if(rankedPending||!account.signedIn()||tab!=='battle'||document.hidden||!sections.hidden||b&&!b.done)return;
 if(automatic&&(!b?.onlineResult||!autoBattleEnabled(b)))return;
 const previous=b,remaining=rankedReadyAt-performance.now(),requestedWindow=autoBattleWindow;
 if(remaining>0){
  clearTimeout(rankedWaitTimer);
  rankedAutoConnecting=automatic;rankedNotice='';
  rankedWaitTimer=setTimeout(()=>{
   rankedWaitTimer=null;if(b!==previous)return;
   void startOnlineRanked({automatic,retried,autoRun});
  },Math.ceil(remaining));
  render();return;
 }
 clearTimeout(rankedWaitTimer);rankedWaitTimer=null;stopRematch();
 const lineup=deployedRankedLineup(s,RANKED_CURRENT_VERSION);
 if(!exactDeployedRankedLineup(lineup,RANKED_CURRENT_VERSION)){rankedNotice='Deploy at least one Fate first.';render();return;}
 if(!onlineRequest||!sameDeployedRankedLineup(onlineRequest.lineup,lineup,RANKED_CURRENT_VERSION))onlineRequest={request:crypto.randomUUID(),lineup};
 const request=onlineRequest,placementBefore=currentPlacement(account.profile());
 rankedPending=true;rankedAutoConnecting=automatic;rankedNotice='Finding Ranked match…';render();
 try{
  const result=await account.playRanked(request.request,request.lineup);
  onlineRequest=null;rankedReadyAt=performance.now()+3000;
  const reward=rankedRewardReceipt(s,request.request,result.won);
  if(reward){grant(s,reward.units,reward.xp);save();void account.sync(false);}
  if(tab!=='battle'||b!==previous||document.hidden||!sections.hidden||requestedWindow&&(requestedWindow!==autoBattleWindow||requestedWindow.stopping))return;
  if(result.receiptOnly){
   if(b)b.autoRematchStopped=true;
   rankedNotice=(result.won?'Ranked Victory':'Ranked Defeat')+(reward?' · '+number(reward.units)+' Units · '+number(reward.xp)+' XP':'');
   if(autoBattleWindowOpen()){autoBattleWindow=null;b=null;battleMenu='ranked';}
   return;
  }
  clearTimeout(finishingTimer);
  const bar=automatic&&app.querySelector('#rematch-progress');if(bar)bar.value=bar.max;
  rankedAutoConnecting=false;
  b=createOnlineBattle(result.elo,result.gods,result.seed,result.gear,result.loadoutVersion,result.lineup);b.onlineResult=result;
  b.wasPlacement=Boolean(placementBefore&&!placementBefore.complete);
  b.name=b.wasPlacement?'Placement '+Math.min(10,placementBefore.played+1)+' / 10':'Online Ranked';
  b.reward=reward?.units??0;b.xp=reward?.xp??0;b.autoRematchStopped=!autoRun;
  rankedNotice='';sound.cue('start');go('battle');lastTick=performance.now();schedule();
 }catch(error){
  if(requestedWindow&&(requestedWindow!==autoBattleWindow||requestedWindow.stopping))return;
  if(error?.status===409||error?.status===412)onlineRequest=null;
  if(error?.status===429&&!retried&&tab==='battle'&&b===previous&&(!automatic||autoBattleEnabled(previous))){
   rankedReadyAt=performance.now()+8100;
   rankedWaitTimer=setTimeout(()=>{rankedWaitTimer=null;if(b===previous)void startOnlineRanked({automatic,retried:true,autoRun});},8150);
   rankedNotice='';
  }else{
   rankedAutoConnecting=false;rankedNotice=error?.status?String(error.message):'Could not start Ranked. Tap Start Battle to retry safely.';
  }
 }finally{rankedPending=false;if(!rankedWaitTimer)rankedAutoConnecting=false;if(tab==='battle')render();}
}
const deleteDialog=document.querySelector('#pack-delete-dialog'),deleteForm=deleteDialog.querySelector('form');
deleteForm.querySelector('[data-delete-close]').addEventListener('click',()=>deleteDialog.close());
deleteForm.addEventListener('submit',async e=>{
 e.preventDefault();const submit=e.submitter,status=deleteForm.querySelector('[data-delete-status]');submit.disabled=true;
 try{await account.deleteSelf(deleteForm.elements.password.value);}
 catch(err){status.textContent=err.message;submit.disabled=false;}
 finally{deleteForm.elements.password.value='';}
});
const updateDialog=document.querySelector('#pack-update-required');
let updateWaiting=false;
function showRequiredUpdate(){
 if(!updateWaiting||commerceBusy||rankedPending||updateDialog.open)return;
 if(gameReady){stopRematch();stopExpedition();save();}
 updateDialog.showModal();
}
const releaseMonitor=createReleaseMonitor({onRequired:()=>{updateWaiting=true;showRequiredUpdate();}});
updateDialog.addEventListener('cancel',e=>e.preventDefault());
updateDialog.querySelector('button').addEventListener('click',()=>{
 if(commerceBusy||rankedPending)return;
 if(gameReady)save();
 const url=new URL(location.href);url.searchParams.set('release',String(Date.now()));location.replace(url);
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void releaseMonitor.check();});
window.addEventListener('pageshow',()=>void releaseMonitor.check());
setInterval(()=>{if(!document.hidden){void releaseMonitor.check();showRequiredUpdate();}},15000);
const developerRewardDialog=document.querySelector('#pack-developer-reward');
let developerRewardWalletEpoch=0;
const developerRewardMonitor=createDeveloperRewardMonitor({
 account:()=>account.signedIn()?account.profile()?.name:null,
 canShow:()=>gameReady&&!document.hidden&&!commerceBusy&&!rankedPending&&!warp&&!(b&&!b.done)&&!expeditionMode&&!pulls.length&&!releaseMonitor.required()&&!document.querySelector('dialog[open]'),
 claim:()=>{developerRewardWalletEpoch=walletReadVersion;return takeDeveloperGemReward();},
 acceptReceipt:receipt=>{
  if(!commerceBusy&&developerRewardWalletEpoch===walletReadVersion&&Number.isSafeInteger(receipt.balance)&&receipt.balance>=0){++walletReadVersion;wallet=receipt.balance;syncGemLabels();}
 },
 show:receipt=>{
  developerRewardDialog.querySelector('[data-developer-gem-amount]').textContent='+'+number(receipt.gems)+' Gems';
  developerRewardDialog.showModal();return true;
 }
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void developerRewardMonitor.check();});
setInterval(()=>{if(!document.hidden)void developerRewardMonitor.check();},30000);
void releaseMonitor.check();
void account.boot(guestState);
setInterval(()=>{if(gameReady&&!document.hidden){refreshFleet();updateSaveCooldown();syncGemLabels();refreshConsumableMarket();
 const shownHour=app.querySelector('[data-merchant-hour]');
 if(tab==='merchant'&&!commerceBusy&&shownHour&&Number(shownHour.dataset.merchantHour)!==merchantHour(Date.now()))render();if(tab==='packs'&&!pulls.length)updateBulkPrices();}},1000);
setInterval(()=>{if(gameReady&&!document.hidden){void account.sync(false);void refreshGlobalMarket();}},15000);
setInterval(()=>{if(gameReady&&!document.hidden)void refreshConstructionPerk();},45_000);
function refreshVisibleLeaderboard(){
 if(gameReady&&!document.hidden&&account.signedIn()&&['home','leaderboard'].includes(tab))void account.loadBoard(tab==='leaderboard'?account.boardPage():0);
}
setInterval(refreshVisibleLeaderboard,5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshVisibleLeaderboard();});
window.addEventListener('pageshow',refreshVisibleLeaderboard);
window.addEventListener('focus',refreshVisibleLeaderboard);
setInterval(()=>void refreshRankedMenu(),5000);
