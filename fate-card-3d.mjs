const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const variants=new Set(['mini','detail','pack']);
const selector='.fate-card-3d';
const resolve=el=>el?.matches?.(selector)?el:el?.querySelector?.(selector);
const back='<span class="fate-card-3d__back" aria-hidden="true"></span>';
const edges='<span class="fate-card-3d__edge edge-left" aria-hidden="true"></span><span class="fate-card-3d__edge edge-right" aria-hidden="true"></span>';
export function fateCard3D({name,art,artMarkup,fallback,rarity,role,level,stats=[],variant='mini',faceDown=false,therian=false,foilPhase=0,tone='',charter=false,favorite=false}={}){
 const metadata=[rarity,role].filter(Boolean).join(' · ');
 const color=/^#[\da-f]{3,8}$/i.test(tone)?' style="--fate-card-tone:'+tone+'"':'';
 const classes='fate-card-3d fate-card-3d--'+(variants.has(variant)?variant:'mini')+(therian?' fate-card-3d--therian':'')+(charter?' fate-card-3d--charter':'');
 const values=(level==null?stats:[['Lv',level],...stats]).slice(0,3).map(([label,value])=>'<span class="fate-card-3d__stat"><small title="'+esc(label)+'">'+esc(label)+'</small><strong>'+esc(value)+'</strong></span>').join('');
 return '<span class="'+classes+'" data-fate-visible-face="'+(faceDown?'back':'front')+'"'+color+'><span class="fate-card-3d__rotor">'+
  '<span class="fate-card-3d__front"'+(faceDown?' aria-hidden="true"':'')+'>'+
  (art?'<span class="fate-card-3d__art"><img src="'+esc(art)+'" alt="" width="320" height="480"'+(variant==='mini'?' loading="lazy"':'')+' decoding="async" draggable="false"></span>':
   artMarkup||fallback?'<span class="fate-card-3d__art fate-card-3d__art--custom">'+(artMarkup||esc(fallback))+'</span>':'')+
  (therian?'<span class="therian-foil" aria-hidden="true" style="--foil-phase:'+Number(foilPhase||0)+'s"></span>':'')+
  '<span class="fate-card-3d__name fate-title'+(charter?' fate-title-charter':'')+'">'+esc(name??'Unknown Fate')+'</span>'+
  (favorite?'<span class="fate-card-3d__favorite" aria-label="Favorite">★</span>':'')+
  (metadata?'<span class="fate-card-3d__meta fate-meta'+(charter?' fate-meta-charter':'')+'">'+esc(metadata)+'</span>':'')+
  (values?'<span class="fate-card-3d__stats">'+values+'</span>':'')+'</span>'+back+edges+'</span></span>';
}
export function setFateCardFace(element,face='front'){
 const card=resolve(element);if(!card)return null;
 card.dataset.fateVisibleFace=face==='back'?'back':'front';
 const front=card.querySelector('.fate-card-3d__front');
 if(front){if(face==='back')front.setAttribute('aria-hidden','true');else front.removeAttribute('aria-hidden');}
 return card;
}
const animations=new WeakMap();
export function spinFateCard(element,{fromBack,turns=2,duration=1050}={}){
 const card=resolve(element);if(!card)return Promise.resolve(false);
 const start=(fromBack??card.dataset.fateVisibleFace==='back')?180:0;
 const rotor=card.querySelector('.fate-card-3d__rotor');
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const count=Math.max(0,Math.min(4,Math.trunc(Number(turns)||0)));
 animations.get(card)?.cancel();
 if(!rotor?.animate||motion||count===0){setFateCardFace(card,'front');return Promise.resolve(true);}
 card.classList.add('fate-card-3d--spinning');setFateCardFace(card,'front');
 const end=360*(count+(start?1:0));
 const animation=rotor.animate([{transform:'rotateY('+start+'deg)'},{transform:'rotateY('+end+'deg)'}],
  {duration:Math.max(250,Math.min(1600,Number(duration)||1050)),easing:'cubic-bezier(.13,.68,.19,1)',fill:'none'});
 animations.set(card,animation);
 return animation.finished.catch(()=>undefined).then(()=>{
  if(animations.get(card)===animation){animations.delete(card);card.classList.remove('fate-card-3d--spinning');}
  return true;
 });
}
