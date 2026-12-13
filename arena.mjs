import {fighterRole} from './engine.mjs?v=0.0.9';
import {fateArt} from './fate-art.mjs?v=0.0.9';

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const code={Tank:'T',Flanker:'F',Damage:'D',Support:'S'};
const clock=b=>(b.timeMs/1000).toFixed(1)+'s';
function token(f,idx,side){
 const {x,y}=f,role=fighterRole(f);
 return '<div class="arena-unit '+side+(f.cur===0?' ko':'')+'" data-unit="'+f.id+'" data-x="'+x+'" data-y="'+y+'" style="left:'+x+'%;top:'+y+'%"><div class="unit-motion"><div class="unit-emblem">'+fateArt(f.name)+'<span class="unit-role" title="'+role+'">'+code[role]+'</span></div><div class="unit-hp" role="progressbar" aria-label="'+f.name+' health" aria-valuemax="'+f.hp+'" aria-valuenow="'+f.cur+'"><i style="width:'+100*f.cur/f.hp+'%"></i></div><span class="unit-name">'+f.name+'</span></div></div>';
}
export function arenaMarkup(b){
 return '<div class="arena-meta opponents"><span>OPPONENT</span><small data-round>'+clock(b)+'</small></div><div class="arena-field '+(b.timeMs===0?'arena-intro':'')+'" role="group" aria-label="Battle arena, opponents above and your squad below">'+b.e.map((f,i)=>token(f,i,'enemy')).join('')+b.a.map((f,i)=>token(f,i,'ally')).join('')+'<div class="arena-fx" aria-hidden="true"></div></div><div class="arena-meta your-squad"><span>YOUR SQUAD</span></div><p class="arena-legend"><span>T · Tank</span><span>D · Damage</span><span>F · Flanker</span><span>S · Backline heal</span></p><p class="battle-log" data-combat-log>'+(b.log||'Fighters are closing the distance.')+'</p>';
}
function emit(layer,x,y,n,kind,duration,delay){
 const f=document.createElement('span');f.className='arena-number '+kind;f.style.left=x+'%';f.style.top=y+'%';f.textContent=n;layer.append(f);
 if(!f.animate)return setTimeout(()=>f.remove(),220);
 const anim=f.animate([{opacity:0,transform:'translate(-50%,-20%)'},{opacity:1,offset:.23},{opacity:0,transform:'translate(-50%,-125%)'}],{duration,delay,fill:'backwards'});
 anim.onfinish=()=>f.remove();
}
function beam(layer,x,y,dx,dy,duration,delay,kind){
 const f=document.createElement('i');f.className='arena-beam '+kind;f.style.left=x+'%';f.style.top=y+'%';f.style.width=Math.hypot(dx,dy)+'px';f.style.rotate=Math.atan2(dy,dx)+'rad';layer.append(f);
 const a=f.animate([{opacity:0,scale:'0 1'},{opacity:1,scale:'1 1',offset:.35},{opacity:0,scale:'1 1'}],{duration,delay,fill:'backwards'});
 a.onfinish=()=>f.remove();
}
export function paintArena(panel,b,speed){
 panel.querySelector('[data-round]').textContent=clock(b);
 const field=panel.querySelector('.arena-field'),fx=panel.querySelector('.arena-fx');if(!field||!fx)return;
 if(b.actions.length)panel.querySelector('[data-combat-log]').textContent=b.log;
 const map=new Map([...field.querySelectorAll('[data-unit]')].map(node=>[+node.dataset.unit,node]));
 const calm=reduced(),w=field.clientWidth,h=field.clientHeight;
 for(const f of [...b.a,...b.e]){
  const token=map.get(f.id);if(!token)continue;
  token.dataset.x=f.x;token.dataset.y=f.y;
  token.style.left=f.x+'%';token.style.top=f.y+'%';
  const hp=token.querySelector('.unit-hp');
  if(+hp.getAttribute('aria-valuenow')!==f.cur){
   hp.setAttribute('aria-valuenow',f.cur);hp.firstElementChild.style.width=100*f.cur/f.hp+'%';
  }
  if(f.cur===0)token.classList.add('ko');
 }
 for(const action of b.actions){
  const actor=map.get(action.from),target=map.get(action.to);if(!actor||!target)continue;
  const x=+actor.dataset.x,y=+actor.dataset.y,tx=+target.dataset.x,ty=+target.dataset.y;
  const dx=w*(tx-x)/100,dy=h*(ty-y)/100,d=Math.hypot(dx,dy)||1;
  const duration=Math.max(150,360/speed);
  const label=action.kind==='heal'?'+'+action.amount:action.kind==='guard'?'Guard · '+action.amount:action.kind==='flank'?'Flank · '+action.amount:'−'+action.amount;
  if(!calm&&actor.animate){
   if(action.kind==='heal'||action.kind==='ward'){
    beam(fx,x,y,dx,dy,duration,0,action.kind);
    target.querySelector('.unit-emblem').animate([{filter:'none'},{filter:'drop-shadow(0 0 8px #95ffe1)'},{filter:'none'}],{duration});
   }else{
    const n=Math.min(7,d*.25),rx=dx*n/d,ry=dy*n/d;
    actor.querySelector('.unit-motion').animate([{transform:'translate(0,0)'},{transform:'translate('+rx+'px,'+ry+'px)'},{transform:'translate(0,0)'}],{duration:Math.max(90,duration*.68),easing:'ease-out'});
    target.querySelector('.unit-emblem').animate([{filter:'none'},{filter:'brightness(1.8) drop-shadow(0 0 7px '+(action.kind==='guard'?'#c5d6ff':'#ff7d9f')+')'},{filter:'none'}],{duration:Math.max(90,duration*.73)});
   }
  }
  emit(fx,tx,ty-7,label,action.kind,calm?140:duration,0);
 }
}
