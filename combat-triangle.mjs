import {isTherian,THERIAN_TYPE} from './roster.mjs?v=0.1.134';
import {itemSlots} from './engine.mjs?v=0.1.148';
import {scaledItem,CROSSBOW,canEquipItem} from './items.mjs?v=0.1.140';

const finite=n=>Number.isFinite(n)&&n>0?n:0;
const protectors=new Set(['Paladin','Templar','Guardian']);
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=n=>new Intl.NumberFormat('en-US').format(Math.floor(n));
const axes=[['Healing','heal',60,13],['Damage','damage',10,100],['Defense','defense',110,100]];
let svgSeq=0;

export function combatBalance(state,fates){
 const raw={heal:0,damage:0,defense:0};
 let protection=0;
 for(const f of fates){
  if(!f)continue;
  const hp=finite(f.hp),atk=finite(f.atk),heal=isTherian(f)?0:finite(f.heal),klass=isTherian(f)?THERIAN_TYPE:f.klass;
  let healing=heal*(klass==='Healer'?2:1),damage=klass==='Healer'?0:atk,defense=hp;
  const copies=Array.isArray(state?.owned)&&Array.isArray(state?.itemInventory)&&f.id!=null?itemSlots(state,f.id).filter(Boolean):[];
  for(const {slug,lv,r} of copies){
   const e=scaledItem(lv,r);
   switch(slug){
    case 'magic-twin-chalice': {
     const extra=Math.max(0,2*e.twin-1);
     healing+=heal;defense+=hp*extra;break;
    }
    case 'yellow-funeral-flowers': healing+=hp*e.flowerRecover*1.5;break;
    case 'barbed-silver-jewelry': damage+=atk*e.reflectFraction*.35;break;
    case 'kept-promise-ring': healing+=heal*e.vowBoost*.25;damage+=(klass==='Healer'?0:atk)*e.vowBoost*.25;defense+=hp*e.vowBoost*.25;break;
    case CROSSBOW: if(canEquipItem(slug,klass))damage+=atk*Math.max(.15,e.crossbowDamage*e.crossbowFireRate-1+.15);break;
    case 'ritual-shield-scroll': defense+=hp*.06*e.shieldCount;break;
    case 'white-war-banner': damage+=(klass==='Healer'?0:atk)*e.bannerDamage*e.bannerSpeed*Math.min(.7,e.bannerActions/10);break;
    case 'bloodied-iron-mask': damage+=(klass==='Healer'?0:atk)*e.maskDamage*Math.min(.7,e.maskActions/10);break;
    case 'tattered-black-cloak': defense+=hp*.04*e.cloakActions;break;
   }
  }
  raw.heal+=healing;raw.damage+=damage;raw.defense+=defense;
  if(protectors.has(klass))protection+=hp*.25;
 }
 // Relative role strengths are an estimate, not a simulation or raw HP/ATK.
 const rating={heal:raw.heal/25,damage:raw.damage/40,defense:(raw.defense+protection)/140};
 const best=Math.max(rating.heal,rating.damage,rating.defense);
 const relative=Object.fromEntries(Object.entries(rating).map(([k,v])=>[k,best?v/best:0]));
 return {raw,rating,relative};
}

function cornerColor(n){
 const ramp=[[0,[165,48,56]],[.52,[216,157,56]],[1,[80,197,139]]];
 const [a,b]=n<.52?ramp.slice(0,2):ramp.slice(1);
 return '#'+a[1].map((v,i)=>Math.round(v+(b[1][i]-v)*(n-a[0])/(b[0]-a[0])).toString(16).padStart(2,'0')).join('');
}

export function combatTriangle(state,fates,title='Deployed squad'){
 const {raw,relative}=combatBalance(state,fates),id='combat-triangle-'+(++svgSeq);
 const present=fates.some(Boolean);
 const levels=present?axes.map(([label,k])=>label+' '+number(raw[k])+' ('+Math.round(relative[k]*100)+'% of strongest role)').join(', '):'No Fates deployed';
 const weak=axes.filter(([,k])=>relative[k]<.38).map(([label])=>label.toLowerCase());
 const tip=levels+'. '+(present?(weak.length?'Low emphasis: '+weak.join(', ')+'. ':'No major gaps. ')+'Role balance estimate includes equipped item effects.':'');
 const outline='M60 13 10 100H110Z';
 const defs=axes.map(([,k,x,y])=>'<radialGradient id="'+id+'-'+k+'" gradientUnits="userSpaceOnUse" cx="'+x+'" cy="'+y+'" r="68"><stop stop-color="'+cornerColor(relative[k])+'"/><stop offset=".32" stop-color="'+cornerColor(relative[k])+'" stop-opacity=".9"/><stop offset="1" stop-color="'+cornerColor(relative[k])+'" stop-opacity="0"/></radialGradient>').join('');
 return '<figure class="combat-triangle" title="'+escape(tip)+'"><figcaption>'+escape(title)+'</figcaption>'+
 '<svg viewBox="0 0 120 112" role="img" aria-label="'+escape(tip)+'"><defs>'+defs+'</defs>'+
 '<path d="'+outline+'" fill="'+(present?'#b88e4c':'#302c2d')+'"/>'+
 (present?axes.map(([,k])=>'<path d="'+outline+'" fill="url(#'+id+'-'+k+')"/>').join(''):'')+
 '<path class="combat-triangle-grid" d="M43 42h34 M27 71h66 M60 13v58 M10 100l68-39 M110 100 43 61"/>'+
 '<path class="combat-triangle-frame" d="'+outline+'"/>'+
 '<text class="triangle-axis" x="60" y="8" text-anchor="middle">Healing</text>'+
 '<text class="triangle-axis" x="10" y="109">Damage</text>'+
 '<text class="triangle-axis" x="110" y="109" text-anchor="end">Defense</text></svg></figure>';
}
