import {seedOf} from './charter.mjs?v=0.0.33';
export const ZOOM_MS=320, CHART_SLIDE_MS=340;
// SVG uses xMidYMid slice: subtract the crop before setting the CSS pivot.
export function shipPivot(width,height,x,y){
 const scale=Math.max(width/360,height/200);
 return [x*scale+(width-360*scale)/2,y*scale+(height-200*scale)/2];
}
const originPalette=['#c0c0c0','#4e4e4e','#2c2c2c','#0a0a0a'];
const VISTAS=Object.freeze([
 {name:'The Silver Wake',file:'silver-wake.webp',className:'silver'},
 {name:'The Crimson Veil',file:'crimson-veil.webp',className:'crimson'},
 {name:'The Lightless Sea',file:'lightless-sea.webp',className:'lightless'}
]);
export function exposedVista(cursor,docked,galaxy='origin'){
 if(galaxy==='veil')return VISTAS[1];
 const known=Math.max(0,(Number.isSafeInteger(cursor)?cursor:0)-(docked?0:1));
 return VISTAS[known%VISTAS.length];
}
// Absolute system IDs determine vertical position. Panning the route window
// keeps a visited system recognizable without repeating a fixed zigzag.
export function routePoints(cursor,seed){
 return [0,1,2,3,4].map(slot=>{
  const world=cursor+slot-2,h=seedOf(world+193+(seed>>>0)*149);
  return [24+slot*77+((h>>>7)%15),44+((h>>>13)%111)];
 });
}
export function starMap({palette=originPalette,seed=47,cursor=0,docked=false,galaxy='origin'}={}){
 const [pale,,,deep]=palette,pts=routePoints(cursor,seed),vista=exposedVista(cursor,docked,galaxy);
 const knownLast=docked?2:1,focus=pts[2],ship=pts[knownLast],xFog=docked?focus[0]+16:pts[1][0]+20;
 const segments=pts.slice(cursor===0?1:0,knownLast+1).map(p=>p.join(',')).join(' ');
 const prior=cursor===0?pts.slice(1,knownLast+1):pts.slice(0,knownLast+1);
 const visibleMark=prior.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===prior.length-1?5:3)+'" fill="'+pale+'" opacity="'+(i===prior.length-1?1:.68)+'"/>').join('');
 const ghosts=pts.slice(knownLast+1).map(([x,y],i)=>'<g class="chart-unknown'+(!docked&&i===0?' jump-target':'')+'" transform="translate('+x+' '+y+')"><circle r="'+(!docked&&i===0?11:8)+'" fill="#131313" stroke="'+pale+'" stroke-opacity="'+(!docked&&i===0 ? .85 : .36)+'" stroke-dasharray="2 3"/><text y="4" text-anchor="middle" fill="'+pale+'" opacity="'+(!docked&&i===0?1:.67)+'" font-size="12" font-family="system-ui">?</text></g>').join('');
 return '<div class="charter-map fog-chart charter-vista vista-'+vista.className+'" data-ship-x="'+ship[0]+'" data-ship-y="'+ship[1]+'" style="--chart-accent:'+pale+';--chart-deep:'+deep+'">'+
 '<div class="chart-camera"><img class="vista-plate" src="./assets/charter/'+vista.file+'" width="1000" height="500" alt="" fetchpriority="high" decoding="async" draggable="false">'+
 '<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
 '<defs><linearGradient id="chart-fog" gradientUnits="userSpaceOnUse" x1="'+(xFog-15)+'" x2="'+Math.min(357,xFog+72)+'" y1="0" y2="0"><stop stop-color="#0a0a0a" stop-opacity="0"/><stop offset=".48" stop-color="#090909" stop-opacity=".80"/><stop offset="1" stop-color="#080808"/></linearGradient></defs>'+
 '<g fill="none" stroke="'+pale+'" opacity=".18" stroke-width=".7"><path d="M0 49h360M0 99h360M0 149h360M60 0v200M120 0v200M180 0v200M240 0v200M300 0v200"/></g>'+
 '<g class="chart-fog-bank"><rect width="360" height="200" fill="url(#chart-fog)"/><path d="M'+(xFog+30)+' -3q-28 50 6 88t-2 119h300V-3Z" fill="#111111" opacity=".27"/></g>'+
 '<polyline points="'+segments+'" fill="none" stroke="'+pale+'" stroke-width="1.6" stroke-opacity=".78"/>'+visibleMark+
 (!docked?'<line x1="'+ship[0]+'" y1="'+ship[1]+'" x2="'+focus[0]+'" y2="'+focus[1]+'" stroke="'+pale+'" stroke-dasharray="2 6" opacity=".38"/>':'')+
 ghosts+(docked?'<circle class="chart-beacon" cx="'+focus[0]+'" cy="'+focus[1]+'" r="11" fill="none" stroke="'+pale+'" stroke-width="1.2"/>':'')+
 '<g transform="translate('+ship[0]+' '+ship[1]+')"><path class="chart-ship" d="M-9 5 8 -8 4 7 0 3Z" fill="'+pale+'" stroke="'+deep+'" stroke-width=".85"/></g></svg></div>'+
 '<span class="chart-ruler" aria-hidden="true">SCAN RANGE</span><span class="vista-caption">'+vista.name+'</span>'+'</div>';
}
