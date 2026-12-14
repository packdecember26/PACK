import {ANONYMOUS_COMMANDER} from './commander-privacy.mjs?v=0.1.10';
import {wholeStat} from './display-stats.mjs?v=0.1.6';
import {exposedVista} from './star-map.mjs?v=0.1.3';
import {ORIGIN_LENGTH,galaxyMeta,GOD_POINT} from './charter.mjs?v=0.1.3';
import {actionCooldown} from './spatial.mjs?v=0.1.13';
import {byFateName,RARITY_BORDER} from './roster.mjs?v=0.0.34';
import {CLASS,classOf} from './classes.mjs?v=0.0.44';
import {fateArt} from './fate-art.mjs?v=0.0.34';

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const bearingOnScreen=f=>(f.facing*180/Math.PI+90)+'deg';
const clock=b=>wholeStat(b.timeMs/1000)+'s';
export function arenaPortrait(f){
 if(f.charterEnemy){
  const {atlas,tile}=f.charterEnemy;
  return '<span class="unit-artwork" aria-hidden="true"><span class="charter-enemy-portrait" style="--enemy-atlas:url(./assets/charter-enemies/'+atlas+'.webp);--enemy-tile-x:'+50*(tile%3)+'%;--enemy-tile-y:'+50*Math.floor(tile/3)+'%"></span></span>';
 }
 if(f.crewArt)return '<span class="unit-artwork" aria-hidden="true"><img class="unit-portrait" src="./assets/charter-fates/'+f.crewArt+'" alt="" decoding="async"></span>';
 const portrait=byFateName.get(f.name);
 if(!portrait)return fateArt(f.name);
 return '<span class="unit-artwork" aria-hidden="true"><img class="unit-portrait" src="./assets/fates/'+portrait.slug+'.webp" alt="" decoding="async"></span>';
}
function token(f,side,b){
 const fill=b.done?0:Math.round(100*actionCooldown(f,b.timeMs));
 const ring='<svg class="unit-cooldown" viewBox="0 0 48 48" aria-hidden="true"><circle class="cooldown-track" cx="24" cy="24" r="22" pathLength="100"/><circle class="cooldown-fill" cx="24" cy="24" r="22" pathLength="100" stroke-dasharray="'+fill+' 100"/></svg>';
 const {x,y}=f,klass=classOf(f),meta=CLASS[klass],name=f.name+(f.twinOf?' Twin':''),tag=f.crewRole?.[0]??meta[0],hpLabel=f.godFate?' · '+wholeStat(f.hp/GOD_POINT)+' God Points':f.bonusHp?' · '+wholeStat(f.bonusHp)+' bonus health':'';
 return '<div class="arena-unit '+side+(f.cur===0?' ko':'')+(b.done?' battle-ended':'')+'" data-cooldown="'+fill+'" data-unit="'+f.id+'" data-x="'+x+'" data-y="'+y+'" data-class="'+klass+'" style="left:'+x+'%;top:'+y+'%;--rarity-border:'+(RARITY_BORDER[f.r]??RARITY_BORDER[0])+'"><div class="unit-motion"><div class="unit-emblem">'+arenaPortrait(f)+ring+'<span class="ritual-orbit" aria-hidden="true"></span><span class="unit-facing" aria-hidden="true" style="--facing:'+bearingOnScreen(f)+'"></span><span class="unit-role" title="'+(f.crewRole??(klass+': '+meta[2]))+'">'+tag+'</span></div><div class="unit-hp" role="progressbar" aria-label="'+name+' health'+hpLabel+'" aria-valuemax="'+wholeStat(f.hp)+'" aria-valuenow="'+wholeStat(f.cur)+'"><i style="width:'+100*f.cur/f.hp+'%"></i></div><span class="unit-name">'+name+'</span></div></div>';
}
export function arenaVenue(b){
 if(b.stage===null||b.stage==='ranked')return {className:'quick-arena',name:'',asset:''};
 const galaxy=b.galaxy??'origin',system=b.stage==='frontier'?(galaxyMeta(galaxy)?.prelude??ORIGIN_LENGTH)+b.frontier:b.stage==='detour'?b.detourLeg:b.stage;
 const vista=exposedVista(system,true,galaxy);
 return {className:'charter-arena arena-sky-'+vista.className,name:vista.name,asset:vista.file,hue:vista.hue};
}
const escapeItemText=value=>String(value).replace(/[&<>]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[ch]);
const itemNoticeRows=b=>(b.itemNotices??[]).map(n=>
 '<li><img src="./assets/'+n.art+'" alt="" width="24" height="28" decoding="async"><span><strong>'+escapeItemText(n.title)+'</strong>'+
 '<small>'+escapeItemText(n.actorName)+' · '+escapeItemText(n.effect)+'</small></span></li>').join('');
function itemNoticePanel(b){
 return '<section class="battle-item-feed" aria-label="Item activations" data-item-feed data-sequence="'+(b.itemNoticeSequence??0)+'"'+(b.itemNotices?.length?'':' hidden')+'>'+
  '<h3>Item activations</h3><ul>'+itemNoticeRows(b)+'</ul></section>';
}
export function arenaMarkup(b){
 const place=arenaVenue(b);
 const matte=place.asset?'<img class="arena-landscape" style="filter:hue-rotate('+place.hue+'deg)" src="./assets/charter/'+place.asset+'" width="1000" height="500" alt="" decoding="async" fetchpriority="high" draggable="false">':'';
 const walls=(b.walls??[]).map(({x,y,w,h})=>'<span class="arena-wall" aria-hidden="true" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"></span>').join('');
 const sky=b.godEncounter?'<small class="arena-sky-name">God encounter · 1 God Point = 1,000,000 normal points</small>':place.name?'<small class="arena-sky-name">'+place.name+'</small>':'';
 const enemyLabel=b.stage===null||b.stage==='ranked'?ANONYMOUS_COMMANDER:'OPPONENT · '+b.enemyTotal;
 return '<div class="arena-meta opponents"><span>'+enemyLabel+'</span>'+(b.waves>1?'<small class="arena-wave">Wave '+b.wave+'/'+b.waves+'</small>':'')+'<small data-round>'+clock(b)+'</small>'+sky+'</div>'+
  '<div class="arena-field '+place.className+(b.godEncounter?' arena-scale-gods':'')+' '+(b.timeMs===0?'arena-intro':!b.done&&b.waveAt!==undefined&&b.timeMs-b.waveAt<500?'arena-reinforcements':'')+'" role="group" aria-label="Battle arena, opponents above and your '+(b.galaxy?'crew':'squad')+' below">'+matte+walls+
  b.e.map(f=>token(f,'enemy',b)).join('')+b.a.map(f=>token(f,'ally',b)).join('')+
  '<div class="arena-zones" aria-hidden="true"></div><div class="arena-fx" aria-hidden="true"></div></div>'+
  '<div class="arena-meta your-squad"><span>'+(b.galaxy?'YOUR CREW':'YOUR SQUAD')+'</span></div><p class="arena-legend"><span>Lines link hits and heals</span><span>Badge ring drains until ready</span><span>Floor rings show range</span>'+ (walls?'<span>Walls block movement and line of sight</span>':'') +'</p>'+itemNoticePanel(b)+'<p class="battle-log" data-combat-log>'+(b.log||'Fighters are closing the distance.')+'</p>';
}
function emit(layer,x,y,n,kind,duration,delay){
 const f=document.createElement('span');f.className='arena-number '+kind;f.style.left=x+'%';f.style.top=y+'%';f.textContent=n;layer.append(f);
 if(!f.animate)return setTimeout(()=>f.remove(),220);
 const anim=f.animate([{opacity:0,transform:'translate(-50%,-20%)'},{opacity:1,offset:.23},{opacity:0,transform:'translate(-50%,-125%)'}],{duration,delay,fill:'backwards'});
 anim.onfinish=()=>f.remove();
}
function beam(layer,x,y,dx,dy,duration,delay,kind,staticOnly=false){
 const f=document.createElement('i');f.className='arena-thread '+kind;f.style.left=x+'%';f.style.top=y+'%';f.style.width=Math.hypot(dx,dy)+'px';f.style.rotate=Math.atan2(dy,dx)+'rad';layer.append(f);
 if(staticOnly||!f.animate){setTimeout(()=>f.remove(),duration);return;}
 const a=f.animate([{opacity:0},{opacity:.74,offset:.25},{opacity:0}],{duration,delay,fill:'backwards'});
 a.onfinish=()=>f.remove();
}
function ring(layer,x,y,r,kind,duration=0){
 const f=document.createElement('span');f.className='arena-radius '+kind;f.style.left=x+'%';f.style.top=y+'%';f.style.width=2*r+'%';f.style.height=2*r+'%';layer.append(f);
 if(duration&&f.animate){const a=f.animate([{opacity:0},{opacity:.58,offset:.25},{opacity:0}],{duration});a.onfinish=()=>f.remove();}
 else if(duration)setTimeout(()=>f.remove(),duration);
 return f;
}
export function paintArena(panel,b,speed){
 panel.querySelector('[data-round]').textContent=clock(b);
 const field=panel.querySelector('.arena-field'),fx=panel.querySelector('.arena-fx'),zones=panel.querySelector('.arena-zones');if(!field||!fx)return;
 if(zones){
  const key=b.zones.map(z=>z.owner+':'+z.kind+':'+z.until+':'+(z.kind==='flowers'?z.x+','+z.y:'')).join(';');
  if(zones.dataset.key!==key){
   zones.dataset.key=key;zones.replaceChildren();
   for(const z of b.zones){
    if(z.kind==='banner'){
     const flag=document.createElement('span');flag.className='arena-banner-marker';flag.textContent='⚑';zones.append(flag);
    }else ring(zones,z.x,z.y,z.radius,z.kind);
   }
  }
  b.zones.forEach((zone,i)=>{const el=zones.children[i];if(el){el.style.left=zone.x+'%';el.style.top=zone.y+'%';}});
 }
 if(b.actions.length)panel.querySelector('[data-combat-log]').textContent=b.log;
 const map=new Map([...field.querySelectorAll('[data-unit]')].map(node=>[+node.dataset.unit,node]));
 const calm=reduced(),w=field.clientWidth,h=field.clientHeight;
 const feed=panel.querySelector('[data-item-feed]'),seen=Number(feed?.dataset.sequence??0),latest=b.itemNoticeSequence??0;
 if(feed&&latest!==seen){
  feed.hidden=false;feed.dataset.sequence=latest;feed.querySelector('ul').innerHTML=itemNoticeRows(b);
  if(!calm)for(const id of new Set(b.itemNotices.filter(n=>n.id>seen).map(n=>n.actor))){
   map.get(id)?.querySelector('.unit-emblem')?.animate?.([
    {boxShadow:'0 0 0 2px #a9dfff,0 0 15px 4px #9cd3f8'},
    {boxShadow:'0 0 0 0 transparent'}
   ],{duration:760,easing:'ease-out'});
  }
 }
 for(const f of [...b.a,...b.e]){
  const token=map.get(f.id);if(!token)continue;
  token.dataset.x=f.x;token.dataset.y=f.y;
  token.style.left=f.x+'%';token.style.top=f.y+'%';
  const arrow=token.querySelector('.unit-facing');if(arrow&&f.cur>0)arrow.style.setProperty('--facing',bearingOnScreen(f));
  const fill=b.done?0:Math.round(100*actionCooldown(f,b.timeMs));
  if(+token.dataset.cooldown!==fill){
   token.dataset.cooldown=fill;
   token.querySelector('.cooldown-fill')?.setAttribute('stroke-dasharray',fill+' 100');
  }
  token.classList.toggle('battle-ended',b.done);
  const hp=token.querySelector('.unit-hp');
  token.classList.toggle('bonus-health',!!f.bonusHp);
  hp.setAttribute('aria-label',f.name+' health'+(f.bonusHp?' · '+wholeStat(f.bonusHp)+' bonus health':''));
  const visibleHp=wholeStat(f.cur),visibleMax=wholeStat(f.hp);
  if(+hp.getAttribute('aria-valuemax')!==visibleMax)hp.setAttribute('aria-valuemax',visibleMax);
  if(+hp.getAttribute('aria-valuenow')!==visibleHp)hp.setAttribute('aria-valuenow',visibleHp);
  hp.firstElementChild.style.width=100*f.cur/f.hp+'%';
  const count=f.cur>0?f.ritualShields??0:0;
  if(Number(token.dataset.ritual??-1)!==count){
   token.dataset.ritual=String(count);
   const orbit=token.querySelector('.ritual-orbit');orbit.replaceChildren();
   const shown=Math.min(count,6);
   for(let i=0;i<shown;i++){
    const tiny=document.createElement('i');tiny.style.setProperty('--shield-angle',360*i/shown+'deg');orbit.append(tiny);
   }
   if(count>shown){
    const extra=document.createElement('small');extra.textContent=String(count);orbit.append(extra);
   }
  }
  token.classList.toggle('cloaked',f.cur>0&&f.cloakActs>0);
  token.classList.toggle('banner-boost',f.cur>0&&f.bannerActs>0);
  token.classList.toggle('ko',f.cur===0);token.classList.toggle('shielded',!!f.ward&&f.cur>0);token.classList.toggle('blessed',!!f.blessing&&f.cur>0);token.classList.toggle('interrupted',!!f.skipActionBy&&f.cur>0);
 }
 for(const action of b.actions){
  const actor=map.get(action.from),target=map.get(action.to);if(!actor||!target)continue;
  const x=+actor.dataset.x,y=+actor.dataset.y,tx=+target.dataset.x,ty=+target.dataset.y;
  const dx=w*(tx-x)/100,dy=h*(ty-y)/100;
  const duration=Math.max(150,360/speed);
  const shownAmount=Number.isFinite(action.amount)?wholeStat(action.amount):action.amount;
  const healing=action.kind.includes('heal')||action.kind==='cleric-aid';
  const aimed=healing||action.kind==='shield';
  const area=['cover','weaken','flowers','banner'].includes(action.kind);
  const labels={'shield-spike':'Protection field',burn:'Burn · −'+shownAmount,'emergency-heal':'Full health',crossbow:'−'+shownAmount,reflect:'Reflect · '+shownAmount,flowers:'Healing flowers',vow:'Stats ↑',banner:'Banner raised',mask:'Damage ↑',cloak:'Invisible', 'ritual-shield':'+3 shields','ritual-break':'Shield broke',redirect:'Guarded · −'+shownAmount,backstab:'Back hit · −'+shownAmount,interrupt:'Interrupt',interrupted:'Action lost',shield:'Armor',weaken:'Weakened area',cover:'Guard area'};
  if(healing&&action.amount===0&&!action.buff&&!action.pulse)continue;
  const label=healing?(action.amount>0?'+'+shownAmount+(action.buff?' · DMG ↑':''):'DMG ↑'):
   labels[action.kind]??(action.redirected?'Redirected':action.amount===0&&action.absorbed?'Blocked':'−'+shownAmount);
  const lineKind=healing?'heal':action.kind==='shield'||action.kind==='redirect'?'shield':'attack';
  if(action.pulse&&action.radius&&!calm)ring(fx,x,y,action.radius,healing?'heal':'shield',duration+160);
  if(action.from!==action.to&&!area)beam(fx,x,y,dx,dy,calm?160:aimed?duration+80:Math.min(240,duration),0,lineKind,calm);
  if(!calm&&actor.animate&&!area){
   if(!aimed)actor.querySelector('.unit-emblem').animate([{filter:'none'},{filter:'brightness(1.45)'},{filter:'none'}],{duration:Math.max(90,duration*.68)});
   if(action.from!==action.to)target.querySelector('.unit-emblem').animate([{filter:'none'},{filter:'brightness(1.40)'},{filter:'none'}],{duration:Math.max(90,duration*.73)});
  }
  emit(fx,action.kind==='redirect'?x:tx,Math.max(6,(action.kind==='redirect'?y:ty)-7),label,healing?'heal':action.kind,calm?140:duration,0);
 }
}
