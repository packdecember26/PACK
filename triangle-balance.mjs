// One definition shared by the squad preview, Auto Fill and deterministic combat.
import {isTherian,THERIAN_TYPE} from './roster.mjs?v=0.1.215';
import {classOf} from './classes.mjs?v=0.1.215';
import {scaledItem,CROSSBOW,canEquipItem} from './items.mjs?v=0.1.189';
const finite=n=>Number.isFinite(n)&&n>0?n:0;
const protectors=new Set(['Paladin','Templar','Guardian']);
export function triangleProfile(fates,gearFor=f=>f.itemCopies??[]){
 const raw={heal:0,damage:0,defense:0};
 let protection=0;
 for(const f of fates){
  if(!f)continue;
  const hp=finite(f.hp),atk=finite(f.atk),heal=isTherian(f)?0:finite(f.heal),klass=isTherian(f)?THERIAN_TYPE:classOf(f);
  let healing=heal*(klass==='Healer'?2:1),damage=klass==='Healer'?0:atk,defense=hp;
  const copies=gearFor(f)?.filter(Boolean)??[];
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
 const rating={heal:raw.heal/25,damage:raw.damage/40,defense:(raw.defense+protection)/200};
 const best=Math.max(rating.heal,rating.damage,rating.defense);
 const relative=Object.fromEntries(Object.entries(rating).map(([k,v])=>[k,best?v/best:0]));
 const balance=best?Math.min(...Object.values(rating))/best:0;
 const boost=1+2.5*Math.pow(balance,.85)*Math.min(3,fates.filter(Boolean).length)/3;
 return {raw,rating,relative,balance,boost};
}

// Strength still matters: multiply normalized total power by the actual formation bonus.
export function triangleScore(profile){
 return Object.values(profile.rating).reduce((sum,n)=>sum+n,0)*Math.pow(profile.boost,1.35);
}
// Apply only to battle snapshots, never to owned Fate stats. Both sides use the same rules.
export function applyTriangleBonus(party){
 const profile=triangleProfile(party);
 if(profile.boost>1)for(const f of party){
  const scale=n=>Math.min(Number.MAX_SAFE_INTEGER,Math.round(n*profile.boost));
  if(Number.isFinite(f.hp)&&f.hp>0){const cur=f.cur??f.hp;f.hp=scale(f.hp);f.cur=Math.max(0,scale(cur));}
  if(Number.isFinite(f.atk)&&f.atk>0)f.atk=scale(f.atk);
  if(Number.isFinite(f.heal)&&f.heal>0)f.heal=scale(f.heal);
 }
 return profile;
}
