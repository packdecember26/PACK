import {fatePortraitPath} from './fate-art.mjs?v=0.1.166';
import {byFateName} from './roster.mjs?v=0.1.201';

const candidate=f=>f&&!f.tempKind&&f.twinOf==null;
const safeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function trackMvp(b,actor,target,amount,type){
 if(!actor||!target||![0,1].includes(actor.side)||target.tempKind||!(Number.isFinite(amount)&&amount>0))return;
 if(type==='damage'?actor.side===target.side:actor.side!==target.side)return;
 const side=actor.side,ownerId=actor.infCharm?.by??actor.twinOf??actor.tempOwner;
 const owner=ownerId==null?actor:(side===0?b.a:b.e).find(f=>f.id===ownerId);
 if(!candidate(owner)||(owner.originalSide??owner.side)!==side)return;
 const sideTotals=(b.mvpTotals??=[Object.create(null),Object.create(null)])[side];
 const entry=sideTotals[owner.id]??={damage:0,healing:0,protection:0};
 entry[type]+=amount;
}
export function battleMvp(b){
 if(!b?.done)return null;
 const side=b.won===false?1:0,team=side===0?b.a:b.e;
 const moved=side===0?b.e:b.a;
 const originals=[...(team??[]).filter(f=>candidate(f)&&(f.originalSide??side)===side),
  ...(moved??[]).filter(f=>candidate(f)&&f.originalSide===side)];
 // Keep the crew in the spotlight when present; show the hull in ship-only duels.
 const crew=originals.filter(f=>!f.starship),pool=crew.length?crew:originals;
 const score=f=>{const m=b.mvpTotals?.[side]?.[f.id];return m?m.damage+m.healing+m.protection:0;};
 const survival=f=>f.hp>0?f.cur/f.hp:0;
 return pool.reduce((best,f)=>!best||score(f)>score(best)||
  score(f)===score(best)&&survival(f)>survival(best)?f:best,null);
}
const filename=(name,type)=>typeof name==='string'&&name.match(/^[\w-]+\.(webp|svg)$/)?.[1]===type;
function mvpPortrait(f,name){
 const {atlas,tile}=f.charterEnemy??{};
 if(typeof atlas==='string'&&/^[\w-]+$/.test(atlas)&&Number.isInteger(tile)&&tile>=0&&tile<9)
  return '<span class="battle-mvp-enemy-atlas" aria-hidden="true" style="--enemy-atlas:url(./assets/charter-enemies/'+atlas+'.webp);--enemy-tile-x:'+50*(tile%3)+'%;--enemy-tile-y:'+50*Math.floor(tile/3)+'%"></span>';
 const slug=byFateName.get(name)?.slug;
 const art=filename(f.crewArt,'webp')?'charter-fates/'+f.crewArt:filename(f.shipArt,'webp')?'charter-fates/'+f.shipArt:
  f.starship&&typeof f.shipHullKey==='string'&&/^[\w-]+$/.test(f.shipHullKey)?'carrier/'+f.shipHullKey+'.svg':slug?fatePortraitPath(slug):null;
 return art?'<img src="./assets/'+art+'" width="64" height="80" alt="" decoding="async">':
  '<span class="battle-mvp-emblem" aria-hidden="true">'+(f.starship?'◇':'✦')+'</span>';
}
export function battleMvpMarkup(b){
 const f=battleMvp(b);
 if(!f)return '';
 const originalName=f.infForm?.props?.name??f.name;
 const name=safeText(originalName),enemy=b.won===false,charter=f.crewArt||f.crewRole||f.charterEnemy||f.starship;
 return '<figure class="battle-mvp'+(enemy?' battle-mvp-enemy':'')+'" aria-label="'+(enemy?'Enemy MVP: ':'MVP: ')+name+'"><div class="battle-mvp-art">'+mvpPortrait(f,originalName)+
  '<span class="battle-mvp-badge">'+(enemy?'ENEMY MVP':'MVP')+'</span></div><figcaption class="fate-title'+(charter?' fate-title-charter':'')+'">'+name+'</figcaption></figure>';
}
