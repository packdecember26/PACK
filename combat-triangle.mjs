// Baseline ratings use the native Common Fate stat scale. Normalize per group so
// the triangle compares emphasis; absolute totals below each axis retain scale.
const finite=n=>Number.isFinite(n)&&n>0?n:0;
const DEFENSE_CLASSES=new Set(['Paladin','Templar','Guardian']);
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=n=>new Intl.NumberFormat('en-US').format(Math.floor(n));
const axes=[['Healing','heal',112,35],['Damage','damage',29,150],['Defense','defense',195,150]];
const midpoint=[112,111.667];
let svgSeq=0;
export function combatBalance(state,fates){
 const raw={heal:0,damage:0,defense:0};
 for(const f of fates){
  if(!f)continue;
  const hp=finite(f.hp),atk=finite(f.atk),heal=finite(f.heal),klass=f.klass;
  raw.heal+=heal*(klass==='Healer'?2:1);
  raw.damage+=klass==='Healer'?0:atk;
  raw.defense+=hp;
 }
 // Primarily durability, with emphasis reflecting how much a Fate protects others.
 const protection=fates.reduce((sum,f)=>sum+(f&&DEFENSE_CLASSES.has(f.klass)?finite(f.hp)*.25:0),0);
 const rating={heal:raw.heal/25,damage:raw.damage/40,defense:(raw.defense+protection)/140};
 const best=Math.max(rating.heal,rating.damage,rating.defense);
 const relative=Object.fromEntries(Object.entries(rating).map(([k,v])=>[k,best?v/best:0]));
 return {raw,rating,relative};
}
export function combatTriangle(state,fates,title='Deployed squad'){
 const {raw,relative}=combatBalance(state,fates),id='combat-triangle-fill-'+(++svgSeq);
 const points=axes.map(([,k,x,y])=>[midpoint[0]+(x-midpoint[0])*relative[k],midpoint[1]+(y-midpoint[1])*relative[k]].map(n=>n.toFixed(2)).join(',')).join(' ');
 const levels=axes.map(([label,k])=>label+' '+number(raw[k])+' ('+Math.round(relative[k]*100)+'% of strongest role)').join(', ');
 const weak=axes.filter(([,k])=>relative[k]<.38).map(([label])=>label.toLowerCase());
 return '<figure class="combat-triangle"><figcaption>'+escape(title)+'</figcaption>'+
 '<svg viewBox="0 0 224 181" role="img" aria-label="'+levels+'"><defs><linearGradient id="'+id+'" x1="0" x2="1" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop offset="0%" stop-color="#84dcba"/><stop offset="45%" stop-color="#ed978f"/><stop offset="100%" stop-color="#90b9f9"/></linearGradient></defs>'+
 '<path class="combat-triangle-frame" d="M112 35 29 150H195Z M112 60 56 137H168Z M112 86 84 124H140Z M112 35V112L29 150 M112 112 195 150"/>'+
 '<polygon class="combat-triangle-fill" points="'+points+'" fill="url(#'+id+')"/>'+
 axes.map(([label,k],i)=>'<text class="triangle-axis axis-'+k+'" x="'+[112,33,191][i]+'" y="'+[21,169,169][i]+'" text-anchor="middle">'+label+'</text>').join('')+
 '</svg><dl class="triangle-stat-list">'+axes.map(([label,k])=>'<div><dt>'+label+(k==='defense'?' (HP)':'')+'</dt><dd>'+number(raw[k])+'</dd></div>').join('')+'</dl>'+
 '<small>'+(fates.some(Boolean)?(weak.length?'Low emphasis: '+weak.join(', ')+'.':'No major gaps.'):'No Fates deployed.')+'</small></figure>';
}
