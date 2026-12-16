// Scrub the running CSS rotation instead of replacing it, so release is seamless.
const FULL_TURN_MS=11000;
const cycle=t=>((t%FULL_TURN_MS)+FULL_TURN_MS)%FULL_TURN_MS;
export function enableCardViewerDrag(stage){
 let drag=null;
 const rotor=()=>stage.querySelector('.fate-card-3d__rotor');
 const spinOf=node=>node?.getAnimations?.().find(a=>a.animationName==='god-card-exhibition');
 function finish(){
  if(!drag)return;
  const {pointer,spin}=drag;drag=null;
  stage.classList.remove('is-card-dragging');
  if(stage.hasPointerCapture(pointer))stage.releasePointerCapture(pointer);
  spin?.play();
 }
 function moveTo(gesture,x){
  const time=cycle(gesture.start+(x-gesture.x)/gesture.width*FULL_TURN_MS);
  if(gesture.spin)gesture.spin.currentTime=time;
  else{
   gesture.node.dataset.manualSpinTime=String(time);
   gesture.node.style.transform='rotateY('+(time*360/FULL_TURN_MS)+'deg)';
  }
 }
 stage.addEventListener('pointerdown',e=>{
  if(drag||e.isPrimary===false||e.button!==0)return;
  const node=rotor();if(!node)return;
  const spin=spinOf(node);spin?.pause();
  drag={pointer:e.pointerId,spin,node,x:e.clientX,start:Number(spin?.currentTime??node.dataset.manualSpinTime)||0,
   width:Math.max(160,node.closest('.fate-card-3d')?.clientWidth||300)};
  stage.classList.add('is-card-dragging');stage.setPointerCapture(e.pointerId);
 });
 stage.addEventListener('pointermove',e=>{if(drag?.pointer===e.pointerId)moveTo(drag,e.clientX);});
 stage.addEventListener('pointerup',e=>{if(drag?.pointer===e.pointerId){moveTo(drag,e.clientX);finish();}});
 for(const type of ['pointercancel','lostpointercapture'])stage.addEventListener(type,e=>{if(drag?.pointer===e.pointerId)finish();});
 stage.addEventListener('keydown',e=>{
  const step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  const node=step&&rotor();if(!node)return;
  e.preventDefault();
  const spin=spinOf(node),start=Number(spin?.currentTime??node.dataset.manualSpinTime)||0;
  moveTo({spin,node,start,x:0,width:360},step*30);
 });
 return finish;
}
