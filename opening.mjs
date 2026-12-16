// Rewards are granted and saved before presentation starts.
export const PACK_RIP_MS=340, LIFT_MS=490, FLIP_MS=360, FACE_AT_MS=125, REVEAL_GAP_MS=455;
const LIFT_AT=485,APPEAR_GAP=90,FACE_DOWN_HOLD=580;
const CINEMATICS=Object.freeze({
 Uncommon:{id:'uncommon',wait:20,flip:325,linger:155,assets:['energy-burst']},
 Rare:{id:'rare',wait:40,flip:340,linger:210,assets:['energy-burst']},
 Epic:{id:'epic',wait:65,flip:360,linger:270,assets:['energy-burst']},
 Legendary:{id:'legendary',wait:145,flip:390,linger:350,assets:['legendary-lightning']},
 Mythic:{id:'mythic',wait:195,flip:420,linger:430,assets:['mythic-lightning']},
 Celestial:{id:'celestial',wait:900,flip:450,linger:520,assets:['celestial-galaxy','energy-burst']},
 Infinite:{id:'infinite',wait:870,flip:470,linger:560,assets:['infinite-star','energy-burst']},
 Eternal:{id:'eternal',wait:2330,flip:510,linger:710,assets:['eternal-void','celestial-galaxy','infinite-star','energy-burst']}
});
// The loot table is owned by the game engine; this module only presents pulls.
export function revealCinematic(rarity){
 return Object.hasOwn(CINEMATICS,rarity)?CINEMATICS[rarity]:null;
}
export function openingSteps(pulls,{milestones=[],rarityOf=()=>null}={}){
 if(!pulls.length)return [];
 const spawn=LIFT_AT+LIFT_MS-35, firstFlip=spawn+(pulls.length-1)*APPEAR_GAP+(pulls[0].kind?220:FACE_DOWN_HOLD);
 const events=[{at:PACK_RIP_MS,kind:'rip',sound:'rip'},{at:LIFT_AT,kind:'lift',sound:'card-fly'}];
 let cursor=firstFlip,done=firstFlip;
 pulls.forEach((f,i)=>{
  const fx=f.kind?null:revealCinematic(rarityOf(f)),flip=cursor+(fx?.wait??0);
  const faceAt=fx?Math.round(fx.flip*.53):FACE_AT_MS;
  events.push({at:spawn+i*APPEAR_GAP,kind:'spawn',sound:'card-land',index:i});
  if(fx)events.push({at:cursor,kind:'cinematic',index:i,fx});
  events.push({at:flip,kind:'flip',sound:'card-flip',index:i,fx},
   {at:flip+faceAt,kind:'reveal',sound:'reveal',index:i,tier:f.r});
  const tail=fx?Math.max(fx.flip,faceAt+fx.linger):FLIP_MS;
  cursor=fx?flip+tail+65:flip+REVEAL_GAP_MS+(milestones[i]?.record?245:0);
  done=f.kind?flip+FACE_AT_MS+REVEAL_GAP_MS+20:flip+tail+35;
 });
 events.push({at:done,kind:'done'});
 return events.sort((a,b)=>a.at-b.at);
}

// Retime the events still ahead, without replaying the ones already shown.
export function createOpeningPlayback(events,emit,{now=()=>performance.now(),schedule=setTimeout,cancel=clearTimeout}={}){
 let index=0,clock=now(),position=0,rate=1,timer=null,stopped=false;
 const advance=()=>{const t=now();position+=Math.max(0,t-clock)*rate;clock=t;};
 const clear=()=>{if(timer!==null)cancel(timer);timer=null;};
 const arm=()=>{
  if(stopped||index>=events.length)return;
  timer=schedule(tick,Math.max(0,Math.ceil((events[index].at-position)/rate)));
 };
 function tick(){
  timer=null;advance();
  while(!stopped&&index<events.length&&events[index].at<=position)emit(events[index++]);
  arm();
 }
 arm();
 return {
  speedUp(){if(stopped||index>=events.length||rate===3)return false;advance();rate=3;clear();arm();return true;},
  // A tap on the first dealt cinematic card can end the face-down hold,
  // but cannot skip any scene or interrupt another card that is underway.
  startFirstCinematic(cardIndex){
   if(stopped||cardIndex!==0)return false;
   const next=events[index];
   if(next?.kind!=='cinematic'||next.index!==cardIndex)return false;
   advance();position=Math.max(position,next.at);clear();tick();return true;
  },
  stop(){stopped=true;clear();}
 };
}

// Preserve the current position when accelerating CSS transitions/animations.
export function accelerateOpeningAnimations(scene,seen){
 let active;
 try{active=scene?.getAnimations?.({subtree:true})??[];}catch{return;}
 for(const animation of active){
  if(seen.has(animation))continue;
  try{
   if(animation.updatePlaybackRate)animation.updatePlaybackRate(3);
   else animation.playbackRate=3;
   seen.add(animation);
  }catch{/* A browser may already have canceled this decorative animation. */}
 }
}
