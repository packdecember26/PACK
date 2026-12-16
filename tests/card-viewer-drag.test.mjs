import test from 'node:test';
import assert from 'node:assert/strict';
import {enableCardViewerDrag} from '../card-viewer-drag.mjs';
function interaction(spin){
 const handlers={},node={getAnimations:()=>spin?[spin]:[],closest:()=>({clientWidth:220}),dataset:{},style:{}};
 let capture;
 const stage={querySelector:()=>node,classList:{add(){},remove(){}},addEventListener:(type,fn)=>handlers[type]=fn,
  setPointerCapture:id=>capture=id,hasPointerCapture:id=>capture===id,releasePointerCapture:()=>capture=null};
 const finish=enableCardViewerDrag(stage);
 const fire=(type,x,id=1)=>handlers[type]({pointerId:id,clientX:x,isPrimary:true,button:0});
 return {finish,fire,node,handlers};
}
test('drag scrubs the active turn in both directions and release resumes at the exact angle',()=>{
 const spin={animationName:'god-card-exhibition',currentTime:2200,pause(){this.paused=true},play(){this.paused=false}};
 const {fire}=interaction(spin);
 fire('pointerdown',100);assert.equal(spin.paused,true);
 fire('pointermove',144);assert.equal(spin.currentTime,4400);
 fire('pointermove',122,2);assert.equal(spin.currentTime,4400);
 fire('pointerup',78);assert.equal(spin.currentTime,1100);assert.equal(spin.paused,false);
 fire('pointerdown',100);fire('pointercancel',100);assert.equal(spin.paused,false);
});
test('reduced-motion viewing still allows drag and keyboard turns, without automatic rotation',()=>{
 const {fire,node,handlers}=interaction(null);
 fire('pointerdown',100);fire('pointerup',155);assert.equal(node.style.transform,'rotateY(90deg)');
 handlers.keydown({key:'ArrowLeft',preventDefault(){}});assert.ok(Math.abs(parseFloat(node.style.transform.slice(8))-60)<1e-8);
});
