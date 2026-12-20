const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
export const CHARTER_FRAME_FRONT='./assets/charter-card-front.webp';
export const CHARTER_FRAME_BACK='./assets/charter-card-back.webp';
const level=f=>Number.isSafeInteger(f.lv)&&f.lv>0?f.lv:1;
const title=f=>esc(f.name??'Charter card');
export function charterFrameFront(f,{art='',color='#cbb89d',lazy=false}={}){
 const colorValue=/^(#[a-f\d]{3,8}|rgba?\([\d.,% ]+\))$/i.test(color)?color:'#cbb89d';
 return '<span class="charter-frame charter-frame-front" style="--charter-rarity:'+colorValue+'">'+
 '<span class="charter-frame-art">'+art+'</span>'+
 '<img class="charter-frame-image" src="'+CHARTER_FRAME_FRONT+'" alt="" width="768" height="1152" decoding="async"'+(lazy?' loading="lazy"':'')+' draggable="false">'+
 '<strong class="charter-frame-name fate-title fate-title-charter">'+title(f)+'</strong>'+
 '<span class="charter-frame-type fate-meta fate-meta-charter"><span class="charter-rarity">'+esc(f.rarity??'Common')+'</span> · '+esc(f.role??'Charter')+'</span>'+
 '<span class="charter-frame-level fate-meta fate-meta-charter">Lv '+level(f)+'</span></span>';
}
export function charterFrameBack(f,{heading='Stats & effects',rows=[],note=''}={}){
 const visible=rows.slice(0,7),extra=rows.slice(7);
 const tableRows=visible.map(({label,value,meaning})=>'<div class="charter-frame-stat"><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd><dd>'+esc(meaning)+'</dd></div>').join('');
 const extraStats=extra.map(({label,value,meaning})=>esc(label)+' '+esc(value)+': '+esc(meaning)).join(' · ');
 const effect=esc(note);
 const descriptions=[extraStats,effect].filter(Boolean).join(' · ');
 return '<div class="charter-frame charter-frame-back"><img class="charter-frame-image" src="'+CHARTER_FRAME_BACK+'" alt="" width="768" height="1152" decoding="async" draggable="false">'+
 '<strong class="charter-frame-name fate-title fate-title-charter">'+title(f)+'</strong><span class="charter-frame-heading fate-meta fate-meta-charter">'+esc(heading)+'</span>'+
 (visible.length?'<dl class="charter-frame-stats" aria-label="Card stats">'+tableRows+'</dl>':
 '<span class="charter-frame-no-stats">'+(effect||'This card has no numerical stats.')+'</span>')+
 (visible.length&&descriptions?'<span class="charter-frame-note" tabindex="0">'+descriptions+'</span>':'')+'</div>';
}
export function charterFrameViewer(f,options={},stats={}){
 return '<div class="charter-frame-viewer" data-charter-viewer data-side="front">'+
 '<div class="charter-frame-stage"><div class="charter-frame-pivot">'+
 '<div class="charter-frame-side charter-frame-obverse" data-charter-front>'+charterFrameFront(f,options)+'<button type="button" class="charter-frame-tap" data-charter-flip aria-label="Flip '+title(f)+' to see stats"></button></div>'+
 '<div class="charter-frame-side charter-frame-reverse" data-charter-back aria-hidden="true" inert>'+charterFrameBack(f,stats)+'</div>'+
 '</div></div><button type="button" class="charter-frame-toggle" data-charter-flip aria-pressed="false">View stats</button></div>';
}
export function installCharterFrameFlips(doc=document){
 doc.addEventListener('click',e=>{
  const btn=e.target.closest?.('[data-charter-flip]'),wrap=btn?.closest('[data-charter-viewer]');
  if(!wrap)return;
  const next=wrap.dataset.side!=='back',front=wrap.querySelector('[data-charter-front]'),back=wrap.querySelector('[data-charter-back]'),control=wrap.querySelector('.charter-frame-toggle');
  if(btn!==control)control.focus({preventScroll:true});
  wrap.dataset.side=next?'back':'front';
  front.inert=next;back.inert=!next;
  front.setAttribute('aria-hidden',String(next));back.setAttribute('aria-hidden',String(!next));
  control.setAttribute('aria-pressed',String(next));control.textContent=next?'View front':'View stats';
 });
}

