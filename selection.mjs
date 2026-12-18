import {therianFirst} from './roster.mjs?v=0.1.189';
import {ASCENSION_RARITIES} from './ascension.mjs?v=0.1.188';
export const CHOICE_PAGE_SIZE=9;
export function choicePage(choices,requested=0){
 const pages=Math.max(1,Math.ceil(choices.length/CHOICE_PAGE_SIZE));
 const page=Number.isSafeInteger(requested)?Math.max(0,Math.min(pages-1,requested)):0;
 const start=page*CHOICE_PAGE_SIZE;
 return {page,pages,start,cards:rankedFateChoices(choices).slice(start,start+CHOICE_PAGE_SIZE)};
}

// Pick one available copy per Fate identity without removing owned duplicates.
export function uniqueChoices(choices,identity,preferred=(candidate,current)=>(candidate.lv??1)>(current.lv??1)){
 const byIdentity=new Map();
 for(const card of choices){
  const key=identity(card),current=byIdentity.get(key);
  if(!current||preferred(card,current))byIdentity.set(key,card);
 }
 return [...byIdentity.values()];
}

export function choiceRarity(entry){
 const card=entry?.lead??entry;
 const rank=ASCENSION_RARITIES.indexOf(card?.rarity);
 return rank>=0?rank:Number.isInteger(card?.r)?Math.max(0,Math.min(card.r,ASCENSION_RARITIES.length-1)):0;
}
const hasCardRarity=entry=>{const c=entry?.lead??entry;return Boolean(c?.kind||c?.slug||Number.isInteger(c?.r)||c?.rarity);};
export const byChoiceRarity=(a,b)=>{
 const left=a?.lead??a,right=b?.lead??b;
 return choiceRarity(right)-choiceRarity(left)||therianFirst(left,right)||byChoiceLevelAndAge(left,right);
};
export const rankedFateChoices=choices=>choices.some(hasCardRarity)?choices.slice().sort(byChoiceRarity):choices;
// IDs are assigned in acquisition order and never change as a copy levels up.
export const byChoiceLevelAndAge=(a,b)=>(b.lv??1)-(a.lv??1)||a.id-b.id;
export function groupFateChoices(choices,identity){
 const groups=new Map();
 for(const card of [...choices].sort(byChoiceRarity)){
  const key=identity(card);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(card);
 }
 return [...groups].map(([key,copies])=>({key,lead:copies[0],copies,count:copies.length}));
}
