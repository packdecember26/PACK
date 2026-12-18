import {requestRewind} from './original-eternal-rewind.mjs?v=0.1.189';
import {ITEMS,canEquipItem} from './items.mjs?v=0.1.189';
import {classOf} from './classes.mjs?v=0.1.189';
import {itemRarity} from './ascension.mjs?v=0.1.188';
import {goddessNumber} from './ability-values.mjs?v=0.1.160';
const num=(base,unit='%')=>({base,unit});
const skills=Object.freeze({
 Ambition:['Beyond All Limits',['At battle start, allied damage and max health increase by ',num(100),'. Other allies move ',num(100),' faster. Ambition moves and attacks ',num(1000),' faster.']],
 Influence:['Absolute Allegiance',['While she lives, all but one original enemy join her side. Each time the opposing side runs out of fighters, another original enemy returns to face her. Gains ',num(100),' base stats per surviving original enemy.']],
 Relica:['Armory Without End',['Every second, grants each living goddess ally a random compatible max-level item at their rarity for this battle. Repeated items refresh instead of stacking.']],
 Rebefore:['Before the End',['When another ally would fall, rewinds the arena by ',num(5,'s'),' and grants that ally ',num(100),' stacking base stats for this battle. Repeated rewinds reach back less far. Cannot rewind her own death.']],
 Siphon:['What Was Yours',['Drains ',num(5),' of remaining combat stats from enemies each second and shares the loss among allies. Cannot fall before another ally while she has a living teammate.']],
 Epiphany:['Astral Conversion',['Executes enemies at ',num(20),' HP or lower and raises them as full-strength astral allies for this battle.']],
 Source:['No Bottom',['Each second, heals each living ally for ',num(10),' of their own max HP. Excess healing builds extra health bars while Source lives.']],
 Space:['Cross the Threshold',['A purple field extends ',num(20,' range'),' from each living ally. Enemies who enter are executed and raised as full-strength astral allies for this battle.']],
 Ion:['As One',['Enemies share incoming damage. Allies share healing and Eternal stat bonuses. When defeated, Ion executes her attacker.']]
});
export const originalEternalDetails=fate=>{
 const rule=Object.hasOwn(skills,fate?.name)?skills[fate.name]:null;if(!rule)return null;
 return {tier:'Eternal',title:rule[0],parts:rule[1].map(p=>typeof p==='string'?{text:p,scales:false}:{text:+goddessNumber({fullGoddessScaling:true},fate,p.base).toFixed(2)+p.unit,scales:true})};
};
const g=(b,f,n)=>goddessNumber(b,f,n);
const named=(f,n)=>f?.name===n&&(f.r??7)===7&&!f.tempKind&&!f.crewRole&&!f.starship&&!f.charterEnemy;
const active=f=>f?.cur>0&&f.tempKind!=='afterimage';
const party=(b,s)=>s===0?b.a:b.e;
const all=b=>[...b.a,...b.e];
const god=f=>!f.crewRole&&!f.starship&&!f.charterEnemy;
const alive=(b,s)=>party(b,s).filter(active);
const leader=(b,s,n)=>alive(b,s).find(f=>named(f,n));
const origin=f=>f.eternalOrigin??f.side;
const MAX=Number.MAX_SAFE_INTEGER;
const finite=n=>Math.max(0,Math.min(MAX,Number.isFinite(n)?n:MAX));
export const ETERNAL_PREVIEW=Object.freeze({drain:.05,spaceRadius:20});
const base=f=>f.eternalBase??={hp:f.hp,atk:f.atk??0,heal:f.heal??0,move:1,rate:1};
export const eternalMove=f=>f.eternalMove??1;
export const eternalRate=f=>f.eternalRate??1;
function changeOne(f,delta){
 const hp=Math.max(1,finite(f.hp+(delta.hp??0)));
 if(f.cur>0)f.cur=Math.max(1,Math.min(hp,Math.round(f.cur/f.hp*hp)));
 f.hp=hp;
 f.atk=finite(f.atk+(delta.atk??0));f.heal=finite((f.heal??0)+(delta.heal??0));
 f.eternalMove=Math.max(.05,finite(eternalMove(f)+(delta.move??0)));
 f.eternalRate=Math.max(.05,finite(eternalRate(f)+(delta.rate??0)));
}
function boost(b,f,delta,share=true){
 changeOne(f,delta);
 if(share&&leader(b,f.side,'Ion'))for(const ally of alive(b,f.side))if(ally!==f)changeOne(ally,delta);
}
export const eternalItemBoost=(b,f,delta)=>boost(b,f,delta);
export const rewindBoost=(b,f,stacks)=>boost(b,f,factor(f,stacks),false);
const factor=(f,k)=>Object.fromEntries(Object.entries(base(f)).map(([key,v])=>[key,v*k]));
function transfer(b,f,side){
 const src=party(b,f.side), at=src.indexOf(f);
 if(at<0||f.side===side)return;
 src.splice(at,1);party(b,side).push(f);f.side=side;
 f.focusId=null;f.focusUntil=0;f.pathKey=null;
}
function influence(b,f,emit){
 if(!active(f)||!named(f,'Influence'))return;
 const foes=all(b).filter(t=>active(t)&&!t.tempKind&&origin(t)!==f.side);
 const delta=(foes.length-(f.influenceCount??0))*g(b,f,1);
 if(delta){boost(b,f,factor(f,delta),false);f.influenceCount=foes.length;}
 const controlled=foes.filter(t=>t.influenceBy===f.id);
 const hostile=foes.filter(t=>t.side!==f.side&&t.influenceBy==null).sort((a,b)=>Number(named(b,'Influence'))-Number(named(a,'Influence'))||a.id-b.id);
 if(!hostile.length&&controlled.length){
  const target=controlled[0];target.influenceBy=null;transfer(b,target,origin(target));emit(b,'eternal-release',f,target,0);return;
 }
 for(const target of hostile.slice(1)){
  if(target.influenceBy!=null)continue;
  target.influenceBy=f.id;transfer(b,target,f.side);emit(b,'eternal-influence',f,target,0);
 }
}
export function eternalStart(b,emit){
 const cards=all(b);if(!cards.some(f=>Object.keys(skills).some(n=>named(f,n))))return;
 b.eternal={next:1000,fallen:[false,false],seq:-4000000};
 for(const f of cards){f.eternalOrigin=f.side;base(f);}
 for(const a of cards.filter(f=>named(f,'Ambition'))){
  for(const f of alive(b,a.side)){
   const B=base(f),own=f===a;
   boost(b,f,{hp:B.hp*g(b,a,1),atk:B.atk*g(b,a,1),move:g(b,a,own?10:1),rate:own?g(b,a,10):0});
  }
  emit(b,'eternal-ambition',a,a,0);
 }
 for(const f of cards.filter(f=>named(f,'Influence')))influence(b,f,emit);
}
export function eternalFatal(b,to,before,emit){
 if(!b.eternal)return false;
 if(named(to,'Siphon')&&!b.eternal.fallen[to.side]&&alive(b,to.side).some(f=>f!==to&&!f.tempKind)){
  to.cur=1;emit(b,'eternal-siphon-guard',to,to,0);return true;
 }
 const re=leader(b,to.side,'Rebefore');
 if(!re||re===to||to.tempKind)return false;
 if(!requestRewind(b,re,to,g(b,re,5000),g(b,re,1)))return false;
 // Keep the target out of death-trigger paths until the current tick ends.
 Object.assign(to,before);to.cur=Math.max(1,to.cur);return true;
}
export function eternalShareDamage(b,to,raw){
 if(!b.eternal||!leader(b,1-to.side,'Ion'))return [[to,raw]];
 const others=alive(b,to.side).filter(f=>f!==to);
 const part=Math.floor(raw/(others.length+1));
 return [[to,raw-part*others.length],...others.map(a=>[a,part])];
}
export function eternalShareHeal(b,from,to,amount,heal){
 if(!b.eternal||!amount||!leader(b,to.side,'Ion'))return;
 for(const ally of alive(b,to.side))if(ally!==to)heal(b,from,ally,amount,false,true);
}
export function eternalDeath(b,fallen,killer,emit,death){
 if(!b.eternal||fallen.tempKind)return;
 b.eternal.fallen[fallen.side]=true;
 if(named(fallen,'Ion')&&active(killer)&&killer.side!==fallen.side){
  const before={cur:killer.cur,bonusHp:killer.bonusHp,sourceHp:killer.sourceHp,celestialShield:killer.celestialShield};
  killer.cur=0;
  if(!eternalFatal(b,killer,before,emit)){emit(b,'eternal-ion-retaliation',fallen,killer,0);death(b,killer,fallen);}
 }
 for(const f of all(b).filter(t=>named(t,'Influence'))){
  if(!f.cur){
   for(const t of all(b).filter(t=>t.influenceBy===f.id)){t.influenceBy=null;transfer(b,t,origin(t));}
  }else influence(b,f,emit);
 }
}
function astral(b,owner,victim,place,emit,death,init){
 const before={cur:victim.cur,bonusHp:victim.bonusHp,sourceHp:victim.sourceHp,celestialShield:victim.celestialShield};
 victim.cur=0;
 if(eternalFatal(b,victim,before,emit))return;
 const B=base(victim);
 const copy={id:b.eternal.seq--,name:victim.name,klass:victim.klass,role:victim.role,r:victim.r,godFate:victim.godFate,
  hp:B.hp,cur:B.hp,atk:B.atk,heal:B.heal,items:[],itemCopies:[],tempKind:'eternal-astral',tempUntil:Infinity};
 init?.(copy);
 place(copy,party(b,owner.side).length,owner.side,victim.x,victim.y,owner.temper,b.timeMs+250);
 party(b,owner.side).push(copy);
 emit(b,'eternal-astral',owner,copy,0);death(b,victim,owner);
}
export function eternalTick(b,{emit,place,death,heal,random,init,healBlocked}){
 if(!b.eternal)return;
 for(const side of [0,1]){
  const space=leader(b,side,'Space'),epi=leader(b,side,'Epiphany');
  if(!space&&!epi)continue;
  for(const enemy of alive(b,1-side)){
   if(!active(enemy)||enemy.tempKind||enemy.starship)continue;
   const near=space&&alive(b,side).some(a=>Math.hypot(a.x-enemy.x,a.y-enemy.y)<=g(b,space,ETERNAL_PREVIEW.spaceRadius));
   if(near||epi&&enemy.cur<=enemy.hp*g(b,epi,.2))astral(b,near?space:epi,enemy,place,emit,death,init);
  }
 }
 while(b.timeMs>=b.eternal.next){
  b.eternal.next+=1000;
  for(const side of [0,1]){
   const allies=alive(b,side), foes=alive(b,1-side);
   const s=leader(b,side,'Siphon');
   if(s&&allies.length){
    const drain=g(b,s,ETERNAL_PREVIEW.drain);
    for(const foe of foes){
     const d={hp:Math.min(foe.hp-1,Math.floor(foe.hp*drain)),atk:Math.floor(foe.atk*drain),heal:Math.floor((foe.heal??0)*drain),move:eternalMove(foe)*drain,rate:eternalRate(foe)*drain};
     changeOne(foe,Object.fromEntries(Object.entries(d).map(([k,v])=>[k,-v])));
     for(const a of allies)boost(b,a,Object.fromEntries(Object.entries(d).map(([k,v])=>[k,v/allies.length])),false);
    }
   }
   const rel=leader(b,side,'Relica'),source=leader(b,side,'Source');
   for(const f of allies){
    if(!f.cur)continue;
    if(rel&&god(f)){
     const r=Math.min(f.r??0,7),legal=ITEMS.filter(i=>itemRarity(i)===r&&canEquipItem(i.id,classOf(f)));
     const item=legal[Math.floor(random()*legal.length)];
     if(item){
      const copy={slug:item.id,lv:99,r},already=(f.itemCopies??[]).some(i=>i.slug===copy.slug&&i.lv===99&&i.r>=r);
      if(!already){f.itemCopies=[...(f.itemCopies??[]).filter(i=>i.slug!==copy.slug),copy];f.items=[...new Set([...(f.items??[]),copy.slug])];}
      emit(b,'eternal-relica',rel,f,0,{item:copy.slug});
     }
    }
    if(source&&!healBlocked?.(b,f)){
     const amount=Math.max(1,Math.floor(f.hp*g(b,source,.1)));
     const restored=heal(b,source,f,amount);
     const extra=f.cur>=f.hp?amount-restored:0;
     if(f.cur>=f.hp)f.sourceLayers=true;
     if(extra>0)f.bonusHp=finite((f.bonusHp??0)+extra);
     if(restored||extra)emit(b,'eternal-source',source,f,restored+extra);
    }
   }
  }
 }
 b.zones=b.zones.filter(z=>z.kind!=='eternal-space');
 for(const side of [0,1]){const owner=leader(b,side,'Space');if(owner)for(const a of alive(b,side))b.zones.push({kind:'eternal-space',side,owner:a.id,x:a.x,y:a.y,radius:g(b,owner,ETERNAL_PREVIEW.spaceRadius),until:Infinity});}
}
