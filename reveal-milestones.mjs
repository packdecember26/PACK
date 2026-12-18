// Analyze the inventory immediately before the pull. Repeated cards in one
// pack are counted in the order they actually flip, not as a single bulk roll.
import {godRarityRank} from "./roster.mjs?v=0.1.189";
const key=f=>f.name+':'+f.r;
export function classifyPulls(previous,pulls){
 const seenNames=new Set(),seenGrades=new Set(),counts=new Map();
 let best=0;
 for(const f of previous){
  seenNames.add(f.name);seenGrades.add(key(f));counts.set(f.r,(counts.get(f.r)??0)+1);
  best=Math.max(best,godRarityRank(f.r));
 }
 return pulls.map(f=>{
  const count=(counts.get(f.r)??0)+1,newFate=!seenNames.has(f.name),newGrade=!seenGrades.has(key(f));
  const record=godRarityRank(f.r)>best,scarce=count<=2;
  counts.set(f.r,count);best=Math.max(best,godRarityRank(f.r));seenNames.add(f.name);seenGrades.add(key(f));
  return {id:f.id,count,newFate,newGrade,record,scarce,
   effect:record?'record':scarce?'milestone':newFate||newGrade?'discovery':null};
 });
}
export function milestoneCopy(result,rarity){
 if(!result?.effect)return null;
 const details=[];
 if(result.scarce)details.push((result.count===1?'First ':'Second ')+rarity+' card');
 if(result.newFate)details.push('New Fate');else if(result.newGrade)details.push('New grade');
 if(result.record)return {label:'New rarity record',detail:details.join(' · ')};
 if(result.scarce){
  const label=details.shift();
  return {label,detail:details.join(' · ')};
 }
 return {label:details[0],detail:''};
}
