export const CHOICE_PAGE_SIZE=9;
export function choicePage(choices,requested=0){
 const pages=Math.max(1,Math.ceil(choices.length/CHOICE_PAGE_SIZE));
 const page=Number.isSafeInteger(requested)?Math.max(0,Math.min(pages-1,requested)):0;
 const start=page*CHOICE_PAGE_SIZE;
 return {page,pages,start,cards:choices.slice(start,start+CHOICE_PAGE_SIZE)};
}
