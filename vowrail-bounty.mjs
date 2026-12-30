import {consumeEncounterItem,ownsEncounterCrew} from './charter-encounter-items.mjs?v=0.1.219';
import {fleetCard,fleetItem} from './fleet.mjs?v=0.1.219';
import {galaxyIndex} from './charter.mjs?v=0.1.218';
import {createVowrailAssignment,restoreVowrailAssignment,VOWRAIL_ASSIGNMENT_CHANCE} from './vowrail-assignment.mjs?v=0.1.206';
const goods=['bounty-poster','gun-parts','black-flag','supernova-six-pack'];
const rareGear=['wakeglass-sextant','rescue-flare','parallax-spool','widowglass-lattice'];
const isId=n=>Number.isSafeInteger(n)&&n>0;
const stopKey=(galaxy,hull,leg)=>galaxy+':'+hull+':'+leg;
export function shipHasVowrail(f,hull=f?.activeHull){
 const ship=f?.ships.find(x=>x.hull===hull);
 return Boolean(ship?.crew.some(id=>{const c=fleetCard(f,id);return c?.key==='railvow'&&c.condition!=='dead';}));
}
export function normalizeVowrailBounty(raw,fleet){
 if(!raw||!Number.isSafeInteger(raw.leg)||raw.leg<0||galaxyIndex(raw.galaxy)<0||
    !Number.isInteger(raw.ticket?.seed)||raw.ticket.seed<0||raw.ticket.seed>4294967295)return null;
 const item=raw.source==='item';
 if(item?!ownsEncounterCrew(fleet,'bounty-poster'):!isId(raw.hull)||!shipHasVowrail(fleet,raw.hull))return null;
 return {hull:item?null:raw.hull,galaxy:raw.galaxy,leg:raw.leg,ticket:restoreVowrailAssignment(raw.ticket),...(item?{source:'item'}:{})};
}
export function activeVowrailBounty(s){
 const p=s.vowrailBounty;
 if(p?.source==='item')return ownsEncounterCrew(s.fleet,'bounty-poster')?p:null;
 return p?.hull===s.fleet.activeHull&&p?.galaxy===s.galaxy&&shipHasVowrail(s.fleet)?p:null;
}
export function offerVowrailBounty(s,{galaxy,leg},rng=Math.random){
 const hull=s.fleet.activeHull;
 if(!Number.isSafeInteger(leg)||leg<0||galaxyIndex(galaxy)<0||!shipHasVowrail(s.fleet,hull))return null;
 if(s.vowrailBounty&&!normalizeVowrailBounty(s.vowrailBounty,s.fleet))delete s.vowrailBounty;
 if(s.vowrailBounty)return null;
 const key=stopKey(galaxy,hull,leg);
 if(s.vowrailLastStop===key)return null;
 s.vowrailLastStop=key;
 const roll=rng();
 if(!Number.isFinite(roll)||roll<0||roll>=VOWRAIL_ASSIGNMENT_CHANCE)return null;
 const seed=Math.floor(Math.max(0,Math.min(1-Number.EPSILON,rng()))*4294967296)>>>0;
 return s.vowrailBounty={hull,galaxy,leg,ticket:createVowrailAssignment(seed)};
}
export function startVowrailBountyFromPoster(s,rng=Math.random){
 if(normalizeVowrailBounty(s.vowrailBounty,s.fleet)||galaxyIndex(s.galaxy)<0)return null;
 const seed=Math.floor(Math.max(0,Math.min(1-Number.EPSILON,rng()))*4294967296)>>>0;
 if(!consumeEncounterItem(s.fleet,'bounty-poster'))return null;
 return s.vowrailBounty={hull:null,galaxy:s.galaxy,leg:0,source:'item',ticket:createVowrailAssignment(seed)};
}
export const vowrailBountyUnits=p=>50000+25000*Math.max(0,galaxyIndex(p.galaxy));
export function collectVowrailBounty(s,seed){
 const p=activeVowrailBounty(s);
 if(!p||p.ticket.seed!==seed||!p.ticket.hit)return null;
 const units=vowrailBountyUnits(p),keys=[...(p.source==='item'?['starship-coupon',...goods.slice(1)]:goods),rareGear[seed%rareGear.length]];
 if(!Number.isSafeInteger(s.units+units)||!Number.isSafeInteger(s.fleet.seq+keys.length))return null;
 const rewards=keys.map((key,i)=>fleetItem(key,s.fleet.seq+i+1));
 if(rewards.some(card=>!card))return null;
 s.fleet.items.push(...rewards.map(({key,id})=>({key,id})));s.fleet.seq+=rewards.length;
 s.units+=units;delete s.vowrailBounty;
 return {paidUnits:units,xp:0,rewards,vowrail:true};
}
