// Rewind snapshots are battle-local. The use count and earned stats deliberately
// live outside snapshots, otherwise rewinding would erase the cost and reward.
export const rewindDuration=(uses,base=5000)=>Math.max(1000,base*.99**Math.max(0,uses));
const protectedKey=new Set(['rewindState','rewindVisual','onHeal','actions','highHooks','eternalRealTime','memnonSaves']);
const activeCaster=b=>[...b.a,...b.e].some(f=>f.cur>0&&f.name==='Rebefore'&&!f.tempKind&&!f.crewRole&&!f.starship&&!f.charterEnemy);
export function rewindFrame(b,force=false){
 if(!b.rewindState&&!activeCaster(b))return;
 const r=b.rewindState??={frames:[],pending:null,uses:new Map(),earned:new Map(),sequence:0};
 if(!activeCaster(b)&&!force)return;
 if(!force&&r.frames.length&&b.timeMs-r.frames.at(-1).timeMs<70)return;
 const fields=Object.fromEntries(Object.entries(b).filter(([key,value])=>!protectedKey.has(key)&&typeof value!=='function'));
 r.frames.push({timeMs:b.timeMs,field:structuredClone(fields),earned:new Map(r.earned)});
 // Keep the last sample before the five-second window as well.
 while(r.frames.length>1&&r.frames[1].timeMs<=b.timeMs-5400)r.frames.shift();
}
export function requestRewind(b,re,f,base=5000,award=1){
 const r=b.rewindState;
 if(!r||!r.frames.length)return false;
 if(!r.pending){
  const uses=r.uses.get(re.id)??0;
  r.pending={caster:re.id,fate:f.id,from:b.timeMs,award,nominal:rewindDuration(uses,base)};
 }
 return true;
}
export function applyRewind(b,boost,emit){
 const r=b.rewindState,p=r?.pending;
 if(!p)return false;
 const target=Math.max(0,p.from-p.nominal);
 // Retain exact requested arena time. Positions/projectiles/RNG come from the
 // most recent sampled state at or before that time.
 const frame=r.frames.findLast(f=>f.timeMs<=target)??r.frames[0];
 if(!frame){r.pending=null;return false;}
 const prior=new Map([...b.a,...b.e].map(f=>[f.id,{x:f.x,y:f.y}]));
 const restored=structuredClone(frame.field);
 for(const k of Object.keys(b))if(!protectedKey.has(k)&&typeof b[k]!=='function'&&!Object.hasOwn(restored,k))delete b[k];
 Object.assign(b,restored,{timeMs:target,actions:[]});
 r.uses.set(p.caster,(r.uses.get(p.caster)??0)+1);
 r.earned.set(p.fate,(r.earned.get(p.fate)??0)+p.award);
 for(const f of [...b.a,...b.e]){
  const count=r.earned.get(f.id)??0;
  const missing=count-(frame.earned.get(f.id)??0);
  if(missing>0)boost(b,f,missing);
 }
 const caster=[...b.a,...b.e].find(f=>f.id===p.caster);
 const ally=[...b.a,...b.e].find(f=>f.id===p.fate);
 const paths=[...b.a,...b.e].flatMap(f=>{
  const prev=prior.get(f.id);
  return prev&&Number.isFinite(f.x)&&Number.isFinite(prev.x)&&Number.isFinite(f.y)&&Number.isFinite(prev.y)
   ?[{id:f.id,dx:prev.x-f.x,dy:prev.y-f.y}]:[];
 });
 b.rewindVisual={sequence:++r.sequence,from:p.from,to:target,duration:p.nominal,paths};
 if(caster&&ally)emit(b,'eternal-rewind',caster,ally,0);
 b.log='Rebefore rewinds the arena.';
 r.pending=null;r.frames=r.frames.filter(f=>f.timeMs<target);
 rewindFrame(b,true);
 return true;
}
