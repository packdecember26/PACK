import {fighterRole} from './engine.mjs?v=0.0.7';
import {fateArt} from './fate-art.mjs?v=0.0.7';

const FORM=[[50,65],[24,82],[76,82]];
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const code={Tank:'T',Flanker:'F',Damage:'D',Support:'S'};
function token(f,idx,side){
 const [x,baseY]=FORM[idx],y=side==='ally'?baseY:100-baseY,role=fighterRole(f);
 return '<div class="arena-unit '+side+(f.cur===0?' ko':'')+'" data-unit="'+f.id+'" data-x="'+x+'" data-y="'+y+'" style="left:'+x+'%;top:'+y+'%"><div class="unit-motion"><div class="unit-emblem">'+fateArt(f.name)+'<span class="unit-role" title="'+role+'">'+code[role]+'</span></div><div class="unit-hp" role="progressbar" aria-label="'+f.name+' health" aria-valuemax="'+f.hp+'" aria-valuenow="'+f.cur+'"><i style="width:'+100*f.cur/f.hp+'%"></i></div><span class="unit-name">'+f.name+'</span></div></div>';
}
export function arenaMarkup(b){
 return '<div class="arena-meta opponents"><span>OPPONENT</span><small data-round>Round '+b.round+'</small></div><div class="arena-field '+(b.round===0?'arena-intro':'')+'" role="group" aria-label="Battle arena, opponents above and your squad below">'+b.e.map((f,i)=>token(f,i,'enemy')).join('')+b.a.map((f,i)=>token(f,i,'ally')).join('')+'<div class="arena-fx" aria-hidden="true"></div></div><div class="arena-meta your-squad"><span>YOUR SQUAD</span></div><p class="arena-legend"><span>T · Tank</span><span>D · Damage</span><span>F · Flanker</span><span>S · Support</span></p><p class="battle-log" data-combat-log>'+(b.log||'The fight begins.')+'</p>';
}
function emit(layer,x,y,n,kind,duration,delay){
 const f=document.createElement('span');f.className='arena-number '+kind;f.style.left=x+'%';f.style.top=y+'%';f.textContent=n;layer.append(f);
 if(!f.animate)return setTimeout(()=>f.remove(),220);
 const anim=f.animate([{opacity:0,transform:'translate(-50%,-20%)'},{opacity:1,offset:.23},{opacity:0,transform:'translate(-50%,-125%)'}],{duration,delay,fill:'backwards'});
 anim.onfinish=()=>f.remove();
}
function beam(layer,x,y,dx,dy,duration,delay){
 const f=document.createElement('i');f.className='arena-beam';f.style.left=x+'%';f.style.top=y+'%';f.style.width=Math.hypot(dx,dy)+'px';f.style.rotate=Math.atan2(dy,dx)+'rad';layer.append(f);
 const a=f.animate([{opacity:0,scale:'0 1'},{opacity:1,scale:'1 1',offset:.35},{opacity:0,scale:'1 1'}],{duration,delay,fill:'backwards'});
 a.onfinish=()=>f.remove();
}
export function paintArena(panel,b,speed){
 panel.querySelector('[data-round]').textContent='Round '+b.round;
 panel.querySelector('[data-combat-log]').textContent=b.log;
 const field=panel.querySelector('.arena-field'),fx=panel.querySelector('.arena-fx');if(!field||!fx)return;
 const map=new Map([...field.querySelectorAll('[data-unit]')].map(node=>[+node.dataset.unit,node]));
 const calm=reduced(),w=field.clientWidth,h=field.clientHeight;
 for(const [i,action] of b.actions.entries()){
  const actor=map.get(action.from),target=map.get(action.to);if(!actor||!target)continue;
  const x=+actor.dataset.x,y=+actor.dataset.y,tx=+target.dataset.x,ty=+target.dataset.y;
  const dx=w*(tx-x)/100,dy=h*(ty-y)/100;
  const duration=Math.max(135,440/speed),delay=Math.max(8,31/speed)*i;
  const hitDelay=delay+duration*.43;
  const label=action.kind==='heal'?'+'+action.amount:action.kind==='guard'?'Guard · '+action.amount:action.kind==='flank'?'Flank · '+action.amount:'−'+action.amount;
  if(!calm&&actor.animate){
   if(action.kind==='heal'){
    beam(fx,x,y,dx,dy,duration,delay);
    target.querySelector('.unit-emblem').animate([{filter:'none'},{filter:'drop-shadow(0 0 8px #95ffe1)'},{filter:'none'}],{duration,delay:hitDelay});
   }else{
    const mover=actor.querySelector('.unit-motion'),rx=dx*.79,ry=dy*.79;
    const sidestep=action.kind==='flank'?(x>=50?26:-26):0;
    mover.animate([{transform:'translate(0,0)'},{transform:'translate('+(rx*.45+sidestep)+'px,'+ry*.45+'px)',offset:.28},{transform:'translate('+rx+'px,'+ry+'px)',offset:.53},{transform:'translate(0,0)'}],{duration,delay,easing:'ease-in-out'});
    if(action.kind==='guard'){
     const safe=map.get(action.protected),toward=safe?Math.sign(+safe.dataset.y-ty)*11:0;
     target.querySelector('.unit-motion').animate([{transform:'translateY(0)'},{transform:'translateY('+toward+'px)'},{transform:'translateY(0)'}],{duration:Math.max(110,duration*.75),delay});
    }
    target.querySelector('.unit-emblem').animate([{filter:'none'},{filter:'brightness(1.8) drop-shadow(0 0 7px '+(action.kind==='guard'?'#c5d6ff':'#ff7d9f')+')'},{filter:'none'}],{duration:Math.max(110,duration*.65),delay:hitDelay});
   }
  }
  emit(fx,tx,ty-7,label,action.kind,calm?130:duration,calm?0:hitDelay);
 }
 for(const f of [...b.a,...b.e]){
  const token=map.get(f.id);if(!token)continue;
  const hp=token.querySelector('.unit-hp');
  hp.setAttribute('aria-valuenow',f.cur);hp.firstElementChild.style.width=100*f.cur/f.hp+'%';
  if(f.cur===0){
   const exit=()=>token.classList.add('ko');if(calm)exit();else setTimeout(exit,220/speed);
  }
 }
}
