const pts=[[28,175],[113,144],[177,91],[268,59],[340,32]];
const coordinates=pts.map(([x,y])=>x+','+y);
const originPalette=['#c9b9f0','#5e457c','#33264e','#07091d'];
function hash(seed){
 let x=seed>>>0;
 return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
}
export function starMap({palette=originPalette,seed=47,position=0,warp=false,docked=false,kind='hostile'}={}){
 const [pale,neb,mid,deep]=palette,rng=hash(seed),focus=pts[position+1],ship=docked?focus:pts[position];
 const planetX=focus[0]>210?81:278,planetY=focus[1]>105?81:133,planetR=focus[0]>210?45:54;
 const stars=Array.from({length:108},(_,i)=>{
  const x=(rng()*360).toFixed(1),y=(rng()*200).toFixed(1),r=(rng()*.85+.26).toFixed(2),a=(rng()*.70+.15).toFixed(2);
  return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" opacity="'+a+'" fill="'+(i%4===0?pale:'#ebe7ff')+'"/>';
 }).join('');
 const constellations=[[22,33],[38,47],[78,46],[98,24],[150,29],[156,58],[223,40],[252,69],[312,49],[329,77],[335,127],[309,142],[327,169]];
 const lines=constellations.map((p,i)=>[p,constellations[i+1]]).filter((p,i)=>p[1]&&i%4!==3).map(([[x,y],[a,b]])=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'"/>').join('');
 const orbital=kind==='salvage';
 const planet='<g transform="translate('+planetX+' '+planetY+')">'+
  '<ellipse rx="'+(planetR+8)+'" ry="'+(planetR+8)+'" fill="none" stroke="'+pale+'" stroke-width=".7" opacity=".40"/>'+
  '<circle r="'+planetR+'" fill="url(#cv-planet)" stroke="'+pale+'" stroke-opacity=".65" stroke-width=".8"/>'+
  (orbital?'<path d="M-78 10Q-35 34 56 -5T 75 -11" fill="none" stroke="'+pale+'" stroke-width="4" opacity=".38"/><path d="M-84 12Q-45 35 58 -4" fill="none" stroke="'+pale+'" stroke-width="1" opacity=".6"/>':'<path d="M-33 3Q-19 -14 8 -20T35 -32 M-47 20Q-22 32 -5 14T24 3" fill="none" stroke="'+pale+'" stroke-opacity=".24" stroke-width="1.4"/>')+
  '</g>';
 return '<div class="charter-map'+(warp?' warp-active':'')+'" style="--chart-accent:'+pale+';--chart-deep:'+deep+'">'+
 '<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
 '<defs><radialGradient id="cv-neb"><stop stop-color="'+neb+'" stop-opacity=".82"/><stop offset=".45" stop-color="'+mid+'" stop-opacity=".68"/><stop offset="1" stop-color="'+deep+'" stop-opacity="0"/></radialGradient><radialGradient id="cv-planet" cx="29%" cy="24%" r="79%"><stop stop-color="'+pale+'" stop-opacity=".9"/><stop offset=".25" stop-color="'+neb+'"/><stop offset=".64" stop-color="'+mid+'"/><stop offset="1" stop-color="'+deep+'"/></radialGradient></defs>'+
 '<rect width="360" height="200" fill="'+deep+'"/><g class="chart-slow"><ellipse cx="184" cy="91" rx="205" ry="72" transform="rotate(-26 184 91)" fill="url(#cv-neb)"/>'+stars+'</g>'+
 '<g fill="none" stroke="'+pale+'" stroke-width=".65" opacity=".22">'+lines+'</g>'+planet+
 '<g fill="none" stroke="'+pale+'" opacity=".14" stroke-width=".7"><path d="M0 49h360M0 99h360M0 149h360M60 0v200M120 0v200M180 0v200M240 0v200M300 0v200"/></g>'+
 '<polyline points="'+coordinates.join(' ')+'" stroke="'+pale+'" stroke-dasharray="3 6" stroke-opacity=".50" fill="none"/>'+
 (position||docked?'<polyline points="'+coordinates.slice(0,position+(docked?2:1)).join(' ')+'" fill="none" stroke="'+pale+'" stroke-width="1.5" stroke-opacity=".77"/>':'')+
 pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===position+1?6:3)+'" fill="'+(i<=position?pale:deep)+'" stroke="'+pale+'" stroke-opacity="'+(i===position+1?1:.56)+'"/>').join('')+
 '<circle class="chart-beacon" cx="'+focus[0]+'" cy="'+focus[1]+'" r="11" fill="none" stroke="'+pale+'" stroke-width="1.2"/>'+
 '<g transform="translate('+ship[0]+' '+ship[1]+')"><path class="chart-ship" d="M-9 5 8 -8 4 7 0 3Z" fill="'+pale+'" stroke="'+deep+'" stroke-width=".85"/></g></svg>'+
 '<span class="chart-ruler" aria-hidden="true">◂ &nbsp; NAV ARRAY &nbsp; ▸</span>'+ (warp?'<div class="warp-streaks" aria-hidden="true"></div>':'')+'</div>';
}
