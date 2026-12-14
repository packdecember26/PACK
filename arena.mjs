import {itemById} from './items.mjs?v=0.1.17';
import {fleetItem} from './fleet.mjs?v=0.1.9';
import {BUFF_LABELS,healthStatus,healthPoints,activeBattleBuffs,zoneTone,combatCaption} from './battle-status.mjs?v=0.1.16';
import {ANONYMOUS_COMMANDER} from './commander-privacy.mjs?v=0.1.10';
import {wholeStat} from './display-stats.mjs?v=0.1.6';
import {exposedVista} from './star-map.mjs?v=0.1.3';
import {ORIGIN_LENGTH,galaxyMeta} from './charter.mjs?v=0.1.3';
import {actionCooldown} from './spatial.mjs?v=0.1.18';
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
const safeText=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const combatName=f=>f.name+(f.twinOf?' Twin':'');
function healthLabel(f,m){
 return combatName(f)+' health'+(f.godFate?' · '+healthPoints(f,m.hp)+' / '+healthPoints(f,m.max):'')+
  (m.bonus?' · '+healthPoints(f,m.bonus)+' bonus health':'')+(m.armor?' · '+healthPoints(f,m.armor)+' armor':'')+(m.ritual?' · '+m.ritual+' ritual shields':'');
}
function healthMarkup(f,extra=''){
 const m=healthStatus(f);
 return '<div class="combat-health '+extra+'" role="progressbar" aria-label="'+safeText(healthLabel(f,m))+
  '" aria-valuemax="'+m.max+'" aria-valuenow="'+m.hp+'">'+
  '<span class="hp-base" aria-hidden="true"><i style="width:'+m.hpWidth+'%"></i></span>'+
  '<span class="hp-layer hp-overhealth" aria-hidden="true"'+(!m.bonus?' hidden':'')+'><i style="width:'+m.bonusWidth+'%"></i></span>'+
  '<span class="hp-layer hp-armor" aria-hidden="true"'+(!m.armor?' hidden':'')+'><i style="width:'+m.armorWidth+'%"></i></span>'+
  '<span class="hp-ritual" aria-hidden="true"'+(!m.ritual?' hidden':'')+'>'+m.ritual+'</span></div>';
}
function healthNumbers(f,m=healthStatus(f)){
 return '<b>'+healthPoints(f,m.hp)+'</b><span> / '+healthPoints(f,m.max)+'</span>'+
  (m.bonus?'<small class="tone-overhealth">+'+healthPoints(f,m.bonus)+' HP</small>':'')+
  (m.armor?'<small class="tone-armor">'+healthPoints(f,m.armor)+' Armor</small>':'')+
  (m.ritual?'<small class="tone-ritual">'+m.ritual+' Shield'+(m.ritual===1?'':'s')+'</small>':'');
}
function rosterItems(f){
 const icons=f.crewRole?
  [...new Set([...Object.keys(f.crewGearPerks??{}),f.crewGear].filter(Boolean))].flatMap(key=>{
   const gear=fleetItem(key,0);
   return gear?.kind==='gear'&&gear.art?[{name:gear.name,art:'charter-fates/'+gear.art}]:[];
  }):
  [...new Set([...(f.itemCopies??[]).map(copy=>copy.slug),...(f.items??[]),f.item].filter(Boolean))].flatMap(slug=>{
   const item=itemById.get(slug);
   return item?[{name:item.name,art:'items/'+item.id+'.webp'}]:[];
  });
 return icons.length?'<div class="roster-item-strip" role="group" aria-label="Equipped items">'+icons.map(item=>
  '<img src="./assets/'+item.art+'" width="12" height="17" decoding="async" alt="'+safeText(item.name)+'" title="'+safeText(item.name)+'">'
 ).join('')+'</div>':'';
}
function rosterHealth(party,side){
 return '<section class="arena-roster '+side+'" aria-label="'+(side==='enemy'?'Enemy health':'Ally health')+'">'+party.map(f=>
  '<article class="roster-health-card" data-roster-unit="'+f.id+'"'+(!f.cur?' data-ko="true"':'')+'>'+
  '<div class="roster-portrait">'+arenaPortrait(f)+'</div><div class="roster-health-info"><strong>'+safeText(combatName(f))+'</strong>'+
  healthMarkup(f)+'<div class="roster-health-numbers">'+healthNumbers(f)+'</div></div>'+rosterItems(f)+'</article>'
 ).join('')+'</section>';
}
function patchHealth(node,f,m){
 if(!node)return;
 const key=[m.hp,m.max,m.bonus,m.armor,m.ritual,m.hpWidth,m.bonusWidth,m.armorWidth].join(':');
 if(node.dataset.healthKey===key)return;
 node.dataset.healthKey=key;
 node.setAttribute('aria-label',healthLabel(f,m));node.setAttribute('aria-valuemax',m.max);node.setAttribute('aria-valuenow',m.hp);
 for(const [selector,value,width] of [['.hp-base',true,m.hpWidth],['.hp-overhealth',m.bonus,m.bonusWidth],['.hp-armor',m.armor,m.armorWidth]]){
  const row=node.querySelector(selector);row.hidden=!value;row.firstElementChild.style.width=width+'%';
 }
 const ritual=node.querySelector('.hp-ritual');ritual.hidden=!m.ritual;ritual.textContent=m.ritual;
 return true;
}
const buffRings=keys=>keys.slice(0,7).map((key,i)=>'<i class="tone-'+key+'" style="--ring-offset:'+(3+i*2)+'px"></i>').join('');
function token(f,side,b){
 const fill=b.done?0:Math.round(100*actionCooldown(f,b.timeMs));
 const ring='<svg class="unit-cooldown" viewBox="0 0 48 48" aria-hidden="true"><circle class="cooldown-track" cx="24" cy="24" r="22" pathLength="100"/><circle class="cooldown-fill" cx="24" cy="24" r="22" pathLength="100" stroke-dasharray="'+fill+' 100"/></svg>';
 const {x,y}=f,klass=classOf(f),meta=CLASS[klass],name=f.name+(f.twinOf?' Twin':''),tag=f.crewRole?.[0]??meta[0];
 return '<div class="arena-unit '+side+(f.cur===0?' ko':'')+(b.done?' battle-ended':'')+'" data-cooldown="'+fill+'" data-unit="'+f.id+'" data-x="'+x+'" data-y="'+y+'" data-class="'+klass+'" style="left:'+x+'%;top:'+y+'%;--rarity-border:'+(RARITY_BORDER[f.r]??RARITY_BORDER[0])+'"><div class="unit-motion"><div class="unit-emblem">'+arenaPortrait(f)+ring+'<span class="unit-buff-rings" data-buffs="'+activeBattleBuffs(f,b).join(' ')+'" aria-hidden="true">'+buffRings(activeBattleBuffs(f,b))+'</span><span class="ritual-orbit" aria-hidden="true"></span><span class="unit-facing" aria-hidden="true" style="--facing:'+bearingOnScreen(f)+'"></span><span class="unit-role" title="'+(f.crewRole??(klass+': '+meta[2]))+'">'+tag+'</span></div>'+healthMarkup(f,'unit-hp')+'<span class="unit-name">'+name+'</span><span class="unit-visibility-tag tone-cloak"'+(f.cur>0&&f.cloakActs>0&&!b.done?'':' hidden')+'>Invisible</span></div></div>';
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
 const sky=b.godEncounter?'<small class="arena-sky-name">God encounter · 1 God Point = 1,000,000 normal points</small>':place.name?'<small class="arena-sky-name">'+place.name+'</small>':'';
 const enemyLabel=b.stage===null||b.stage==='ranked'?ANONYMOUS_COMMANDER:'OPPONENT · '+b.enemyTotal;
 return '<div class="arena-meta opponents"><span>'+enemyLabel+'</span>'+(b.waves>1?'<small class="arena-wave">Wave '+b.wave+'/'+b.waves+'</small>':'')+'<small data-round>'+clock(b)+'</small>'+sky+'</div>'+
  rosterHealth(b.e,'enemy')+'<div class="arena-field '+place.className+(b.godEncounter?' arena-scale-gods':'')+' '+(b.timeMs===0?'arena-intro':!b.done&&b.waveAt!==undefined&&b.timeMs-b.waveAt<500?'arena-reinforcements':'')+'" role="group" aria-label="Battle arena, opponents above and your '+(b.galaxy?'crew':'squad')+' below">'+matte+
  b.e.map(f=>token(f,'enemy',b)).join('')+b.a.map(f=>token(f,'ally',b)).join('')+
  '<div class="arena-zones" aria-hidden="true"></div><div class="arena-fx" aria-hidden="true"></div></div>'+
  rosterHealth(b.a,'ally')+'<p class="arena-legend combat-legend"><span class="tone-heal">Heal</span><span class="tone-attack">Attack</span><span class="tone-overhealth">Bonus HP</span><span class="tone-armor">Armor</span><span class="tone-ritual">Ritual Shields</span><span>White ring: action timer</span></p>'+itemNoticePanel(b)+'<p class="battle-log" data-combat-log>'+(b.log||'Fighters are closing the distance.')+'</p>';
}
function emit(layer,x,y,n,kind,duration,stack=0,calm=false){
 const f=document.createElement('span');f.className='arena-number tone-'+kind;f.style.left=Math.max(10,Math.min(90,x))+'%';
 f.style.top=Math.max(9,Math.min(90,y))+'%';f.style.marginTop=(-stack*13)+'px';f.textContent=n;layer.append(f);
 if(calm||!f.animate){setTimeout(()=>f.remove(),duration);return;}
 const anim=f.animate([{opacity:0,transform:'translate(-50%,-20%)'},{opacity:1,offset:.12},{opacity:1,offset:.58},{opacity:0,transform:'translate(-50%,-115%)'}],{duration});
 anim.onfinish=()=>f.remove();
}
function flyCrossbowBolt(layer,x,y,dx,dy,ms,calm){
 const arrow=document.createElement('img');
 arrow.className='arena-crossbow-bolt';arrow.src='./assets/items/templar-bolt.png';arrow.alt='';
 arrow.style.left=x+'%';arrow.style.top=y+'%';
 const rotation=Math.atan2(dy,dx)+'rad';
 layer.append(arrow);
 if(calm||!arrow.animate){arrow.style.transform='translate('+dx+'px,'+dy+'px) rotate('+rotation+')';setTimeout(()=>arrow.remove(),120);return;}
 const flight=arrow.animate([
  {transform:'translate(0px,0px) rotate('+rotation+')'},
  {transform:'translate('+dx+'px,'+dy+'px) rotate('+rotation+')'}
 ],{duration:Math.max(36,ms),easing:'linear'});
 flight.onfinish=()=>arrow.remove();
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
     const flag=document.createElement('span');flag.className='arena-banner-marker tone-banner';flag.textContent='⚑';zones.append(flag);
    }else ring(zones,z.x,z.y,z.radius,z.kind+' tone-'+(zoneTone[z.kind]??'armor'));
   }
  }
  b.zones.forEach((zone,i)=>{const el=zones.children[i];if(el){el.style.left=zone.x+'%';el.style.top=zone.y+'%';}});
 }
 if(b.actions.length)panel.querySelector('[data-combat-log]').textContent=b.log;
 const map=new Map([...field.querySelectorAll('[data-unit]')].map(node=>[+node.dataset.unit,node]));
 const calm=reduced(),w=field.clientWidth,h=field.clientHeight;
 const rosters=new Map([...panel.querySelectorAll('[data-roster-unit]')].map(node=>[+node.dataset.rosterUnit,node]));
 const layers=new Map();
 const popup=(node,label,tone,important=false)=>{
  const id=node.dataset.unit,stack=layers.get(id)??0;
  if(stack>=4)return;
  layers.set(id,stack+1);
  // Even fast autoplay leaves the captions on-screen long enough to read.
  emit(fx,+node.dataset.x,+(node.dataset.y)-6,label,tone,important?1050:Math.max(620,800/speed),stack,calm);
 };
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
  const m=healthStatus(f),roster=rosters.get(f.id);
  patchHealth(token.querySelector('.unit-hp'),f,m);
  if(roster&&patchHealth(roster.querySelector('.combat-health'),f,m)){
   roster.dataset.ko=String(!f.cur);
   roster.querySelector('.roster-health-numbers').innerHTML=healthNumbers(f,m);
  }
  const buffs=activeBattleBuffs(f,b),buffKey=buffs.join(' '),buffNode=token.querySelector('.unit-buff-rings');
  if(buffNode.dataset.buffs!==buffKey){
   const before=buffNode.dataset.buffs.split(' ');
   buffNode.dataset.buffs=buffKey;buffNode.innerHTML=buffRings(buffs);
   for(const key of buffs)if(!before.includes(key)&&key!=='armor'&&key!=='cloak')popup(token,BUFF_LABELS[key],key,true);
  }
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
  const invisible=f.cur>0&&f.cloakActs>0&&!b.done;
  token.classList.toggle('cloaked',invisible);
  token.querySelector('.unit-visibility-tag').hidden=!invisible;
  token.classList.toggle('banner-boost',f.cur>0&&f.bannerActs>0);
  token.classList.toggle('ko',f.cur===0);token.classList.toggle('blessed',!!f.blessing&&f.cur>0);token.classList.toggle('interrupted',!!f.skipActionBy&&f.cur>0);
 }
 for(const action of b.actions){
  const actor=map.get(action.from),target=map.get(action.to);if(!actor||!target)continue;
  const x=+actor.dataset.x,y=+actor.dataset.y,tx=+target.dataset.x,ty=+target.dataset.y;
  const dx=w*(tx-x)/100,dy=h*(ty-y)/100;
  if(action.kind==='crossbow-launch'){flyCrossbowBolt(fx,x,y,dx,dy,action.projectileMs/speed,calm);continue;}
  const duration=Math.max(150,360/speed);
  const caption=combatCaption(action),healing=action.kind.includes('heal')||action.kind==='cleric-aid';
  const aimed=healing||action.kind==='shield';
  const area=['cover','weaken','flowers','banner'].includes(action.kind);
  const tone=caption?.tone??zoneTone[action.kind]??(healing?'heal':'armor');
  if(action.pulse&&action.radius&&!calm)ring(fx,x,y,action.radius,(healing?'heal':'shield')+' tone-'+tone,duration+160);
  if(action.from!==action.to&&!area&&action.kind!=='crossbow')beam(fx,x,y,dx,dy,calm?160:aimed?duration+80:Math.min(240,duration),0,'tone-'+tone,calm);
  if(caption)popup(caption.atActor?actor:target,caption.label,caption.tone,caption.tone!=='attack');
  if(!calm&&actor.animate&&!area){
   if(!aimed)actor.querySelector('.unit-emblem').animate([{filter:'none'},{filter:'brightness(1.45)'},{filter:'none'}],{duration:Math.max(90,duration*.68)});
   if(action.from!==action.to)target.querySelector('.unit-emblem').animate([{filter:'none'},{filter:'brightness(1.40)'},{filter:'none'}],{duration:Math.max(90,duration*.73)});
  }
 }
}
