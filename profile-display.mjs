import {canonicalFateName} from './roster.mjs?v=0.1.164';
// Collection-level names keep a custom portrait if another copy is still owned.
export function godPortraitChoices(owned,stats=f=>f){
 const best=new Map();
 const score=f=>{const x=stats(f);return x.hp+4*x.atk+4*x.heal;};
 const rank=(a,b)=>b.power-a.power||b.card.r-a.card.r||b.card.lv-a.card.lv||a.card.id-b.card.id;
 for(const card of owned){
  const entry={card,power:score(card)},previous=best.get(card.name);
  if(!previous||rank(entry,previous)<0)best.set(card.name,entry);
 }
 return [...best.values()].sort(rank).map(x=>x.card);
}
export function displayFate(choices,name){
 return choices.find(card=>card.name===canonicalFateName(name))??choices[0]??null;
}
export function profilePreferences(raw){
 return {avatar:typeof raw?.avatar==='string'?canonicalFateName(raw.avatar.slice(0,64)):null,wallpaper:typeof raw?.wallpaper==='string'?canonicalFateName(raw.wallpaper.slice(0,64)):null};
}

export const leaderboardPortraitSlug=(row,ownPortrait)=>row.you?ownPortrait:row.portrait;
