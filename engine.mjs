import {ROSTER,rarityPools} from './roster.mjs?v=0.0.13';
import {CLASS,classOf} from './classes.mjs?v=0.0.13';
import {fighterRole,startSpatial,stepSpatial} from './spatial.mjs?v=0.0.13';
export {fighterRole};
export const SAVE_KEY='pack-clean-001';
export const PACK_COST=100;
export const R=[['Common',65,'#bcbcc5',1],['Uncommon',23,'#78d5a3',1.5],['Rare',9,'#76aaff',2.4],['Epic',2.5,'#c398ff',4],['Legendary',.5,'#f5d18a',7]];
const SYMBOL={Cleric:'✟',Assassin:'♠',Priestess:'✧',Warrior:'†',Knight:'☾',Guardian:'♜',Paladin:'♛',Templar:'✥',Healer:'✧'};
export const N=ROSTER.map(([name,,klass])=>[name,SYMBOL[klass],CLASS[klass][1]==='Flanker'?'Damage':CLASS[klass][1]]);
export const CHARTER=[
 {name:'Rust Gate',hint:'Your first fight. Take the squad you pulled.',reward:160,xp:30,enemy:[['Gate Guard','◆','Tank',86,13],['Scrapper','✦','Damage',65,16]]},
 {name:'Glass Yard',hint:'Heavy hits from two directions. A Tank can keep the squad standing.',reward:200,xp:35,enemy:[['Glass Knight','◆','Tank',125,19],['Razor','✦','Damage',85,27],['Gleam','✧','Support',75,12,12]]},
 {name:'Ash Relay',hint:'A Support keeps allies alive. Try a different lead if you get stuck.',reward:250,xp:40,enemy:[['Cinder Guard','◆','Tank',175,21],['Ash Hunter','✦','Damage',95,32],['Ember','✧','Support',85,14,19]]},
 {name:'Black Meridian',hint:'Your first boss. Train a Fate or use a stronger pull before you try.',reward:340,xp:50,enemy:[['Meridian Warden','♜','Tank',245,35],['Void Fang','✦','Damage',130,39],['Veil','✧','Support',100,17,23]]}
];
export const newSave=()=>({units:1000,xp:0,level:1,owned:[],team:[],seq:0,wins:0,opened:0,cleared:0});
const int=(v,f=0)=>Number.isSafeInteger(v)&&v>=0?v:f;
export function normalizeSave(v){
 if(!v||!Array.isArray(v.owned)||!Array.isArray(v.team))return newSave();
 const s=newSave(), seen=new Set();
 s.owned=v.owned.flatMap(f=>{
  const i=N.findIndex(x=>x[0]===f?.name);
  if(i<0||!Number.isSafeInteger(f.id)||f.id<1||seen.has(f.id)||!Number.isInteger(f.r)||!R[f.r])return [];
  seen.add(f.id);return [cardStats(i,f.r,f.id,Math.min(5,Math.max(1,int(f.lv,1))))];
 });
 s.team=[...new Set(v.team)].filter(id=>seen.has(id)).slice(0,3);
 for(const k of ['units','xp','level','seq','wins','opened','cleared'])s[k]=int(v[k],s[k]);
 s.level=Math.max(1,s.level+Math.floor(s.xp/100));s.xp%=100;
 s.seq=s.owned.reduce((max,f)=>Math.max(max,f.id),s.seq);
 s.opened=Math.max(s.owned.length,s.opened);s.cleared=Math.min(CHARTER.length,s.cleared);
 return s;
}
function cardStats(i,r,id,lv=1){
 const [name,symbol,role]=N[i],m=R[r][3]*(1+.24*(lv-1));
 return {id,name,symbol,role,klass:classOf({name,role}),r,lv,hp:Math.round(m*(role==='Tank'?180:100)),atk:Math.round(m*(role==='Damage'?40:20)),heal:role==='Support'?Math.round(m*25):0};
}
export function catalogFates(){
 return ROSTER.map((f,index)=>cardStats(index,f[3],-(100+index)));
}
export function roll(rng=Math.random){
 let x=rng()*100;for(let i=0;i<R.length;i++){x-=R[i][1];if(x<0)return i}return 4;
}
export const team=s=>s.team.map(id=>s.owned.find(f=>f.id===id)).filter(Boolean);
export const starterAvailable=s=>s.opened===0&&s.owned.length===0;
export function openPacks(s,n,free=false,rng=Math.random){
 if(free?!(n===3&&starterAvailable(s)):(![1,3].includes(n)||s.units<n*PACK_COST))return null;
 if(!free)s.units-=n*PACK_COST;
 const pulls=Array.from({length:n},(_,i)=>{
  const r=roll(rng),pool=rarityPools[r];
  const klass=['Guardian','Warrior','Healer'][i],role=['Tank','Damage','Support'][i];
  const match=free?pool.filter(j=>ROSTER[j][2]===klass):[];
  const rolePool=free?pool.filter(j=>N[j][2]===role):[];
  const chosen=match.length?match:rolePool.length?rolePool:pool;
  return cardStats(chosen[Math.floor(rng()*chosen.length)],r,++s.seq);
 });
 s.owned.push(...pulls);s.opened+=n;
 for(const f of pulls)if(s.team.length<3)s.team.push(f.id);
 return pulls;
}
export const trainingCost=f=>80*f.lv;
export function train(s,id){
 const i=s.owned.findIndex(f=>f.id===id);if(i<0)return false;
 const f=s.owned[i], cost=trainingCost(f);if(f.lv>=5||s.units<cost)return false;
 s.units-=cost;s.owned[i]=cardStats(N.findIndex(x=>x[0]===f.name),f.r,f.id,f.lv+1);return true;
}
export function createBattle(s,stage=null,rng=Math.random){
 const a=team(s).map(f=>({...f,cur:f.hp}));if(!a.length)return null;
 if(stage!==null&&(!Number.isInteger(stage)||stage<0||stage>=CHARTER.length||stage>s.cleared))return null;
 const rows=stage===null?Array.from({length:Math.min(a.length,2+(rng()>.55?1:0))},(_,i)=>{
  const r=rng()<.12?1:0,pool=rarityPools[r];const f=cardStats(pool[Math.floor(rng()*pool.length)],r,i+1);return [f.name,f.symbol,f.role,f.hp,f.atk,f.heal];
 }):CHARTER[stage].enemy;
 const e=rows.map(([name,symbol,role,hp,atk,heal=0],i)=>({id:-(i+1),name,symbol,role,r:0,lv:1,hp,cur:hp,atk,heal}));
 return startSpatial({a,e,stage,name:stage===null?'Quick Match':CHARTER[stage].name,done:false,log:'',won:false,reward:0,xp:0},rng);
}
export function advanceBattle(s,b,ms){
 if(!b||b.done)return false;
 const result=stepSpatial(b,ms);if(!result)return false;
 b.done=true;b.won=result==='win';
 const first=b.won&&b.stage!==null&&b.stage===s.cleared;
 if(first)s.cleared++;
 b.reward=b.won?(first?CHARTER[b.stage].reward:b.stage===null?150:85):10;
 b.xp=b.won?(first?CHARTER[b.stage].xp:25):5;
 s.units+=b.reward;s.xp+=b.xp;if(b.won)s.wins++;
 while(s.xp>=100){s.xp-=100;s.level++;}
 return true;
}

// A half-second beat for deterministic tests; the UI advances in much smaller steps.
export const battleRound=(s,b)=>advanceBattle(s,b,500);
