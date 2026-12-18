import {goddessNumber} from './ability-values.mjs?v=0.1.160';
const stat=(base,unit='%',direction='up')=>Object.freeze({base,unit,direction});
const seconds=(base,direction)=>stat(base,'s',direction);
const entry=(tier,title,values,copy)=>Object.freeze({tier,title,values:Object.freeze(values),copy});
export const NEW_SIGNATURES=Object.freeze({
 Whisper:entry('Mythic','Quiet Mercy',{heal:stat(12),wait:seconds(6,'down')},v=>['A damaging attack heals the most wounded other ally for ',v.heal,' of their max HP. ',v.wait,' cooldown.']),
 String:entry('Mythic','Severing Thread',{damage:stat(65),wait:seconds(5,'down')},v=>['A damaging attack against a surviving enemy cuts them again for ',v.damage,' of her attack. ',v.wait,' cooldown.']),
 Everwake:entry('Eternal','Everwaking Aegis',{shield:stat(45),wait:seconds(8,'down')},v=>['At battle start and every ',v.wait,', shields each living ally and herself for ',v.shield,' of their max HP.']),
 Afterlight:entry('Eternal','Mercy After Death',{heal:stat(70)},v=>['When another ally falls, heals every surviving ally and herself for ',v.heal,' of their max HP.']),
 'Last Silence':entry('Eternal','Final Word',{damage:stat(240),lock:seconds(3),wait:seconds(8,'down')},v=>['Every ',v.wait,', strikes the lowest-health targetable enemy for ',v.damage,' of her attack and blocks their healing for ',v.lock,' on a hit.']),
 Stillhour:entry('Eternal','Borrowed Time',{pause:seconds(2),wait:seconds(9,'down')},v=>['Every ',v.wait,', interrupts all targetable enemies for ',v.pause,'.']),
 'Final Dawn':entry('Eternal','First Sunrise',{damage:stat(150),wait:seconds(8,'down')},v=>['Every ',v.wait,', strikes every targetable enemy for ',v.damage,' of her attack.']),
 Nevernight:entry('Eternal','Deny the Night',{revive:stat(85)},v=>['The first time she would fall to damage, returns with ',v.revive,' of her max HP.']),
 Deathless:entry('Eternal','Deathless Vow',{revive:stat(70)},v=>['Once per battle, when another ally would fall to damage, saves them with ',v.revive,' of their max HP.']),
 Endsong:entry('Eternal','The Ending Chord',{strip:stat(75),damage:stat(95),wait:seconds(7,'down')},v=>['Every ',v.wait,', strips ',v.strip,' of each targetable enemy’s armor and hits them for ',v.damage,' of her attack.']),
 'First Breath':entry('Eternal','Breath of Creation',{heal:stat(48),wait:seconds(6,'down')},v=>['Every ',v.wait,', heals all living allies and herself for ',v.heal,' of their max HP.'])
});
const real=f=>f?.cur>0&&!f.tempKind&&!f.crewRole&&!f.starship&&!f.charterEnemy&&!f.infForm&&!f.twinOf;
const party=(b,side)=>side?b.e:b.a;
const value=(b,f,key)=>{const v=NEW_SIGNATURES[f.name].values[key];return goddessNumber(b,f,v.base,v.direction)*(v.unit==='s'?1000:0.01);};
const lowest=group=>group.reduce((best,f)=>!best||f.cur/f.hp<best.cur/best.hp?f:best,null);
const amount=(f,n)=>Math.max(1,Math.round(f.hp*n));
const due=(b,f,key='wait')=>b.timeMs>=(f.highSignatureAt??value(b,f,key));
const spend=(b,f)=>{f.highSignatureAt=b.timeMs+value(b,f,'wait');};
const heal=(b,from,to,fraction,kind,h)=>{
 const n=h.heal(b,from,to,amount(to,fraction));if(n>0)h.emit(b,kind,from,to,n,{buff:true});
};
export function highSignatureHit(b,from,to,hit,h){
 if(!b.highSignatures||!real(from)||to.tempKind||hit<=0||from.side===to.side||(from.highSignatureAt??0)>b.timeMs)return;
 if(from.name==='Whisper'){
  const ally=lowest(party(b,from.side).filter(f=>real(f)&&f!==from&&f.cur<f.hp&&!h.healBlocked(b,f)));
  if(ally){spend(b,from);heal(b,from,ally,value(b,from,'heal'),'whisper-mercy',h);}
 }else if(from.name==='String'&&to.cur){
  spend(b,from);h.damage(from,to,from.atk*value(b,from,'damage'),'string-sever');
 }
}
export function highSignatureDeath(b,fallen,h){
 if(!b.highSignatures||fallen.tempKind)return;
 const allies=party(b,fallen.side).filter(real);
 for(const from of allies)if(from.name==='Afterlight')for(const to of allies)heal(b,from,to,value(b,from,'heal'),'afterlight-mercy',h);
}
export function highSignatureRescue(b,to){
 if(!b.highSignatures||to.cur||to.tempKind||to.coffinSealed||to.crewRole||to.starship||to.charterEnemy)return null;
 const owner=to.name==='Nevernight'&&!to.infForm&&!to.twinOf&&!to.highRescueUsed?to:
   party(b,to.side).find(f=>real(f)&&f!==to&&f.name==='Deathless'&&!f.highRescueUsed);
 return owner?{owner,hp:Math.min(to.hp,amount(to,value(b,owner,'revive')))}:null;
}
export function highSignatureTick(b,h,opening=false){
 if(!b.highSignatures)return;
 for(const from of [...b.a,...b.e]){
  if(!real(from)||NEW_SIGNATURES[from.name]?.tier!=='Eternal'||!NEW_SIGNATURES[from.name].values.wait)continue;
  if(opening?from.name!=='Everwake':!due(b,from))continue;
  const allies=party(b,from.side).filter(real);
  const enemies=party(b,1-from.side).filter(f=>f.cur&&!f.tempKind&&h.targetable(f));
  if(!allies.length||(!enemies.length&&!['Everwake','First Breath'].includes(from.name)))continue;
  spend(b,from);
  switch(from.name){
   case 'Everwake':
    for(const to of allies){
     const shield=amount(to,value(b,from,'shield')),added=Math.max(0,shield-(to.celestialShield??0));
     if(added){to.celestialShield=shield;h.emit(b,'everwake-aegis',from,to,added,{buff:true});}
    }
    break;
   case 'Last Silence':{
    const target=lowest(enemies),struck=h.damage(from,target,from.atk*value(b,from,'damage'),'silence-final-word');
    if(struck?.cur)struck.sacrilegeUntil=Math.max(struck.sacrilegeUntil??0,b.timeMs+value(b,from,'lock'));
    break;
   }
   case 'Stillhour':for(const to of enemies){to.staggerUntil=Math.max(to.staggerUntil??0,b.timeMs+value(b,from,'pause'));h.emit(b,'stillhour-pause',from,to,0);}break;
   case 'Endsong':
   case 'Final Dawn':
    for(const to of enemies){
     if(from.name==='Endsong')to.ward=Math.max(0,(to.ward??0)*(1-value(b,from,'strip')));
     h.damage(from,to,from.atk*value(b,from,'damage'),from.name==='Endsong'?'endsong-chord':'dawn-sunrise');
    }
    break;
   case 'First Breath':for(const to of allies)heal(b,from,to,value(b,from,'heal'),'first-breath',h);break;
  }
 }
}
