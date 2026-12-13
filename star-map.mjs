import {seedOf} from './charter.mjs?v=0.0.25';
const originPalette=['#c9b9f0','#5e457c','#33264e','#07091d'];
function hash(seed){
 let x=seed>>>0;
 return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
}
// Absolute system IDs determine vertical position. Panning the route window
// keeps a visited system recognizable without repeating a fixed zigzag.
export function routePoints(cursor,seed){
 return [0,1,2,3,4].map(slot=>{
  const world=cursor+slot-2,h=seedOf(world+193+(seed>>>0)*149);
  return [24+slot*77+((h>>>7)%15),44+((h>>>13)%111)];
 });
}
export function starMap({palette=originPalette,seed=47,cursor=0,warp=false,docked=false,kind='unknown'}={}){
 const [pale,neb,mid,deep]=palette,rng=hash(seedOf(seed+cursor+818)),pts=routePoints(cursor,seed);
 const knownLast=docked?2:1,focus=pts[2],ship=pts[knownLast],xFog=docked?focus[0]+10:pts[1][0]+13;
 const stars=Array.from({length:102},(_,i)=>{
  const x=(rng()*360).toFixed(1),y=(rng()*200).toFixed(1),r=(rng()*.82+.22).toFixed(2),a=(rng()*.65+.12).toFixed(2);
  return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" opacity="'+a+'" fill="'+(i%4===0?pale:'#ebe7ff')+'"/>';
 }).join('');
 const planet=docked?'<g transform="translate('+Math.max(40,focus[0]-41)+' '+(focus[1]<106?127:61)+')">'+
  '<circle r="40" fill="url(#cv-planet)" stroke="'+pale+'" stroke-opacity=".6" stroke-width=".8"/>'+
  (kind==='salvage'||kind==='survey'?'<path d="M-58 9Q-24 26 43 -4T56 -10" fill="none" stroke="'+pale+'" stroke-width="2" opacity=".45"/>':'')+
  '</g>':'';
 const segments=pts.slice(cursor===0?1:0,knownLast+1).map(p=>p.join(',')).join(' ');
 const prior=cursor===0?pts.slice(1,knownLast+1):pts.slice(0,knownLast+1);
 const visibleMark=prior.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===prior.length-1?5:3)+'" fill="'+pale+'" opacity="'+(i===prior.length-1?1:.68)+'"/>').join('');
 const ghosts=pts.slice(knownLast+1).map(([x,y],i)=>'<g class="chart-unknown'+(!docked&&i===0?' jump-target':'')+'" transform="translate('+x+' '+y+')"><circle r="'+(!docked&&i===0?11:8)+'" fill="#12121b" stroke="'+pale+'" stroke-opacity="'+(!docked&&i===0 ? .85 : .36)+'" stroke-dasharray="2 3"/><text y="4" text-anchor="middle" fill="'+pale+'" opacity="'+(!docked&&i===0?1:.67)+'" font-size="12" font-family="system-ui">?</text></g>').join('');
 return '<div class="charter-map fog-chart'+(warp?' warp-active':'')+'" style="--chart-accent:'+pale+';--chart-deep:'+deep+'">'+
 '<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
 '<defs><radialGradient id="cv-neb"><stop stop-color="'+neb+'" stop-opacity=".86"/><stop offset=".6" stop-color="'+mid+'" stop-opacity=".57"/><stop offset="1" stop-color="'+deep+'" stop-opacity="0"/></radialGradient><radialGradient id="cv-planet" cx="29%" cy="24%" r="79%"><stop stop-color="'+pale+'"/><stop offset=".35" stop-color="'+neb+'"/><stop offset=".64" stop-color="'+mid+'"/><stop offset="1" stop-color="'+deep+'"/></radialGradient>'+
 '<linearGradient id="chart-fog" gradientUnits="userSpaceOnUse" x1="'+(xFog-15)+'" x2="'+Math.min(357,xFog+72)+'" y1="0" y2="0"><stop stop-color="#0a0911" stop-opacity="0"/><stop offset=".46" stop-color="#0a0911" stop-opacity=".81"/><stop offset="1" stop-color="#08070f"/></linearGradient></defs>'+
 '<rect width="360" height="200" fill="'+deep+'"/><g class="chart-slow"><ellipse cx="111" cy="'+(60+Math.round(rng()*70))+'" rx="176" ry="72" transform="rotate('+Math.round(rng()*62-31)+' 111 94)" fill="url(#cv-neb)"/>'+stars+'</g>'+planet+
 '<g fill="none" stroke="'+pale+'" opacity=".14" stroke-width=".7"><path d="M0 49h360M0 99h360M0 149h360M60 0v200M120 0v200M180 0v200M240 0v200M300 0v200"/></g>'+
 '<g class="chart-fog-bank"><rect width="360" height="200" fill="url(#chart-fog)"/><path d="M'+(xFog+30)+' -3q-28 50 6 88t-2 119h300V-3Z" fill="#11101a" opacity=".27"/></g>'+
 '<polyline points="'+segments+'" fill="none" stroke="'+pale+'" stroke-width="1.6" stroke-opacity=".78"/>'+visibleMark+
 (!docked?'<line x1="'+ship[0]+'" y1="'+ship[1]+'" x2="'+focus[0]+'" y2="'+focus[1]+'" stroke="'+pale+'" stroke-dasharray="2 6" opacity=".38"/>':'')+
 ghosts+(docked?'<circle class="chart-beacon" cx="'+focus[0]+'" cy="'+focus[1]+'" r="11" fill="none" stroke="'+pale+'" stroke-width="1.2"/>':'')+
 '<g transform="translate('+ship[0]+' '+ship[1]+')"><path class="chart-ship" d="M-9 5 8 -8 4 7 0 3Z" fill="'+pale+'" stroke="'+deep+'" stroke-width=".85"/></g></svg>'+
 '<span class="chart-ruler" aria-hidden="true">SCAN RANGE</span>'+(warp?'<div class="warp-streaks" aria-hidden="true"></div>':'')+'</div>';
}
