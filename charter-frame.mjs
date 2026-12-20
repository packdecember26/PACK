const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
export const CHARTER_FRAME_FRONT='./assets/charter-card-front.webp';
export const CHARTER_FRAME_BACK='./assets/charter-card-back.webp';
const level=f=>Number.isSafeInteger(f.lv)&&f.lv>0?f.lv:1;
const title=f=>esc(f.name??'Charter card');
export function charterFrameFront(f,{art='',color='#cbb89d',lazy=false,favorite=false}={}){
 const colorValue=/^(#[a-f\d]{3,8}|rgba?\([\d.,% ]+\))$/i.test(color)?color:'#cbb89d';
 return '<span class="charter-frame charter-frame-front" style="--charter-rarity:'+colorValue+'">'+
 '<span class="charter-frame-art">'+art+'</span>'+
 '<img class="charter-frame-image" src="'+CHARTER_FRAME_FRONT+'" alt="" width="768" height="1152" decoding="async"'+(lazy?' loading="lazy"':'')+' draggable="false">'+
 (favorite?'<span class="charter-favorite-mark" aria-hidden="true">★</span>':'')+
 '<strong class="charter-frame-name fate-title fate-title-charter">'+title(f)+'</strong>'+
 '<span class="charter-frame-type fate-meta fate-meta-charter"><span class="charter-rarity">'+esc(f.rarity??'Common')+'</span> · '+esc(f.role??'Charter')+'</span>'+
 '<span class="charter-frame-level fate-meta fate-meta-charter">Lv '+level(f)+'</span></span>';
}
export function charterFrameBack(f,{heading='Stats & effects',rows=[],note=''}={},interactive=true){
 const visible=rows.slice(0,7),extra=rows.slice(7);
 const tableRows=visible.map(({label,value,meaning})=>'<div class="charter-frame-stat"><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd><dd>'+esc(meaning)+'</dd></div>').join('');
 const extraStats=extra.map(({label,value,meaning})=>esc(label)+' '+esc(value)+': '+esc(meaning)).join(' · ');
 const effect=esc(note);
 const descriptions=[extraStats,effect].filter(Boolean).join(' · ');
 return '<div class="charter-frame charter-frame-back"><img class="charter-frame-image" src="'+CHARTER_FRAME_BACK+'" alt="" width="768" height="1152" decoding="async" draggable="false">'+
 '<strong class="charter-frame-name fate-title fate-title-charter">'+title(f)+'</strong><span class="charter-frame-heading fate-meta fate-meta-charter">'+esc(heading)+'</span>'+
 (visible.length?'<dl class="charter-frame-stats" aria-label="Card stats">'+tableRows+'</dl>':
 '<span class="charter-frame-no-stats">'+(effect||'This card has no numerical stats.')+'</span>')+
 (visible.length&&descriptions?'<span class="charter-frame-note"'+(interactive?' tabindex="0"':'')+'>'+descriptions+'</span>':'')+'</div>';
}

function charterRotor(front,back){
 return '<div class="fate-card-3d charter-rotating-card" aria-hidden="true"><div class="fate-card-3d__rotor">'+
  '<div class="fate-card-3d__front">'+front+'</div><div class="fate-card-3d__back">'+back+'</div>'+
  '<span class="fate-card-3d__edge edge-left"></span><span class="fate-card-3d__edge edge-right"></span></div></div>';
}
export function charterFrameViewer(f,options={},stats={}){
 const front=charterFrameFront(f,options),back=charterFrameBack(f,stats,false);
 const rows=(stats.rows??[]).map(({label,value,meaning})=>'<div><dt>'+esc(label)+'</dt><dd><strong>'+esc(value)+'</strong> · '+esc(meaning)+'</dd></div>').join('');
 return '<div class="charter-frame-viewer" data-charter-viewer>'+
  '<button type="button" class="charter-display-button charter-inspect-front" data-view-charter-card="'+title(f)+'" aria-haspopup="dialog" aria-label="Spin '+title(f)+'">'+
   charterRotor(front,back)+'<span class="charter-spin-hint">Tap to spin</span><template>'+charterRotor(front,back)+'</template></button>'+
  '<section class="charter-readable-stats" aria-label="Card details"><strong class="fate-detail-charter">'+esc(stats.heading??'Stats & effects')+'</strong>'+
   (rows?'<dl>'+rows+'</dl>':'')+(stats.note?'<p>'+esc(stats.note)+'</p>':rows?'':'<p>This card has no numerical stats.</p>')+'</section></div>';
}
