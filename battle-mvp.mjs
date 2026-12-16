import {fatePortraitPath} from './fate-art.mjs?v=0.1.165';
import {byFateName} from './roster.mjs?v=0.1.164';

const candidate=f=>f&&!f.starship&&!f.tempKind&&f.twinOf==null&&(f.originalSide??0)===0;
const safeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function trackMvp(b,actor,target,amount,type){
 if(!actor||!target||actor.side!==0||target.tempKind||!(Number.isFinite(amount)&&amount>0))return;
 if(type==='damage'?actor.side===target.side:actor.side!==target.side)return;
 let owner=actor;
 if(!candidate(owner))owner=b.a.find(f=>f.id===(actor.twinOf??actor.tempOwner??actor.infCharm?.by));
 if(!candidate(owner))return;
 const entry=(b.mvpTotals??=Object.create(null))[owner.id]??={damage:0,healing:0,protection:0};
 entry[type]+=amount;
}
export function battleMvp(b){
 if(!b?.done)return null;
 const score=f=>{const m=b.mvpTotals?.[f.id];return m?m.damage+m.healing+m.protection:0;};
 const survival=f=>f.hp>0?f.cur/f.hp:0;
 return b.a.filter(candidate).reduce((best,f)=>!best||score(f)>score(best)||
  score(f)===score(best)&&survival(f)>survival(best)?f:best,null);
}
export function battleMvpMarkup(b){
 const f=battleMvp(b);
 if(!f)return '';
 const originalName=f.infForm?.props?.name??f.name;
 const art=f.crewArt&&/^[\w-]+\.webp$/.test(f.crewArt)?'charter-fates/'+f.crewArt:
  byFateName.get(originalName)?.slug?fatePortraitPath(byFateName.get(originalName).slug):null;
 if(!art)return '';
 const name=safeText(originalName);
 return '<figure class="battle-mvp" aria-label="MVP: '+name+'"><div class="battle-mvp-art"><img src="./assets/'+art+
  '" width="64" height="80" alt="" decoding="async"><span class="battle-mvp-badge">MVP</span></div><figcaption class="fate-title'+(f.crewArt?' fate-title-charter':'')+'">'+name+'</figcaption></figure>';
}
