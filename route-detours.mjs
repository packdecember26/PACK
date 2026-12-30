import {derelictTerminalMode} from './fleet.mjs?v=0.1.218';
import {derelictSignal,boardSeed} from './carrier-terminal.mjs?v=0.1.218';
import {galaxyUnlocked,galaxyMeta,facesGods,voyageOf,seedOf,waypoint} from './charter.mjs?v=0.1.218';
const STAGES=new Set(['fork','docked','mapped','bypassed','rejoined']);
const names=['Ghost Lantern','Mirror Anchorage','Quiet Meridian','Wishing Relay','Nacre Moon','Pale Signal','Drift Archive'];
const MAX_NODES=7,HISTORY_LIMIT=18;
export const VOYAGE_MS=940;
export const sideQuestChance=cleared=>[.36,.16,.07,.03,.01,0][Math.min(Math.max(cleared-1,0),5)];
export const sideQuestMultiplier=cleared=>1+cleared*.85+cleared*cleared*.32;
const questKind=(h,id,canFindCarrier)=>canFindCarrier&&derelictSignal(h+Math.imul(id+1,817303))?'derelict':(h+id)%2===0?'combat':'survey';
const validId=n=>Number.isInteger(n)&&n>=0&&n<MAX_NODES;
export function routeLeg(s,id){
 const v=voyageOf(s,id);
 return id==='origin'?s.cleared+(s.cleared===galaxyMeta('origin').prelude?v.legs:0):v?.legs??0;
}
function normalizeRoute(x){
 if(!Number.isSafeInteger(x?.leg)||x.leg<0||!STAGES.has(x.stage))return null;
 // Keep old one-stop saves, including a survey that was earned before this update.
 if(!Array.isArray(x.nodes)){
  const earned=['mapped','rejoined'].includes(x.stage),visited=earned||x.stage==='docked';
  return {leg:x.leg,stage:x.stage,nodes:[{id:0,lane:-1,parent:null,kind:'survey'}],visited:visited?[0]:[],completed:earned?[0]:[],at:visited?0:null};
 }
 const nodes=[];
 for(const n of x.nodes.slice(0,MAX_NODES)){
  if(!validId(n?.id)||nodes.some(old=>old.id===n.id)||![-1,1].includes(n.lane)||n.parent!==null&&!nodes.some(old=>old.id===n.parent))continue;
  nodes.push({id:n.id,lane:n.lane,parent:n.parent,kind:['combat','derelict'].includes(n.kind)?n.kind:'survey',...(n.kind==='derelict'&&[1,2].includes(n.trial)?{trial:n.trial}:{})});
 }
 if(!nodes.length)return null;
 const exists=id=>nodes.some(n=>n.id===id);
 const visited=[...new Set(Array.isArray(x.visited)?x.visited.filter(exists):[])];
 const completed=[...new Set(Array.isArray(x.completed)?x.completed.filter(id=>visited.includes(id)):[])];
 const abandoned=[...new Set(Array.isArray(x.abandoned)?x.abandoned.filter(id=>visited.includes(id)&&!completed.includes(id)):[])];
 const settled=id=>completed.includes(id)||abandoned.includes(id);
 const at=visited.includes(x.at)?x.at:visited.at(-1)??null;
 let stage=x.stage;
 if(['mapped','docked'].includes(stage)&&at===null)stage='fork';
 else if(stage==='docked'&&settled(at))stage='mapped';
 else if(stage==='mapped'&&!settled(at))stage='docked';
 return {leg:x.leg,stage,nodes,visited,completed,...(abandoned.length?{abandoned}:{}),at,failed:stage==='docked'&&x.failed===true};
}
export function detourState(raw){
 const out={};
 for(const id of Object.keys(raw??{})){
  if(!galaxyMeta(id))continue;
  const x=normalizeRoute(raw?.[id]);
  if(!x)continue;
  const history=(Array.isArray(raw[id].history)?raw[id].history:[]).map(normalizeRoute).filter(d=>d?.completed.length&&d.leg<=x.leg);
  x.history=[...new Map(history.map(d=>[d.leg,d])).values()].sort((a,b)=>a.leg-b.leg).slice(-HISTORY_LIMIT);
  out[id]=x;
 }
 return out;
}
function expand(route,seed){
 const hash=seedOf(route.leg+Math.imul(seed,37)+17267);
 const nodes=route.nodes.map(n=>({...n,name:n.kind==='derelict'?'Derelict Carrier'+(n.trial?' · Trial '+n.trial:''):names[(hash+n.id)%names.length],done:route.completed.includes(n.id),abandoned:route.abandoned?.includes(n.id)??false}));
 const active=nodes.find(n=>n.id===route.at),base=65+(hash%6)*10;
 const multiplier=sideQuestMultiplier(route.completed.length);
 return {...route,nodes,available:nodes.filter(n=>!route.visited.includes(n.id)),name:active?.name??nodes[0]?.name,
  kind:active?.kind??null,units:Math.round(base*multiplier),xp:Math.round(20*multiplier)};
}
export function currentDetour(s,id=s.galaxy){
 const x=s.detours?.[id];
 if(x?.leg!==routeLeg(s,id))return null;
 // A pending carrier in an older save or found by a previous active ship
 // becomes a plain survey while the current crew cannot open the terminal.
 // Leave completed or abandoned nodes and their historical log intact.
 const accessible=derelictTerminalMode(s.fleet)?x:{...x,nodes:x.nodes.map(n=>{
  if(n.kind!=='derelict'||x.completed.includes(n.id)||x.abandoned?.includes(n.id))return n;
  const {trial,...rest}=n;return {...rest,kind:'survey'};
 })};
 return expand(accessible,voyageOf(s,id).seed);
}
export function pastDetours(s,id=s.galaxy){
 const x=s.detours?.[id],leg=routeLeg(s,id);
 if(!x)return [];
 const prior=[...(x.history??[])];
 if(x.leg<leg&&x.completed.length)prior.push(x);
 return [...new Map(prior.filter(d=>d.leg<leg).map(d=>[d.leg,d])).values()]
  .sort((a,b)=>a.leg-b.leg).slice(-HISTORY_LIMIT).map(d=>expand(d,voyageOf(s,id).seed));
}
export function detectDetour(s,id,recon=0,extra=0,scanner=30){
 if(!galaxyUnlocked(s,id)||currentDetour(s,id))return false;
 const leg=routeLeg(s,id),v=voyageOf(s,id),outer=id!=='origin'||s.cleared===galaxyMeta('origin').prelude;
 if((facesGods(id)&&leg===0)||(outer?v.arrived:s.innerSeen===s.cleared))return false;
 const first=(id==='origin'?leg===1:leg===0),h=seedOf(leg+Math.imul(v.seed,149)+18593);
 if(!first&&h%10>=3&&seedOf(h^0x83b14d7)%100>=Math.min(100,recon+(extra+scanner-30)*100/70))return false;
 const prior=detourState(s.detours)[id],history=prior?[...prior.history]:[];
 if(prior?.completed.length&&prior.leg<leg){
  const {history:_history,...archived}=prior;
  if(!history.some(x=>x.leg===archived.leg))history.push(archived);
 }
 const lane=first||((h>>>7)%2===0)?-1:1;
 const canFindCarrier=Boolean(derelictTerminalMode(s.fleet));
 const nodes=[{id:0,lane,parent:null,kind:questKind(h,0,canFindCarrier)}];
 if(first||seedOf(h+10831)%100<33)nodes.push({id:1,lane:-lane,parent:null,kind:questKind(h,1,canFindCarrier)});
 (s.detours??={})[id]={leg,stage:'fork',nodes,visited:[],completed:[],at:null,history:history.slice(-HISTORY_LIMIT)};return true;
}
export function visitDetour(s,id,leg,nodeId=null){
 const x=currentDetour(s,id);
 if(!galaxyUnlocked(s,id)||!x||!['fork','mapped'].includes(x.stage)||x.leg!==leg)return false;
 const node=nodeId===null?x.available[0]:x.available.find(n=>n.id===nodeId);
 if(!node)return false;
 const route=s.detours[id];route.stage='docked';route.at=node.id;route.failed=false;route.visited.push(node.id);return true;
}
function resolveSideQuest(s,id,kind,leg,stop){
 const x=currentDetour(s,id);
 if(!galaxyUnlocked(s,id)||x?.stage!=='docked'||x.kind!==kind||x.leg!==leg||x.at!==stop)return null;
 const route=s.detours[id],at=route.nodes.find(n=>n.id===route.at);
 if(!at||route.completed.includes(at.id))return null;
 if(at.kind==='derelict'&&kind==='survey'){at.kind='survey';delete at.trial;}
 route.stage='mapped';route.failed=false;route.completed.push(at.id);
 const seed=voyageOf(s,id).seed,n=route.completed.length;
 const h=seedOf(x.leg+Math.imul(seed,79)+Math.imul(at.id+1,1297)+Math.imul(n,76343));
 let discovered=false;
 if(route.nodes.length<MAX_NODES&&h/2**32<sideQuestChance(n)){
  const idx=Array.from({length:MAX_NODES},(_,i)=>i).find(i=>!route.nodes.some(q=>q.id===i));
  const same=route.nodes.filter(q=>q.lane===at.lane).length,other=route.nodes.length-same;
  const group=seedOf(x.leg+Math.imul(seed,149)+18593);
  route.nodes.push({id:idx,lane:same<other?at.lane:-at.lane,parent:at.id,kind:questKind(group,idx,Boolean(derelictTerminalMode(s.fleet)))});discovered=true;
 }
 return {units:x.units,xp:x.xp,discovered,name:x.name,stop:n};
}
export function surveyDetour(s,id){
 const x=currentDetour(s,id);
 return x?resolveSideQuest(s,id,'survey',x.leg,x.at):null;
}
export function combatDetour(s,id){
 const x=currentDetour(s,id);
 if(!galaxyUnlocked(s,id)||x?.stage!=='docked'||x.kind!=='combat')return null;
 const seed=voyageOf(s,id).seed,h=seedOf(x.leg+Math.imul(seed,191)+Math.imul(x.at+1,14689));
 return {leg:x.leg,node:x.at,name:x.name,enemy:waypoint(x.leg,h||1).enemy};
}
export function resolveCombatDetour(s,id,leg,node,won){
 const current=combatDetour(s,id);
 if(!current||current.leg!==leg||current.node!==node)return null;
 if(!won){s.detours[id].failed=true;return {units:10,xp:5,discovered:false};}
 return resolveSideQuest(s,id,'combat',leg,node);
}
export function closeDetour(s,id,leg,kind){
 const x=currentDetour(s,id),expected=kind==='rejoin'?'mapped':'fork';
 if(x?.leg!==leg||x.stage!==expected)return false;
 s.detours[id].stage=kind==='rejoin'?'rejoined':'bypassed';return true;
}


// Only actual resolved destinations can be chosen; a scan hint is not a stop.
export function chartObjectiveCommand(token,{ready,arrived,detour}){
 if(!ready)return null;
 if(token==='main')return !arrived&&detour?.stage!=='docked'?'main':null;
 if(token==='site')return arrived||detour?.stage==='docked'?'engage':null;
 const match=/^side:([0-6])$/.exec(token);
 if(!match||arrived||!['fork','mapped'].includes(detour?.stage))return null;
 return detour.available.some(n=>n.id===Number(match[1]))?token:null;
}
export function carrierDetour(s,id=s.galaxy){
 const x=currentDetour(s,id);
 const mode=derelictTerminalMode(s.fleet);
 if(!mode||!galaxyUnlocked(s,id)||x?.stage!=='docked'||x.kind!=='derelict')return null;
 return {leg:x.leg,node:x.at,mode,trial:x.nodes.find(q=>q.id===x.at)?.trial??null,seed:boardSeed(voyageOf(s,id).seed,x.leg,x.at)};
}
export function finishCarrierDetour(s,id,leg,node,claimed){
 const active=carrierDetour(s,id);
 if(!active||active.leg!==leg||active.node!==node)return null;
 if(claimed)return resolveSideQuest(s,id,'derelict',leg,node);
 const route=s.detours[id];(route.abandoned??=[]).push(node);route.stage='mapped';route.failed=false;
 return {abandoned:true};
}
export function nextSideObjective(detour,skipHacking=false){
 return detour?.available.find(n=>n.trial)??detour?.available.find(n=>!skipHacking||n.kind!=='derelict')??null;
}
// Only the private playtest link arms this opt-in queue. Never overwrite a
// docked mission, a completed branch, or a normal route's previously found nodes.
export function stageDerelictTrials(s,id=s.galaxy){
 if(![1,2].includes(s.derelictTrial)||!galaxyUnlocked(s,id)||!derelictTerminalMode(s.fleet))return 0;
 const leg=routeLeg(s,id),v=voyageOf(s,id),outer=id!=='origin'||s.cleared===galaxyMeta('origin').prelude;
 if(outer?v.arrived:s.innerSeen===s.cleared)return 0;
 const current=currentDetour(s,id);
 if(current&&!['fork','mapped'].includes(current.stage))return 0;
 let route=s.detours?.[id],history=[];
 if(!current){
  const prior=detourState(s.detours)[id];
  history=prior?[...prior.history]:[];
  if(prior?.completed.length&&prior.leg<leg&&!history.some(x=>x.leg===prior.leg)){
   const {history:_history,...archived}=prior;history.push(archived);
  }
  route={leg,stage:'fork',nodes:[],visited:[],completed:[],at:null,history:history.slice(-HISTORY_LIMIT)};
 }
 let count=0;
 while(s.derelictTrial&&route.nodes.length<MAX_NODES){
  const trial=3-s.derelictTrial,id=Array.from({length:MAX_NODES},(_,i)=>i).find(i=>!route.nodes.some(n=>n.id===i));
  route.nodes.push({id,kind:'derelict',lane:trial===1?-1:1,parent:null,trial});
  s.derelictTrial--;count++;
 }
 if(count)(s.detours??={})[id]=route;
 return count;
}
