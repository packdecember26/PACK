// Timings only: cards are awarded and saved before presentation begins.
export const PACK_RIP_MS=340;
export const FLIGHT_MS=460;
export const FLIP_MS=300;
const FLIGHT_GAP=96,LAUNCH_MS=480,FACE_GAP=370;
export function openingSteps(pulls){
 if(!pulls.length)return [];
 const events=[{at:PACK_RIP_MS,kind:'rip',sound:'rip'}];
 const firstFlip=LAUNCH_MS+(pulls.length-1)*FLIGHT_GAP+FLIGHT_MS+180;
 pulls.forEach((f,i)=>{
  const launch=LAUNCH_MS+i*FLIGHT_GAP,flip=firstFlip+i*FACE_GAP;
  events.push({at:launch,kind:'fly',sound:'card-fly',index:i}, {at:launch+FLIGHT_MS,kind:'land',sound:'card-land',index:i},
   {at:flip,kind:'flip',sound:'card-flip',index:i}, {at:flip+140,kind:'reveal',sound:'reveal',index:i,shown:i+1,tier:f.r});
 });
 events.push({at:firstFlip+(pulls.length-1)*FACE_GAP+FLIP_MS+30,kind:'done'});
 return events.sort((a,b)=>a.at-b.at);
}
