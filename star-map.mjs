import {seedOf,galaxyIndex,galaxyMeta} from './charter.mjs?v=0.1.218';
export const CHART_SLIDE_MS=340;
const originPalette=['#c0c0c0','#4e4e4e','#2c2c2c','#0a0a0a'];
const VISTAS=Object.freeze([
 {name:'The Silver Wake',file:'silver-wake.webp',className:'silver'},
 {name:'The Crimson Veil',file:'crimson-veil.webp',className:'crimson'},
 {name:'The Lightless Sea',file:'lightless-sea.webp',className:'lightless'}
]);
const SILVER_GALAXY_VISTA=Object.freeze({name:'Silver Galaxy',file:'silver-galaxy-cosmos.webp',className:'silver-galaxy',hue:0});
export function exposedVista(_cursor,_docked,galaxy='origin'){
 const index=galaxyIndex(galaxy);
 if(index===2)return {...SILVER_GALAXY_VISTA};
 const base=index===1?1:index===3?2:index<3?0:index%3;
 const hue=[0,0,0,0,148,75,196][index]??(seedOf(index+711)%360);
 return {...VISTAS[base],hue,name:index<=1?VISTAS[base].name:galaxyMeta(galaxy).name};
}
export function skyProgress(leg,docked,stage,{scanning=false,stops=1}={}){
 const offset=docked?8:scanning?0:stage==='fork'?2:['docked','mapped'].includes(stage)?8-6*.5**Math.max(1,stops):0;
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
 return {departure,start,forward,side:[x,y],points};
}
export function detourNodePoint(geometry,route,id){
 const nodes=route.nodes??[{id:0,lane:-1,parent:null}],node=nodes.find(n=>n.id===id);
 if(!node)return geometry.start;
 const siblings=nodes.filter(n=>n.lane===node.lane),index=siblings.indexOf(node);
 if(node.lane<0&&index===0)return geometry.side;
 const t=[.50,.20,.79,.06,.94,.36,.66][index]??.5;
 const [sx,sy]=geometry.start,[ex,ey]=geometry.forward,y=sy+(ey-sy)*t;
 return [sx+(ex-sx)*t,node.lane<0?Math.max(15,Math.min(y-28-(index%2)*16,90)):Math.min(181,Math.max(y+28+(index%2)*16,109))];
}
const mod=(a,m)=>((a%m)+m)%m;
// Nine distinct silhouettes per run of nine main systems; hue and tilt
// are seeded by the absolute system address, not the moving viewport.
export function worldAppearance(seed,galaxy,index,sideId=null){
 const scope=seedOf((seed>>>0)^(galaxy==='veil'?0xadeec451:0x915b100d));
 const h=seedOf((scope+Math.imul(index,0x62ac3e49)+(sideId===null?0:Math.imul(sideId+1,0x152bbdf1)))>>>0);
 const sprite=1+(sideId===null?mod(index+(scope>>>0),9):(h>>>0)%9);
 return {sprite,hue:(h>>>0)%360,tilt:((h>>>10)%121)-60,saturation:85+((h>>>19)%41)};
}
function worldSprite(x,y,look,size,opacity=.68,upcoming=false){
 const half=size/2;
 return '<g class="chart-world'+(upcoming?' chart-world-next':'')+'" transform="translate('+x+' '+y+')" opacity="'+opacity+'">'+
 '<image href="./assets/charter/worlds/world-'+look.sprite+'.png" x="'+(-half)+'" y="'+(-half)+'" width="'+size+'" height="'+size+'" transform="rotate('+look.tilt+')" style="filter:hue-rotate('+look.hue+'deg) saturate('+look.saturation+'%)"/></g>';
}
function carrierSprite(){
 return '<image class="chart-derelict" href="./assets/charter/worlds/derelict-carrier.png" x="-17" y="-9" width="34" height="18" transform="rotate(-12)"/>';
}
function drawDetour(geo,route,offset=0,history=false,seed=47,galaxy='origin',leg=0){
 const move=p=>[p[0]+offset,p[1]], point=id=>move(detourNodePoint(geo,route,id)), start=move(geo.start),forward=move(geo.forward);
 const nodes=route.nodes??[{id:0,lane:-1,parent:null,done:['mapped','rejoined'].includes(route.stage)}],visited=route.visited??[];
 const path=(points,klass)=>'<path class="branch-edge '+klass+'" d="M'+points.map(p=>p.join(' ')).join(' L')+'"/>';
 const active=nodes.filter(n=>!history||n.done);
 if(!active.length)return '';
 const connections=active.map(n=>path([n.parent===null?start:point(n.parent),point(n.id)],'branch-spur'+(n.done?' completed':''))).join('');
 const trail=visited.length>1?path([start,...visited.map(point)],'branch-trail'):'';
 const upcoming=route.at!=null&&!history&&route.stage==='mapped'?nodes.filter(n=>!visited.includes(n.id)&&n.parent!==route.at).map(n=>path([point(route.at),point(n.id)],'branch-return')).join(''):'';
 const last=point(route.at??0);
 const returns=history||route.stage==='rejoined'||route.at!=null?path([last,forward],'branch-return'+(history||route.stage==='rejoined'?' completed':'')):
  nodes.map(n=>path([point(n.id),forward],'branch-return')).join('');
 return '<g class="chart-detour'+(history?' chart-detour-history':'')+'" data-detour-state="'+route.stage+'">'+
  (!history?path([move(geo.departure),start],'branch-stem')+path([start,forward],'branch-main'):'')+connections+trail+
  returns+upcoming+
  active.map(n=>{
   const art=n.kind==='derelict'?carrierSprite():worldSprite(0,0,worldAppearance(seed,galaxy,leg,n.id),history?18:24);
   return '<g class="branch-stop'+(n.done?' completed':'')+'" data-side-stop="'+n.id+'" transform="translate('+point(n.id).join(' ')+')">'+
    '<circle r="'+(history?6:9)+'" class="branch-node"/>'+art+
    (n.done||n.abandoned?'<text class="chart-stop-state" x="9" y="-7" text-anchor="middle" font-size="10">'+(n.done?'✓':'×')+'</text>':'')+'</g>';
  }).join('')+'</g>';
}
export function starMap({palette=originPalette,seed=47,cursor=0,docked=false,galaxy='origin',detour=null,history=[],limit=Infinity,scanning=false}={}){
 const [pale,,,deep]=palette,geo=routeGeometry(cursor,seed,Boolean(detour)),{points:pts,start,forward,side}=geo,vista=exposedVista(cursor,docked,galaxy);
 const knownLast=docked?2:1,focus=forward,ship=detour&&!docked&&!scanning?(detour.stage==='fork'?start:['docked','mapped'].includes(detour.stage)?(detour.at==null?side:detourNodePoint(geo,detour,detour.at)):pts[knownLast]):pts[knownLast],xFog=docked?focus[0]+16:pts[1][0]+20;
 const segments=pts.slice(cursor===0?1:0,knownLast+1).map(p=>p.join(',')).join(' ');
 const first=cursor===0?1:0;
 const visibleMark=pts.slice(first,knownLast+1).map(([x,y],i)=>{
  const slot=first+i,isCurrent=slot===knownLast;
  return worldSprite(x,y,worldAppearance(seed,galaxy,cursor+slot-2),isCurrent?36:29,isCurrent?.78:.60);
 }).join('');
 const branch=(detour&&!scanning?drawDetour(geo,detour,0,false,seed,galaxy,cursor):'')+
 history.filter(route=>cursor-route.leg>0&&cursor-route.leg<=2).map(route=>drawDetour(routeGeometry(route.leg,seed),route,-77*(cursor-route.leg),true,seed,galaxy,route.leg)).join('');
 const nextSlot=knownLast+1,[nx,ny]=pts[nextSlot];
 const preview=cursor+nextSlot-2<limit?worldSprite(nx,ny,worldAppearance(seed,galaxy,cursor+nextSlot-2),31,.55,true):'';
 const ghosts=pts.slice(nextSlot+1,Math.max(nextSlot+1,Math.min(pts.length,limit-cursor+2))).map(([x,y])=>'<g class="chart-unknown" transform="translate('+x+' '+y+')"><circle r="8" fill="#131313" stroke="'+pale+'" stroke-opacity=".36" stroke-dasharray="2 3"/><text y="4" text-anchor="middle" fill="'+pale+'" opacity=".67" font-size="12" font-family="system-ui">?</text></g>').join('');
 const previewLine=preview&&(docked||!detour||scanning)?'<line x1="'+ship[0]+'" y1="'+ship[1]+'" x2="'+nx+'" y2="'+ny+'" stroke="'+pale+'" stroke-dasharray="2 6" opacity=".38"/>':'';
 return '<div class="charter-map fog-chart charter-vista vista-'+vista.className+'" data-ship-x="'+ship[0]+'" data-ship-y="'+ship[1]+'" style="--chart-accent:'+pale+';--chart-deep:'+deep+';--galaxy-hue:'+vista.hue+'deg">'+
 '<div class="chart-camera"><div class="chart-sky-viewport" aria-hidden="true"><div class="chart-sky" style="--sky-shift:'+skyProgress(cursor,docked,detour?.stage,{scanning,stops:detour?.visited?.length})+'%">'+
 Array.from({length:4},()=>'<img class="chart-tile" src="./assets/charter/'+vista.file+'" width="1000" height="500" alt="" decoding="async" draggable="false">').join('')+'</div></div>'+
 '<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
 '<defs><linearGradient id="chart-fog" gradientUnits="userSpaceOnUse" x1="'+(xFog-15)+'" x2="'+Math.min(357,xFog+72)+'" y1="0" y2="0"><stop stop-color="#0a0a0a" stop-opacity="0"/><stop offset=".48" stop-color="#090909" stop-opacity=".80"/><stop offset="1" stop-color="#080808"/></linearGradient></defs>'+
 '<g fill="none" stroke="'+pale+'" opacity=".18" stroke-width=".7"><path d="M0 49h360M0 99h360M0 149h360M60 0v200M120 0v200M180 0v200M240 0v200M300 0v200"/></g>'+
 '<g class="chart-fog-bank"><rect width="360" height="200" fill="url(#chart-fog)"/><path d="M'+(xFog+30)+' -3q-28 50 6 88t-2 119h300V-3Z" fill="#111111" opacity=".27"/></g>'+
 '<polyline points="'+segments+'" fill="none" stroke="'+pale+'" stroke-width="1.6" stroke-opacity=".78"/>'+visibleMark+
 branch+previewLine+preview+
 ghosts+(docked?'<circle class="chart-beacon" cx="'+focus[0]+'" cy="'+focus[1]+'" r="20" fill="none" stroke="'+pale+'" stroke-width="1.2"/>':'')+
 '<g class="chart-ship-marker" transform="translate('+ship[0]+' '+ship[1]+')"><path class="chart-ship" transform="translate(-9 11)" d="M-9 5 8 -8 4 7 0 3Z" fill="'+pale+'" stroke="'+deep+'" stroke-width=".85"/></g></svg></div>'+
 '<span class="chart-ruler" aria-hidden="true">SCAN RANGE</span><span class="vista-caption">'+vista.name+'</span>'+'</div>';
}
