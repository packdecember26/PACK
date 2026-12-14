export const CHOICE_PAGE_SIZE=9;
export function choicePage(choices,requested=0){
 const pages=Math.max(1,Math.ceil(choices.length/CHOICE_PAGE_SIZE));
 const page=Number.isSafeInteger(requested)?Math.max(0,Math.min(pages-1,requested)):0;
 const start=page*CHOICE_PAGE_SIZE;
 return {page,pages,start,cards:choices.slice(start,start+CHOICE_PAGE_SIZE)};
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

// IDs are assigned in acquisition order and never change as a copy levels up.
export const byChoiceLevelAndAge=(a,b)=>(b.lv??1)-(a.lv??1)||a.id-b.id;
export function groupFateChoices(choices,identity){
 const groups=new Map();
 for(const card of [...choices].sort(byChoiceLevelAndAge)){
  const key=identity(card);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(card);
 }
 return [...groups].map(([key,copies])=>({key,lead:copies[0],copies,count:copies.length}));
}
