import {basicActionCopy} from './basic-action-copy.mjs?v=0.1.154';
import {THERIAN_COMBAT_COPY} from './therian-display.mjs?v=0.1.146';
import {itemById,itemDescription} from './items.mjs?v=0.1.189';
import {ASCENSION_RARITIES,itemRarity} from './ascension.mjs?v=0.1.188';
import {abilityDescription} from './signature-scaling.mjs?v=0.1.215';
import {fleetItem} from './fleet.mjs?v=0.1.222';
import {BUFF_LABELS,healthStatus,healthPoints,activeBattleBuffs,zoneTone,combatCaption} from './battle-status.mjs?v=0.1.218';
import {ANONYMOUS_COMMANDER} from './commander-privacy.mjs?v=0.1.10';
import {wholeStat} from './display-stats.mjs?v=0.1.6';
import {exposedVista} from './star-map.mjs?v=0.1.218';
import {ORIGIN_LENGTH,galaxyMeta} from './charter.mjs?v=0.1.218';
import {actionCooldown} from './spatial.mjs?v=0.1.217';
import {byFateName,RARITY_BORDER,isTherian} from './roster.mjs?v=0.1.215';
import {CLASS,classOf} from './classes.mjs?v=0.1.215';
import {fateArt,fatePortraitPath} from './fate-art.mjs?v=0.1.166';

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const bearingOnScreen=f=>(f.facing*180/Math.PI+90)+'deg';
const clock=b=>wholeStat(b.timeMs/1000)+'s';
export function arenaPortrait(f){
 if(f.charterEnemy){
  const {atlas,tile}=f.charterEnemy;
  return '<span class="unit-artwork" aria-hidden="true"><span class="charter-enemy-portrait" style="--enemy-atlas:url(./assets/charter-enemies/'+atlas+'.webp);--enemy-tile-x:'+50*(tile%3)+'%;--enemy-tile-y:'+50*Math.floor(tile/3)+'%"></span></span>';
 }
 const shipPortrait=f.shipArt?'charter-fates/'+f.shipArt:f.shipHullKey?'carrier/'+f.shipHullKey+'.svg':null;
 if(shipPortrait)return '<span class="unit-artwork" aria-hidden="true"><img class="unit-portrait ship-portrait" src="./assets/'+shipPortrait+'" alt="" decoding="sync"></span>';
 if(f.crewArt)return '<span class="unit-artwork" aria-hidden="true"><img class="unit-portrait" src="./assets/charter-fates/'+f.crewArt+'" alt="" decoding="sync"></span>';
 const portrait=byFateName.get(f.name);
 if(!portrait)return fateArt(f.name);
 return '<span class="unit-artwork" aria-hidden="true"><img class="unit-portrait" src="./assets/'+fatePortraitPath(portrait.slug)+'" alt="" decoding="sync"></span>';
}
const safeText=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const combatName=f=>f.name+((f.tempKind==='astral'||f.tempKind==='parallel')?' · Astral':f.tempKind==='afterimage'?' · Afterimage':f.twinOf?' Twin':'');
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
function battleItems(f,details=false){
 if(f.crewRole){
  return [...new Set([...Object.keys(f.crewGearPerks??{}),f.crewGear].filter(Boolean))].flatMap(key=>{
   const gear=fleetItem(key,0);
   return gear?.kind==='gear'&&gear.art?[{name:gear.name,art:'charter-fates/'+gear.art,description:details?gear.description:''}]:[];
  });
 }
 const copies=new Map((f.itemCopies??[]).map(copy=>[copy.slug,copy]));
 return [...new Set([...copies.keys(),...(f.items??[]),f.item].filter(Boolean))].flatMap(slug=>{
  const item=itemById.get(slug),copy=copies.get(slug);
  return item?[{name:item.name,art:'items/'+item.id+'.webp',lv:copy?.lv,rarity:ASCENSION_RARITIES[itemRarity(copy??{slug})],
   description:details?itemDescription({slug,lv:copy?.lv??1,r:itemRarity(copy??{slug})}):''}]:[];
 });
}
function rosterItems(f){
 const icons=battleItems(f);
 return icons.length?'<div class="roster-item-strip" role="group" aria-label="Equipped items">'+icons.map(item=>
  '<img src="./assets/'+item.art+'" width="12" height="17" decoding="async" alt="'+safeText(item.name)+'" title="'+safeText(item.name)+'">'
 ).join('')+'</div>':'';
}
const displayedCombatClass=f=>isTherian(f)?'Therian':classOf(f);
const fateTitleClass=f=>'fate-title'+(f.starship||f.crewRole||f.crewArt||f.charterEnemy?' fate-title-charter':'');
function rosterCard(f,side){
 const name=safeText(combatName(f)),enemy=side==='enemy';
 return '<article class="roster-health-card" data-roster-unit="'+f.id+'"'+(!f.cur?' data-ko="true"':'')+'>'+
  '<div class="roster-portrait">'+arenaPortrait(f)+'</div><div class="roster-health-info"><strong class="'+fateTitleClass(f)+'" title="'+name+'">'+name+'</strong>'+
  healthMarkup(f)+'<div class="roster-health-numbers">'+healthNumbers(f)+'</div></div>'+rosterItems(f)+
  (enemy?'<button type="button" class="roster-inspect" data-action="inspect-enemy-fate" data-val="'+f.id+'" aria-haspopup="dialog" aria-label="Inspect '+name+'"></button>':'')+'</article>';
}
function rosterHealth(party,side){
 return '<section class="arena-roster '+side+'" aria-label="'+(side==='enemy'?'Enemy health':'Ally health')+'">'+party.filter(f=>!f.tempKind).map(f=>rosterCard(f,side)).join('')+'</section>';
}
export function enemyFateDetails(b,id){
 const f=b?.e?.find(enemy=>enemy.id===id&&!enemy.tempKind);
 if(!f)return null;
 const m=healthStatus(f),klass=displayedCombatClass(f),gear=battleItems(f,true),captions=activeBattleBuffs(f,b).map(key=>BUFF_LABELS[key]).filter(Boolean);
 const affiliation=[f.starship?'Starship':f.crewRole??klass,!f.charterEnemy&&!f.starship?ASCENSION_RARITIES[f.displayRarity??f.r]:null,
  Number.isInteger(f.lv)?'Lv '+f.lv:null].filter(Boolean).join(' · ');
 const rows=[['Health',healthPoints(f,m.hp)+' / '+healthPoints(f,m.max)],['Attack',healthPoints(f,f.atk??0)],
  ...(!f.starship?[['Healing',healthPoints(f,f.heal??0)]]:[]),
  ...(m.bonus?[['Bonus HP',healthPoints(f,m.bonus)]]:[]),...(m.armor?[['Armor',healthPoints(f,m.armor)]]:[]),...(m.ritual?[['Shields',m.ritual]]:[]),
  ...(Number.isFinite(f.crewDefense)?[['Defense',wholeStat(f.crewDefense)]]:[]),
  ...(f.starship&&Number.isFinite(f.handling)?[['Handling',wholeStat(f.handling)],['Speed',wholeStat(f.travel??0)]]:[])];
 const signature=!f.starship&&!f.crewRole&&!f.charterEnemy?abilityDescription(f):null;
 const charterType=fateTitleClass(f).includes('fate-title-charter'),detailsClass=charterType?'fate-detail-charter':'fate-detail-god';
 const kit=gear.length?'<ul class="enemy-fate-items">'+gear.map(item=>
  '<li><img src="./assets/'+item.art+'" width="32" height="44" alt="" decoding="async"><div><strong>'+safeText(item.name)+'</strong>'+
  (item.rarity||item.lv?'<small>'+safeText([item.rarity,item.lv?'Lv '+item.lv:null].filter(Boolean).join(' · '))+'</small>':'')+
  (item.description?'<p>'+safeText(item.description)+'</p>':'')+'</div></li>').join('')+'</ul>':'<p class="muted">No items equipped.</p>';
 return '<div class="dialog-top"><div><small class="eyebrow">Enemy · '+safeText(clock(b))+'</small><h2 id="enemy-fate-title" class="'+fateTitleClass(f)+'">'+safeText(combatName(f))+
  '</h2></div><form method="dialog"><button autofocus>Close</button></form></div>'+
  '<div class="enemy-fate-identity '+detailsClass+'"><div class="roster-portrait">'+arenaPortrait(f)+'</div><div><p class="fate-meta'+(charterType?' fate-meta-charter':'')+'">'+safeText(affiliation)+'</p><small class="muted">'+
  (m.hp?'Combat stats when opened':'Defeated')+'</small></div></div>'+
  '<dl class="enemy-fate-stats '+detailsClass+'">'+rows.map(([key,value])=>'<div><dt>'+key+'</dt><dd>'+safeText(value)+'</dd></div>').join('')+'</dl>'+
  (captions.length?'<p class="enemy-fate-buffs">'+safeText(captions.join(' · '))+'</p>':'')+
  (b.basicActionKits&&!charterType?basicActionCopy(klass).map(([name,description])=>'<p class="enemy-fate-signature"><strong class="fate-ability-name">'+safeText(name)+'</strong> · '+safeText(description)+'</p>').join(''):
   isTherian(f)?'<p class="enemy-fate-signature"><strong class="fate-ability-name">Therian</strong> · '+THERIAN_COMBAT_COPY+'</p>':'')+
  (signature?'<p class="enemy-fate-signature"><strong class="fate-ability-name">'+safeText(signature.title??signature.tier+' ability')+'</strong> · '+safeText(signature.parts.map(p=>p.text).join(''))+'</p>':'')+
  '<section class="enemy-fate-gear"><h3>Equipment</h3>'+kit+'</section>';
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
function shipSprite(side){
 const friendly=side==='ally',hull=friendly?'#b6ada0':'#7d829a',trim=friendly?'#606c72':'#9c615c';
 const body=friendly?'M24 3 32 14 41 22 43 38 31 35 29 46 19 46 17 35 5 38 7 22 16 14Z':'M24 2 31 15 45 19 43 32 35 30 32 45 24 39 16 45 13 30 5 32 3 19 17 15Z';
 return '<svg class="arena-ship-sprite" viewBox="0 0 48 48" aria-hidden="true"><path fill="'+hull+'" stroke="#d5d8db" stroke-width=".75" d="'+body+'"/><path fill="'+trim+'" d="M24 7 30 23 28 36 20 36 18 23ZM7 26 15 22 16 34 8 36ZM41 26 33 22 32 34 40 36Z"/><path fill="#bce9f5" d="M22 14h4l3 8H19Z"/><path fill="#f7b56e" d="M18 35h3v7h-3Zm9 0h3v7h-3Z"/></svg>';
}
const arenaKind=f=>f.starship?'ship':f.crewRole||f.crewArt||f.charterEnemy?'charter':isTherian(f)?'therian':'goddess';
const hasActiveTherian=party=>party.some(f=>f.cur>0&&arenaKind(f)==='therian');
function token(f,side,b){
 const fill=b.done?0:Math.round(100*actionCooldown(f,b.timeMs));
 const ring='<svg class="unit-cooldown" viewBox="0 0 48 48" aria-hidden="true"><circle class="cooldown-track" cx="24" cy="24" r="22" pathLength="100"/><circle class="cooldown-fill" cx="24" cy="24" r="22" pathLength="100" stroke-dasharray="'+fill+' 100"/></svg>';
 const {x,y}=f,klass=displayedCombatClass(f),meta=klass==='Therian'?['Th','Damage','Therian combat instincts']:CLASS[klass],name=combatName(f),tag=f.starship?'S':f.crewRole?.[0]??meta[0];
 return '<div class="arena-unit '+side+(f.cur===0?' ko':'')+(b.done?' battle-ended':'')+(f.starship?' starship-unit':'')+(f.tempKind?' celestial-'+f.tempKind:'')+'" data-cooldown="'+fill+'" data-unit="'+f.id+'" data-x="'+x+'" data-y="'+y+'" data-class="'+klass+'" data-arena-kind="'+arenaKind(f)+'" style="left:'+x+'%;top:'+y+'%;--rarity-border:'+(RARITY_BORDER[f.displayRarity??f.r]??RARITY_BORDER[0])+';--ship-heading:'+bearingOnScreen({...f,facing:f.heading??f.facing})+'"><div class="unit-motion"><div class="unit-emblem">'+(f.starship&&(side!=='ally'||!f.shipArt&&!f.shipHullKey)?shipSprite(side):arenaPortrait(f))+ring+'<span class="unit-buff-rings" data-buffs="'+activeBattleBuffs(f,b).join(' ')+'" aria-hidden="true">'+buffRings(activeBattleBuffs(f,b))+'</span><span class="ritual-orbit" aria-hidden="true"></span><span class="unit-facing" aria-hidden="true" style="--facing:'+bearingOnScreen(f)+'"></span><span class="unit-role" title="'+(f.starship?'Starship':f.crewRole??safeText(klass+': '+(b.basicActionKits?basicActionCopy(klass).map(([name])=>name).join(' / '):meta[2])))+'">'+tag+'</span></div>'+healthMarkup(f,'unit-hp')+'<span class="unit-name '+fateTitleClass(f)+'" title="'+safeText(name)+'">'+safeText(name)+'</span><span class="unit-visibility-tag tone-cloak"'+(f.cur>0&&(f.cloakActs>0||f.celestialHidden)&&!b.done?'':' hidden')+'>Invisible</span></div></div>';
}
export function arenaVenue(b){
 if(b.stage===null||b.stage==='ranked'||b.stage==='unranked'){
  const vista=exposedVista(0,true,'galaxy-2');
  return {className:'quick-arena arena-sky-'+vista.className,name:'',asset:vista.file,hue:vista.hue};
 }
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
 const enemyLabel=b.stage===null||b.stage==='ranked'||b.stage==='unranked'?ANONYMOUS_COMMANDER:'OPPONENT · '+b.enemyTotal;
 return '<div class="arena-meta opponents"><span>'+enemyLabel+'</span>'+(b.waves>1?'<small class="arena-wave">Wave '+b.wave+'/'+b.waves+'</small>':'')+'<small data-round>'+clock(b)+'</small>'+sky+'</div>'+
  rosterHealth(b.e,'enemy')+'<div class="arena-field '+place.className+(b.godEncounter?' arena-scale-gods':'')+(hasActiveTherian(b.a)||hasActiveTherian(b.e)?' arena-scale-therians':'')+(b.shipDuel?' starship-arena':'')+'" role="group" aria-label="Battle arena, opponents above and your '+(b.shipDuel?'starship':b.galaxy?'crew':'squad')+' below">'+matte+
  b.e.map(f=>token(f,'enemy',b)).join('')+b.a.map(f=>token(f,'ally',b)).join('')+
  '<div class="arena-zones" aria-hidden="true"></div><div class="arena-candles" aria-hidden="true"></div><div class="arena-shots" aria-hidden="true"></div><div class="arena-fx" aria-hidden="true"></div></div>'+
  rosterHealth(b.a,'ally')+'<p class="arena-legend combat-legend"><span class="tone-heal">Heal</span><span class="tone-attack">Attack</span><span class="tone-overhealth">Bonus HP</span><span class="tone-armor">Armor</span><span class="tone-ritual">Ritual Shields</span><span>White ring: action timer</span></p>'+itemNoticePanel(b)+'<p class="battle-log" data-combat-log>'+safeText(b.log||'Fighters are closing the distance.')+'</p>';
}
function emit(layer,x,y,n,kind,duration,stack=0,calm=false){
 const f=document.createElement('span');f.className='arena-number tone-'+kind;f.style.left=Math.max(10,Math.min(90,x))+'%';
 f.style.top=Math.max(9,Math.min(90,y))+'%';f.style.marginTop=(-stack*13)+'px';f.textContent=n;layer.append(f);
 if(calm||!f.animate){setTimeout(()=>f.remove(),duration);return;}
 const anim=f.animate([{opacity:0,transform:'translate(-50%,-20%)'},{opacity:1,offset:.12},{opacity:1,offset:.58},{opacity:0,transform:'translate(-50%,-115%)'}],{duration});
 anim.onfinish=()=>f.remove();
}
function paintProjectiles(layer,b,w,h,limit=Infinity){
 if(!layer)return;
 const active=b.done?[]:b.projectiles??[],shots=new Map([...layer.children].map(el=>[+el.dataset.shot,el]));
 for(const shot of active.slice(-limit)){
  let node=shots.get(shot.id);const arrow=['crossbow','mythic-arrow'].includes(shot.action.kind);
  if(!node){
   node=document.createElement(arrow?'img':'i');node.dataset.shot=shot.id;
   node.className=arrow?'arena-crossbow-bolt':'arena-projectile '+(shot.action.kind==='mythic-shield'?'mythic-shield-shot ': '')+(shot.action.from.side?'hostile':'friendly');
   if(arrow){node.src='./assets/items/templar-bolt.png';node.alt='';}
   layer.append(node);
  }
  node.style.left=shot.x+'%';node.style.top=shot.y+'%';
  node.style.rotate=Math.atan2(shot.vy*h,shot.vx*w)+'rad';
  shots.delete(shot.id);
 }
 for(const node of shots.values())node.remove();
}
function meleeCone(layer,x,y,dx,dy,calm){
 const f=document.createElement('i');f.className='arena-melee-cone';
 f.style.left=x+'%';f.style.top=y+'%';f.style.rotate=Math.atan2(dy,dx)+'rad';layer.append(f);
 if(calm||!f.animate){setTimeout(()=>f.remove(),135);return;}
 const a=f.animate([{opacity:.82},{opacity:0}],{duration:210});a.onfinish=()=>f.remove();
}
function ring(layer,x,y,r,kind,duration=0){
 const f=document.createElement('span');f.className='arena-radius '+kind;f.style.left=x+'%';f.style.top=y+'%';f.style.width=2*r+'%';f.style.height=2*r+'%';layer.append(f);
 if(duration&&f.animate){const a=f.animate([{opacity:0},{opacity:.58,offset:.25},{opacity:0}],{duration});a.onfinish=()=>f.remove();}
 else if(duration)setTimeout(()=>f.remove(),duration);
 return f;
}
const arenaViews=new WeakMap();
function unitRefs(node){
 const get=selector=>node.querySelector(selector);
 return {node,name:get('.unit-name'),arrow:get('.unit-facing'),cooldown:get('.cooldown-fill'),
  hp:get('.unit-hp'),buffs:get('.unit-buff-rings'),orbit:get('.ritual-orbit'),tag:get('.unit-visibility-tag')};
}
function celestialLine(layer,z){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),line=document.createElementNS(ns,'polyline');
 svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('class','celestial-line '+z.kind);
 line.setAttribute('points',z.points.map(p=>p.x+','+p.y).join(' '));line.setAttribute('vector-effect','non-scaling-stroke');
 svg.append(line);layer.append(svg);
}
function rosterRefs(node){
 return {node,hp:node.querySelector('.combat-health'),numbers:node.querySelector('.roster-health-numbers'),name:node.querySelector('.roster-health-info>strong')};
}
function elementFromMarkup(markup){
 const template=document.createElement('template');
 template.innerHTML=markup;
 return template.content.firstElementChild;
}
function getArenaView(panel){
 let view=arenaViews.get(panel);
 if(view?.field?.isConnected&&panel.contains(view.field))return view;
 const field=panel.querySelector('.arena-field'),fx=panel.querySelector('.arena-fx');
 if(!field||!fx)return null;
 const units=new Map();
 for(const node of field.querySelectorAll('[data-unit]'))units.set(+node.dataset.unit,unitRefs(node));
 const rosters=new Map([...panel.querySelectorAll('[data-roster-unit]')].map(node=>[
  +node.dataset.rosterUnit,rosterRefs(node)]));
 const feed=panel.querySelector('[data-item-feed]');
 view={field,fx,units,rosters,feed,feedList:feed?.querySelector('ul'),
  zones:panel.querySelector('.arena-zones'),candles:field.querySelector('.arena-candles'),shots:field.querySelector('.arena-shots'),
  round:panel.querySelector('[data-round]'),log:panel.querySelector('[data-combat-log]'),
  waveLabel:panel.querySelector('.arena-wave'),
  allyRoster:panel.querySelector('.arena-roster.ally'),enemyRoster:panel.querySelector('.arena-roster.enemy')};
 arenaViews.set(panel,view);
 return view;
}
// Measure once when the arena width changes rather than forcing layout
// on every combat frame. Long names shrink; their accessible text stays intact.
export function fittedBattleNameSize(normalSize,availableWidth,naturalWidth){
 if(!(availableWidth>0&&naturalWidth>availableWidth))return normalSize;
 return Math.floor(normalSize*availableWidth/naturalWidth*10)/10;
}
let nameMeasure=null;
function sizeBattleName(el,width){
 if(!el||width<=1)return;
 const props=getComputedStyle(el),normal=parseFloat(props.fontSize);
 if(!(normal>0))return;
 if(!nameMeasure)nameMeasure=document.createElement('canvas').getContext('2d');
 let natural=Array.from(el.textContent).length*normal*.6;
 if(nameMeasure){
  nameMeasure.font=props.fontWeight+' '+normal+'px '+props.fontFamily;
  natural=nameMeasure.measureText(el.textContent).width;
 }
 const size=fittedBattleNameSize(normal,width-2,natural);
 el.style.fontSize=size<normal?size+'px':'';
}
function paintGraveCandles(layer,zones){
 if(!layer)return;
 const candles=zones.filter(z=>z.kind==='grave-candle');
 const key=candles.map(z=>z.x+','+z.y).join(';');
 if((layer.dataset.key??'')===key)return;
 layer.dataset.key=key;layer.replaceChildren();
 for(const z of candles){
  const marker=document.createElement('span');marker.className='arena-grave-candle';
  marker.style.left=z.x+'%';marker.style.top=z.y+'%';
  const label=document.createElement('span');label.className='arena-grave-candle-label';label.textContent='candle';
  const shape=document.createElement('i');shape.className='arena-grave-candle-shape';
  marker.append(label);marker.append(shape);layer.append(marker);
 }
}
export function paintArena(panel,b,speed,{compactEffects=false,simple=false}={}){
 const view=getArenaView(panel);if(!view)return;
 const {field,fx,zones,candles,shots,units,rosters,feed,feedList,round,log}=view;
 // Read arena dimensions before any per-frame writes to avoid a forced layout.
 const w=field.clientWidth,h=field.clientHeight,calm=reduced(),dense=speed>=4||compactEffects;
 const fxLimit=simple?0:compactEffects?18:48;
 const participants=[...b.a,...b.e], liveIds=new Set(participants.map(f=>f.id));
 const therianScale=hasActiveTherian(participants);
 if(view.therianScale!==therianScale){
  field.classList.toggle('arena-scale-therians',therianScale);view.therianScale=therianScale;
 }
 // Reserves and summons change the roster, not the existing image elements.
 for(const [id,refs] of units)if(!liveIds.has(id)){refs.node.remove();units.delete(id);}
 for(const [id,refs] of rosters)if(!liveIds.has(id)){refs.node.remove();rosters.delete(id);}
 let added=false;
 for(const [side,party,roster] of [['ally',b.a,view.allyRoster],['enemy',b.e,view.enemyRoster]]){
  for(const f of party){
   const prior=units.get(f.id);
   if(b.infEnabled&&prior&&(!prior.node.classList.contains(side)||prior.name.title!==combatName(f)||prior.node.dataset.class!==displayedCombatClass(f))){
    prior.node.remove();units.delete(f.id);
    rosters.get(f.id)?.node.remove();rosters.delete(f.id);
   }
   if(!units.has(f.id)){
    const node=elementFromMarkup(token(f,side,b));
    field.insertBefore(node,zones);units.set(f.id,unitRefs(node));added=true;
   }
   if(!f.tempKind&&roster&&!rosters.has(f.id)){
    const node=elementFromMarkup(rosterCard(f,side));
    roster.append(node);rosters.set(f.id,rosterRefs(node));added=true;
   }
  }
 }
 if(view.waveLabel){
  const label='Wave '+b.wave+'/'+b.waves;
  if(view.waveLabel.textContent!==label)view.waveLabel.textContent=label;
 }
 if(!simple&&(added||view.nameWidth!==w)&&w>0){
  view.nameWidth=w;
  // Clear any prior fitting so responsive CSS determines the new base font.
  const nodes=[...units.values(),...rosters.values()].map(r=>r.name).filter(el=>el&&!el.classList.contains('fate-title'));
  for(const el of nodes)el.style.fontSize='';
  const widths=nodes.map(el=>el.clientWidth);
  nodes.forEach((el,i)=>sizeBattleName(el,widths[i]));
 }
 const elapsed=clock(b);if(round.textContent!==elapsed)round.textContent=elapsed;
 const layers=new Map(), buffPopups=[];
 const popup=(node,label,tone,important=false)=>{
  const id=node.dataset.unit,stack=layers.get(id)??0;
  if(stack>=(dense?2:4)||fx.childElementCount>=fxLimit)return;
  layers.set(id,stack+1);
  // Even fast autoplay leaves the captions on-screen long enough to read.
  emit(fx,+node.dataset.x,+(node.dataset.y)-6,label,tone,important?1050:Math.max(620,800/speed),stack,calm);
 };
 const seen=Number(feed?.dataset.sequence??0),latest=b.itemNoticeSequence??0;
 if(feed&&latest!==seen){
  feed.hidden=false;feed.dataset.sequence=latest;feedList.innerHTML=itemNoticeRows(b);
 }
 for(const f of participants){
  const refs=units.get(f.id);if(!refs)continue;const token=refs.node;
  if(refs.x!==f.x){refs.x=f.x;token.dataset.x=f.x;token.style.left=f.x+'%';}
  if(refs.y!==f.y){refs.y=f.y;token.dataset.y=f.y;token.style.top=f.y+'%';}
  if(f.starship)token.style.setProperty('--ship-heading',bearingOnScreen({...f,facing:f.heading??f.facing}));
  const arrow=refs.arrow;if(arrow&&f.cur>0)arrow.style.setProperty('--facing',bearingOnScreen(f));
  const fill=b.done?0:Math.round(100*actionCooldown(f,b.timeMs));
  if(+token.dataset.cooldown!==fill){
   token.dataset.cooldown=fill;
   refs.cooldown?.setAttribute('stroke-dasharray',fill+' 100');
  }
  token.classList.toggle('battle-ended',b.done);
  const m=healthStatus(f),roster=rosters.get(f.id);
  patchHealth(refs.hp,f,m);
  if(roster&&patchHealth(roster.hp,f,m)){
   roster.node.dataset.ko=String(!f.cur);
   roster.numbers.innerHTML=healthNumbers(f,m);
  }
  const buffs=activeBattleBuffs(f,b),buffKey=buffs.join(' '),buffNode=refs.buffs;
  if(buffNode.dataset.buffs!==buffKey){
   const before=(buffNode.dataset.buffs??'').split(' ');
   buffNode.dataset.buffs=buffKey;buffNode.innerHTML=buffRings(buffs);
   for(const key of buffs)if(!simple&&!before.includes(key)&&key!=='armor'&&key!=='cloak')buffPopups.push([token,BUFF_LABELS[key],key]);
  }
  const count=f.cur>0?f.ritualShields??0:0;
  if(Number(token.dataset.ritual??-1)!==count){
   token.dataset.ritual=String(count);
   const orbit=refs.orbit;orbit.replaceChildren();
   const shown=Math.min(count,6);
   for(let i=0;i<shown;i++){
    const tiny=document.createElement('i');tiny.style.setProperty('--shield-angle',360*i/shown+'deg');orbit.append(tiny);
   }
   if(count>shown){
    const extra=document.createElement('small');extra.textContent=String(count);orbit.append(extra);
   }
  }
  const invisible=f.cur>0&&(f.cloakActs>0||f.celestialHidden)&&!b.done;
  token.classList.toggle('cloaked',invisible);
  refs.tag.hidden=!invisible;
  token.classList.toggle('banner-boost',f.cur>0&&f.bannerActs>0);
  token.classList.toggle('ko',f.cur===0);token.classList.toggle('blessed',!!f.blessing&&f.cur>0);token.classList.toggle('interrupted',!!f.skipActionBy&&f.cur>0);
 }
 paintGraveCandles(candles,b.zones);
 if(simple){
  if(!view.simple){zones?.replaceChildren();shots?.replaceChildren();fx.replaceChildren();view.simple=true;}
  return;
 }
 if(zones){
  const fields=(b.infFields??[]).filter(f=>f.owner.cur&&b.timeMs<f.start+(f.duration??40000)).map(f=>({
   owner:f.owner.id,kind:'infinite-atmost',until:f.start+(f.duration??40000),x:f.owner.x,y:f.owner.y,radius:f.radius*(1-(b.timeMs-f.start)/(f.duration??40000))
  }));
  const visibleZones=[...b.zones.filter(z=>z.kind!=='grave-candle'),...fields];
  const key=visibleZones.map(z=>z.owner+':'+z.kind+':'+z.until+':'+(z.kind==='flowers'?z.x+','+z.y:'')).join(';');
  if(zones.dataset.key!==key){
   zones.dataset.key=key;zones.replaceChildren();
   for(const z of visibleZones){
    if(z.points){celestialLine(zones,z);}
    else if(z.kind==='banner'||z.kind==='celestial-banner'){
     const flag=document.createElement('span');flag.className='arena-banner-marker tone-banner '+z.kind;flag.textContent='⚑';zones.append(flag);
    }else ring(zones,z.x,z.y,z.radius,z.kind+' tone-'+(zoneTone[z.kind]??'armor'));
   }
  }
  visibleZones.forEach((zone,i)=>{const el=zones.children[i];if(zone.points&&el){el.style.opacity=Math.max(0,(zone.until-b.timeMs)/(zone.until-zone.since));}
   else if(el){el.style.left=zone.x+'%';el.style.top=zone.y+'%';
    if(zone.kind==='infinite-atmost')el.style.width=el.style.height=2*zone.radius+'%';}});
 }
 if(b.actions.length&&log.textContent!==b.log)log.textContent=b.log;
 paintProjectiles(shots,b,w,h,compactEffects?16:Infinity);
 for(const [node,label,key] of buffPopups)popup(node,label,key,true);
 for(const action of b.actions){
  const source=units.get(action.from),destination=units.get(action.to);if(!source||!destination)continue;
  const actor=source.node,target=destination.node;
  const x=+actor.dataset.x,y=+actor.dataset.y,tx=+target.dataset.x,ty=+target.dataset.y;
  const dx=w*(tx-x)/100,dy=h*(ty-y)/100;
  if(action.kind.endsWith('-launch'))continue;
  const duration=Math.max(150,360/speed);
  const caption=combatCaption(action),healing=action.kind.includes('heal')||action.kind==='cleric-aid';
  const tone=caption?.tone??zoneTone[action.kind]??(healing?'heal':'armor');
  if(action.kind==='infinite-seer'&&!calm&&fx.childElementCount<fxLimit){
   celestialLine(fx,{kind:'infinite-beam',points:[{x,y},{x:tx,y:ty}]});
   const beam=fx.lastElementChild;setTimeout(()=>beam?.remove(),560);
  }
  if(action.kind==='ashen-burn'&&!calm&&fx.childElementCount<fxLimit)ring(fx,tx,ty,7,'tone-burn',580);
  if((action.pulse||action.kind==='therian-roar')&&action.radius&&!calm&&!compactEffects&&fx.childElementCount<fxLimit)ring(fx,x,y,action.radius,(healing?'heal':'shield')+' tone-'+tone,duration+160);
  if(!compactEffects&&fx.childElementCount<fxLimit&&['hit','backstab','therian-burst','therian-charged'].includes(action.kind))meleeCone(fx,x,y,dx,dy,calm);
  if(caption)popup(caption.atActor?actor:target,caption.label,caption.tone,caption.tone!=='attack');
 }
}
