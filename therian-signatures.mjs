// Shared signature values drive both the in-game copy and battle actions.
import {signatureLevelFactor} from './ability-values.mjs?v=0.1.160';
const signatures=Object.freeze({
 Reliquary:{tier:'Celestial',title:'Cryptward',interval:9,power:18},
 Nullwake:{tier:'Infinite',title:'Dead Air',interval:11,damage:42,stun:1.4},
 Memnon:{tier:'Eternal',title:'Still Here',power:36}
});
const values=(f,scaling)=>{
 const base=Object.hasOwn(signatures,f?.name)?signatures[f.name]:null;if(!base)return null;
 const factor=scaling?signatureLevelFactor(f.lv):1;
 const {tier,title,interval,power,damage,stun}=base;
 return {tier,title,interval:interval*(2-factor),power:power*factor,damage:damage*factor,stun:stun*factor};
};
const format=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
const fixed=text=>({text,scales:false});
const scaled=(value,unit)=>({text:format.format(value)+unit,scales:true});
export function therianSignatureDetails(f,{memnonLastStand=true}={}){
 const v=values(f,true);if(!v)return null;
 const parts=f.name==='Reliquary'?[fixed('Every '),scaled(v.interval,'s'),fixed(', shields the most wounded living ally for '),scaled(v.power,'%'),fixed(' of that ally’s maximum health. It shields itself if alone; the effect does not stack.')]:
  f.name==='Nullwake'?[fixed('Every '),scaled(v.interval,'s'),fixed(', strikes the targetable enemy with the highest attack for '),scaled(v.damage,'%'),fixed(' of Nullwake’s attack and delays their actions for '),scaled(v.stun,'s'),fixed(' if the hit gets through and they survive.')]:
  [fixed('Once per battle, while Memnon lives, the first otherwise-lethal damage to another real ally is stopped. The ally is left with at least '),scaled(v.power,'%'),fixed(' of their maximum health.'),...(memnonLastStand?[fixed(' He survives ordinary lethal damage while another original ally lives. Other Fates’ finishing abilities take priority.')]:[])];
 return {tier:v.tier,title:v.title,parts};
}
const real=f=>f.cur>0&&f.twinOf==null&&!f.tempKind&&!f.infCharm;
const signatureUser=(f,name)=>real(f)&&f.type==='Therian'&&f.therianRules===true&&f.name===name;
export function therianSignatureTick(b,{emit,damage,targetable}){
 for(const side of [0,1]){
  const friends=side===0?b.a:b.e,foes=side===0?b.e:b.a;
  for(const f of friends){
   if(!signatureUser(f,'Reliquary')&&!signatureUser(f,'Nullwake'))continue;
   const v=values(f,b.signatureScaling);
   f.nextTherianSignature??=v.interval*1000;
   if(b.timeMs<f.nextTherianSignature)continue;
   if(f.name==='Reliquary'){
    const ally=friends.filter(a=>a!==f&&real(a)).sort((a,c)=>a.cur/a.hp-c.cur/c.hp||a.id-c.id)[0]??f;
    const old=ally.celestialShield??0;
    ally.celestialShield=Math.max(old,Math.floor(ally.hp*v.power/100));
    emit(b,'therian-cryptward',f,ally,ally.celestialShield-old,{buff:true});
   }else{
    const victim=foes.filter(e=>real(e)&&targetable(e)).sort((a,c)=>c.atk-a.atk||a.id-c.id)[0];
    if(!victim)continue;
    const hit=damage(f,victim,f.atk*v.damage/100,'therian-dead-air');
    if(hit?.cur&&!hit.tempKind){
     hit.staggerAt=b.timeMs;
     hit.staggerUntil=Math.max(hit.staggerUntil,b.timeMs+v.stun*1000);
    }
   }
   f.nextTherianSignature=b.timeMs+v.interval*1000;
  }
 }
}
export function memnonRescue(b,to){
 if(!real(to)||to.starship||to.coffinSealed)return null;
 const side=to.side===0?b.a:b.e;
 const used=b.memnonSaves;
 const owner=side.find(f=>f!==to&&signatureUser(f,'Memnon')&&!used?.has(f.id));
 if(!owner)return null;
 (b.memnonSaves??=new Set()).add(owner.id);
 const floor=Math.floor(to.hp*values(owner,b.signatureScaling).power/100);
 const previous=to.cur;
 to.cur=Math.max(1,previous,floor);
 return {owner,restored:to.cur-previous};
}

// Only one original Memnon gets the last-to-fall rule per side; duplicates
// must not keep one another immortal. Summons and borrowed enemies don't count.
export function memnonNeedsLastStand(b,to){
 if(!b.memnonLastStand||to.name!=='Memnon'||to.type!=='Therian'||to.therianRules!==true||
    to.tempKind||to.twinOf!=null||to.infCharm||to.influenceBy!=null||to.coffinSealed||
    (to.originalSide??to.side)!==to.side)return false;
 const party=to.side===0?b.a:b.e;
 const ally=f=>f!==to&&real(f)&&!f.influenceBy&&(f.originalSide??f.side)===to.side;
 return party.some(ally)&&!party.some(f=>ally(f)&&f.name==='Memnon'&&f.type==='Therian'&&f.id<to.id);
}
