// Rewards are granted and saved before presentation starts.
export const PACK_RIP_MS=340, LIFT_MS=490, FLIP_MS=360, FACE_AT_MS=125, REVEAL_GAP_MS=455;
const LIFT_AT=485,APPEAR_GAP=90;
export function openingSteps(pulls,{milestones=[]}={}){
 if(!pulls.length)return [];
 const spawn=LIFT_AT+LIFT_MS-35, firstFlip=spawn+(pulls.length-1)*APPEAR_GAP+220;
 const events=[{at:PACK_RIP_MS,kind:'rip',sound:'rip'},{at:LIFT_AT,kind:'lift',sound:'card-fly'}];
 let bonus=0,lastFlip=firstFlip;
 pulls.forEach((f,i)=>{
  const flip=firstFlip+i*REVEAL_GAP_MS+bonus;lastFlip=flip;
  events.push({at:spawn+i*APPEAR_GAP,kind:'spawn',sound:'card-land',index:i},
   {at:flip,kind:'flip',sound:'card-flip',index:i},{at:flip+FACE_AT_MS,kind:'reveal',sound:'reveal',index:i,tier:f.r});
  if(milestones[i]?.record)bonus+=245;
 });
 events.push({at:lastFlip+FACE_AT_MS+REVEAL_GAP_MS+20+(milestones.at(-1)?.record?350:0),kind:'done'});
 return events.sort((a,b)=>a.at-b.at);
}
