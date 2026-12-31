import {triangleProfile} from './triangle-balance.mjs?v=0.1.223';
import {itemSlots} from './engine.mjs?v=0.1.224';

const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=n=>new Intl.NumberFormat('en-US').format(Math.floor(n));
const axes=[['Healing','heal',60,13],['Damage','damage',10,100],['Defense','defense',110,100]];
let svgSeq=0;

export function combatBalance(state,fates){
 return triangleProfile(fates,f=>Array.isArray(state?.owned)&&Array.isArray(state?.itemInventory)&&f.id!=null?itemSlots(state,f.id).filter(Boolean):[]);
}

function cornerColor(n){
 const ramp=[[0,[165,48,56]],[.52,[216,157,56]],[1,[80,197,139]]];
 const [a,b]=n<.52?ramp.slice(0,2):ramp.slice(1);
 return '#'+a[1].map((v,i)=>Math.round(v+(b[1][i]-v)*(n-a[0])/(b[0]-a[0])).toString(16).padStart(2,'0')).join('');
}

export function combatTriangle(state,fates,title='Deployed squad'){
 const {raw,relative,boost}=combatBalance(state,fates),id='combat-triangle-'+(++svgSeq);
 const present=fates.some(Boolean);
 const levels=present?axes.map(([label,k])=>label+' '+number(raw[k])+' ('+Math.round(relative[k]*100)+'% of strongest role)').join(', '):'No Fates deployed';
 const weak=axes.filter(([,k])=>relative[k]<.38).map(([label])=>label.toLowerCase());
 const tip=levels+'. '+(present?(weak.length?'Low emphasis: '+weak.join(', ')+'. ':'No major gaps. ')+'Balanced roles boost HP, damage and healing in God battles. Includes equipped item effects. Team synergy ×'+boost.toFixed(2)+'.':'');
 const outline='M60 13 10 100H110Z';
 const defs=axes.map(([,k,x,y])=>'<radialGradient id="'+id+'-'+k+'" gradientUnits="userSpaceOnUse" cx="'+x+'" cy="'+y+'" r="68"><stop stop-color="'+cornerColor(relative[k])+'"/><stop offset=".32" stop-color="'+cornerColor(relative[k])+'" stop-opacity=".9"/><stop offset="1" stop-color="'+cornerColor(relative[k])+'" stop-opacity="0"/></radialGradient>').join('');
 return '<figure class="combat-triangle" title="'+escape(tip)+'"><figcaption>'+escape(title)+(fates.filter(Boolean).length>1?' · ×'+boost.toFixed(2):'')+'</figcaption>'+
 '<svg viewBox="0 0 120 112" role="img" aria-label="'+escape(tip)+'"><defs>'+defs+'</defs>'+
 '<path d="'+outline+'" fill="'+(present?'#b88e4c':'#302c2d')+'"/>'+
 (present?axes.map(([,k])=>'<path d="'+outline+'" fill="url(#'+id+'-'+k+')"/>').join(''):'')+
 '<path class="combat-triangle-grid" d="M43 42h34 M27 71h66 M60 13v58 M10 100l68-39 M110 100 43 61"/>'+
 '<path class="combat-triangle-frame" d="'+outline+'"/>'+
 '<text class="triangle-axis" x="60" y="8" text-anchor="middle">Healing</text>'+
 '<text class="triangle-axis" x="10" y="109">Damage</text>'+
 '<text class="triangle-axis" x="110" y="109" text-anchor="end">Defense</text></svg></figure>';
}
