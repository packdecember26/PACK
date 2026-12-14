import {seedOf} from './charter.mjs?v=0.0.34';
export const CHART_SLIDE_MS=340;
const originPalette=['#c0c0c0','#4e4e4e','#2c2c2c','#0a0a0a'];
const VISTAS=Object.freeze([
 {name:'The Silver Wake',file:'silver-wake.webp',className:'silver'},
 {name:'The Crimson Veil',file:'crimson-veil.webp',className:'crimson'},
 {name:'The Lightless Sea',file:'lightless-sea.webp',className:'lightless'}
]);
export function exposedVista(_cursor,_docked,galaxy='origin'){
 return galaxy==='veil'?VISTAS[1]:VISTAS[0];
}
export function skyProgress(leg,docked,stage,{scanning=false}={}){
 const offset=docked?8:scanning?0:stage==='fork'?2:['docked','mapped'].includes(stage)?5:0;
 return ((leg%25)*8+offset)%200;
}
// Absolute system IDs determine vertical position. Panning the route window
// keeps a visited system recognizable without repeating a fixed zigzag.
export function routePoints(cursor,seed){
 return [0,1,2,3,4].map(slot=>{
  const world=cursor+slot-2,h=seedOf(world+193+(seed>>>0)*149);
  return [24+slot*77+((h>>>7)%15),44+((h>>>13)%111)];
 });
}
export function routeGeometry(cursor,seed,hasFork=true){
 const points=routePoints(cursor,seed),departure=points[1],forward=points[2];
 const start=hasFork?departure.map((n,i)=>n+(forward[i]-n)*.24):departure;

 const x=(start[0]+forward[0])/2,y=Math.max(19,Math.min(start[1],forward[1])-43);
 const lower=Math.min(180,Math.max(start[1],forward[1])+26);
 return {departure,start,forward,side:[x,y],lower:[x,lower],points};
}
export function starMap({palette=originPalette,seed=47,cursor=0,docked=false,galaxy='origin',detour=null,scanning=false}={}){
 const [pale,,,deep]=palette,{points:pts,departure,start,forward,side,lower}=routeGeometry(cursor,seed,Boolean(detour)),vista=exposedVista(cursor,docked,galaxy);
 const knownLast=docked?2:1,focus=forward,ship=detour&&!docked&&!scanning?(detour.stage==='fork'?start:['docked','mapped'].includes(detour.stage)?side:departure):pts[knownLast],xFog=docked?focus[0]+16:pts[1][0]+20;
 const segments=pts.slice(cursor===0?1:0,knownLast+1).map(p=>p.join(',')).join(' ');
 const prior=cursor===0?pts.slice(1,knownLast+1):pts.slice(0,knownLast+1);
 const visibleMark=prior.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===prior.length-1?5:3)+'" fill="'+pale+'" opacity="'+(i===prior.length-1?1:.68)+'"/>').join('');
 const branch=detour&&!scanning?'<g class="chart-detour" data-detour-state="'+detour.stage+'">'+
  '<path class="branch-edge branch-stem" d="M'+departure.join(' ')+' L'+start.join(' ')+'"/>'+
  '<path class="branch-edge branch-scan" d="M'+start.join(' ')+' L'+lower.join(' ')+' L'+forward.join(' ')+'"/>'+
  '<path class="branch-edge branch-spur" d="M'+start.join(' ')+' L'+side.join(' ')+' L'+forward.join(' ')+'"/>'+
  '<path class="branch-edge branch-main" d="M'+start.join(' ')+' L'+forward.join(' ')+'"/>'+
  '<g transform="translate('+side.join(' ')+')"><circle r="11" class="branch-node"/><text y="4" text-anchor="middle" font-size="12">'+
  (['fork','bypassed'].includes(detour.stage)?'?':'✦')+'</text></g></g>':'';
 const ghosts=pts.slice(knownLast+1).map(([x,y],i)=>'<g class="chart-unknown'+(!docked&&i===0?' jump-target':'')+'" transform="translate('+x+' '+y+')"><circle r="'+(!docked&&i===0?11:8)+'" fill="#131313" stroke="'+pale+'" stroke-opacity="'+(!docked&&i===0 ? .85 : .36)+'" stroke-dasharray="2 3"/><text y="4" text-anchor="middle" fill="'+pale+'" opacity="'+(!docked&&i===0?1:.67)+'" font-size="12" font-family="system-ui">?</text></g>').join('');
 return '<div class="charter-map fog-chart charter-vista vista-'+vista.className+'" data-ship-x="'+ship[0]+'" data-ship-y="'+ship[1]+'" style="--chart-accent:'+pale+';--chart-deep:'+deep+'">'+
 '<div class="chart-camera"><div class="chart-sky-viewport" aria-hidden="true"><div class="chart-sky" style="--sky-shift:'+skyProgress(cursor,docked,detour?.stage,{scanning})+'%">'+
 Array.from({length:4},()=>'<img class="chart-tile" src="./assets/charter/'+vista.file+'" width="1000" height="500" alt="" decoding="async" draggable="false">').join('')+'</div></div>'+
 '<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
 '<defs><linearGradient id="chart-fog" gradientUnits="userSpaceOnUse" x1="'+(xFog-15)+'" x2="'+Math.min(357,xFog+72)+'" y1="0" y2="0"><stop stop-color="#0a0a0a" stop-opacity="0"/><stop offset=".48" stop-color="#090909" stop-opacity=".80"/><stop offset="1" stop-color="#080808"/></linearGradient></defs>'+
 '<g fill="none" stroke="'+pale+'" opacity=".18" stroke-width=".7"><path d="M0 49h360M0 99h360M0 149h360M60 0v200M120 0v200M180 0v200M240 0v200M300 0v200"/></g>'+
 '<g class="chart-fog-bank"><rect width="360" height="200" fill="url(#chart-fog)"/><path d="M'+(xFog+30)+' -3q-28 50 6 88t-2 119h300V-3Z" fill="#111111" opacity=".27"/></g>'+
 '<polyline points="'+segments+'" fill="none" stroke="'+pale+'" stroke-width="1.6" stroke-opacity=".78"/>'+visibleMark+
 branch+(!docked&&(!detour||scanning)?'<line x1="'+ship[0]+'" y1="'+ship[1]+'" x2="'+focus[0]+'" y2="'+focus[1]+'" stroke="'+pale+'" stroke-dasharray="2 6" opacity=".38"/>':'')+
 ghosts+(docked?'<circle class="chart-beacon" cx="'+focus[0]+'" cy="'+focus[1]+'" r="11" fill="none" stroke="'+pale+'" stroke-width="1.2"/>':'')+
 '<g class="chart-ship-marker" transform="translate('+ship[0]+' '+ship[1]+')"><path class="chart-ship" d="M-9 5 8 -8 4 7 0 3Z" fill="'+pale+'" stroke="'+deep+'" stroke-width=".85"/></g></svg></div>'+
 '<span class="chart-ruler" aria-hidden="true">SCAN RANGE</span><span class="vista-caption">'+vista.name+'</span>'+'</div>';
}
