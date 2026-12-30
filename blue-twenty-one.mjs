import {consumeEncounterItem,ownsEncounterCrew} from './charter-encounter-items.mjs?v=0.1.219';
import {fleetCard} from './fleet.mjs?v=0.1.219';
import {galaxyIndex} from './charter.mjs?v=0.1.218';
export const BLUE_RANKS=Object.freeze(['A','2','3','4','5','6','7','8','9','10','J','Q','K']);
export const BLUE_ENCOUNTER_CHANCE=.10;
const rankSet=new Set(BLUE_RANKS);
const phases=new Set(['offer','playing','settled']);
const outcomes=new Set(['win','loss','push']);
const maximum=Number.MAX_SAFE_INTEGER;
export function blueHandTotal(hand){
 let total=0,aces=0;
 for(const rank of hand){
  if(rank==='A'){total+=11;aces++;}
  else if(rankSet.has(rank))total+=Number(rank)||10;
 }
 while(total>21&&aces>0){total-=10;aces--;}
 return total;
}
const natural=hand=>hand.length===2&&blueHandTotal(hand)===21;
export function blueDeck(seed){
 let n=seed>>>0;
 const next=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
 const deck=Array.from({length:4},()=>BLUE_RANKS).flat();
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 return deck;
}
export function shipHasBlue(fleet,hull=fleet?.activeHull){
 return Boolean(fleet?.ships.find(ship=>ship.hull===hull)?.crew.some(id=>{
  const card=fleetCard(fleet,id);return card?.key==='keelglass'&&card.condition!=='dead';
 }));
}
const positive=n=>Number.isSafeInteger(n)&&n>0;
const stopKey=(id,hull,leg)=>id+':'+hull+':'+leg;
export function normalizeBlueTwentyOne(raw,fleet){
 if(!raw||!Number.isSafeInteger(raw.leg)||raw.leg<0||galaxyIndex(raw.galaxy)<0||
    !Number.isInteger(raw.seed)||raw.seed<0||raw.seed>4294967295||!phases.has(raw.stage))return null;
 const item=raw.source==='item';
 if(item?!ownsEncounterCrew(fleet,'nightclub-stamp'):!positive(raw.hull)||!shipHasBlue(fleet,raw.hull))return null;
 const base={hull:item?null:raw.hull,galaxy:raw.galaxy,leg:raw.leg,seed:raw.seed,stage:raw.stage,...(item?{source:'item'}:{})};
 if(raw.stage==='offer')return {...base,stake:0,player:[],dealer:[],outcome:null};
 if(raw.stage==='settled'&&raw.folded===true&&raw.stake===0)return {...base,stake:0,player:[],dealer:[],outcome:'loss',folded:true,returned:0};
 if(!positive(raw.stake)||raw.stake>Math.floor(maximum/2)||!Array.isArray(raw.player)||!Array.isArray(raw.dealer)||
   raw.player.length<2||raw.dealer.length<2||raw.player.length+raw.dealer.length>52||
   [...raw.player,...raw.dealer].some(r=>!rankSet.has(r))||(raw.stage==='settled'&&!outcomes.has(raw.outcome)))return null;
 const deck=blueDeck(raw.seed),player=[deck[0],deck[2],...deck.slice(4,raw.player.length+2)],dealer=[deck[1],deck[3],...deck.slice(raw.player.length+2,raw.player.length+raw.dealer.length)];
 if(player.some((r,i)=>r!==raw.player[i])||dealer.some((r,i)=>r!==raw.dealer[i]))return null;
 if(raw.stage==='playing'&&(natural(dealer)||blueHandTotal(player)>=21||dealer.length!==2))return null;
 const done=raw.stage==='settled',folded=done&&raw.folded===true;
 const outcome=folded?'loss':done?raw.outcome:null;
 const limit=outcome==='win'?2*raw.stake:outcome==='push'?raw.stake:0;
 const returned=Number.isSafeInteger(raw.returned)&&raw.returned>=0&&raw.returned<=limit?raw.returned:limit;
 return {...base,stake:raw.stake,player,dealer,outcome,...(done?{returned}:{}),...(folded?{folded:true}:{})};
}
export function activeBlueTwentyOne(s){
 const table=s.blueTwentyOne;
 if(table?.source==='item')return ownsEncounterCrew(s.fleet,'nightclub-stamp')?table:null;
 return table?.hull===s.fleet.activeHull&&table?.galaxy===s.galaxy&&shipHasBlue(s.fleet)?table:null;
}
export function offerBlueTwentyOne(s,{galaxy,leg},rng=Math.random){
 const hull=s.fleet.activeHull;
 if(!Number.isSafeInteger(leg)||leg<0||galaxyIndex(galaxy)<0||!shipHasBlue(s.fleet,hull))return null;
 if(s.blueTwentyOne&&!normalizeBlueTwentyOne(s.blueTwentyOne,s.fleet))delete s.blueTwentyOne;
 if(s.blueTwentyOne)return null;
 const key=stopKey(galaxy,hull,leg);if(s.blueTwentyOneStop===key)return null;
 s.blueTwentyOneStop=key;
 const roll=rng();if(!Number.isFinite(roll)||roll<0||roll>=BLUE_ENCOUNTER_CHANCE)return null;
 const seed=Math.floor(Math.max(0,Math.min(1-Number.EPSILON,rng()))*4294967296)>>>0;
 return s.blueTwentyOne={hull,galaxy,leg,seed,stage:'offer',stake:0,player:[],dealer:[],outcome:null};
}
export function startBlueTwentyOneFromStamp(s,rng=Math.random){
 if(normalizeBlueTwentyOne(s.blueTwentyOne,s.fleet)||blueStakeLimit(s.units)<1||galaxyIndex(s.galaxy)<0)return null;
 const seed=Math.floor(Math.max(0,Math.min(1-Number.EPSILON,rng()))*4294967296)>>>0;
 if(!consumeEncounterItem(s.fleet,'nightclub-stamp'))return null;
 return s.blueTwentyOne={hull:null,galaxy:s.galaxy,leg:0,seed,source:'item',stage:'offer',stake:0,player:[],dealer:[],outcome:null};
}
export function blueStakeLimit(balance){
 if(!Number.isSafeInteger(balance)||balance<=0)return 0;
 return Math.min(balance,Math.floor(maximum/2),maximum-balance);
}
function settle(s,table,outcome){
 if(table.stage!=='playing')return false;
 const returned=outcome==='win'?2*table.stake:outcome==='push'?table.stake:0;
 table.stage='settled';table.outcome=outcome;table.returned=Math.min(maximum-s.units,returned);
 s.units+=table.returned;
 return true;
}
export function dealBlueTwentyOne(s,stake){
 const table=activeBlueTwentyOne(s);
 if(table?.stage!=='offer'||!positive(stake)||stake>blueStakeLimit(s.units))return false;
 const deck=blueDeck(table.seed);
 s.units-=stake;table.stake=stake;table.player=[deck[0],deck[2]];table.dealer=[deck[1],deck[3]];table.stage='playing';
 const p=natural(table.player),d=natural(table.dealer);
 if(p||d)settle(s,table,p&&d?'push':p?'win':'loss');
 return true;
}
export function standBlueTwentyOne(s){
 const table=activeBlueTwentyOne(s);
 if(table?.stage!=='playing')return false;
 const deck=blueDeck(table.seed);
 while(blueHandTotal(table.dealer)<17&&table.player.length+table.dealer.length<deck.length)
  table.dealer.push(deck[table.player.length+table.dealer.length]);
 const p=blueHandTotal(table.player),d=blueHandTotal(table.dealer);
 return settle(s,table,d>21||p>d?'win':p===d?'push':'loss');
}
export function hitBlueTwentyOne(s){
 const table=activeBlueTwentyOne(s);
 if(table?.stage!=='playing')return false;
 const rank=blueDeck(table.seed)[table.player.length+table.dealer.length];
 if(!rank)return standBlueTwentyOne(s);
 table.player.push(rank);
 const total=blueHandTotal(table.player);
 if(total>21)return settle(s,table,'loss');
 if(total===21)return standBlueTwentyOne(s);
 return true;
}
export function foldBlueTwentyOne(s){
 const table=activeBlueTwentyOne(s);
 if(!table||table.stage==='settled')return false;
 if(table.stage==='playing')settle(s,table,'loss');
 else{table.stage='settled';table.outcome='loss';table.returned=0;}
 table.folded=true;
 return true;
}
export function leaveBlueTwentyOne(s){
 const table=activeBlueTwentyOne(s);
 if(table?.stage!=='settled')return false;
 delete s.blueTwentyOne;
 return true;
}
