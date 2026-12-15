// Deterministic geometry: no image downloads or canvas loop on the reveal path.
const boltShapes=[
 'M315 -15 286 46 315 71 243 118 268 137 179 197 193 208 127 238 M243 118 203 100 166 120 130 108 M179 197 110 180 72 205 20 202',
 'M-12 85 50 103 76 145 119 139 160 184 207 180 244 225 280 225 327 282 M119 139 140 101 188 72 M244 225 274 202 365 192',
 'M611 134 537 156 511 139 469 188 438 177 392 219 348 219 289 271 M511 139 500 93 466 56 M438 177 441 229 405 278'
];
const sky=Array.from({length:86},(_,i)=>{
 const a=i*.61803398875*2*Math.PI,r=10+(i%43)*3+Math.floor(i/43)*30;
 const x=300+Math.cos(a+r*.031)*r*1.35,y=153+Math.sin(a+r*.031)*r*.40;
 const dx=Math.cos(a)*(90+i%8*27),dy=Math.sin(a)*(80+i%6*26);
 return '<circle class="fx-star" cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="'+(i%9===0?2.3:i%4===0?1.5:.8)+'" style="--dx:'+dx.toFixed(1)+'px;--dy:'+dy.toFixed(1)+'px;--delay:'+(i%9*19)+'ms;--tone:'+i%3+'"/>';
}).join('');
const infinity=Array.from({length:128},(_,i)=>{
 const a=i/128*Math.PI*2;
 const x=300+211*Math.sin(a),y=152+139*Math.sin(a)*Math.cos(a);
 return '<circle class="fx-infinite-star" cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="'+(i%11===0?3:i%3===0?1.7:1.1)+'" style="--delay:'+(i*17)+'ms"/>';
}).join('');
export function rarityRevealMarkup(fx){
 const id=fx.id,bolts=['legendary','mythic','eternal'].includes(id),galaxy=id==='celestial',starLoop=id==='infinite';
 const rings=['epic','celestial','infinite','eternal'].includes(id);
 const illuminated=['mythic','celestial','infinite','eternal'].includes(id);
 return '<div class="rarity-performance fx-'+id+'">'+
  '<div class="fx-aura"></div>'+
  (rings?'<div class="fx-wave"></div><div class="fx-wave echo"></div>':'')+
  (galaxy?'<div class="fx-galaxy-dust"></div>':'')+
  (bolts||galaxy||starLoop||rings?'<svg class="fx-canvas" viewBox="0 0 600 306" width="600" height="306">'+
   (galaxy||id==='epic'||id==='eternal'?'<g class="fx-stars">'+sky+'</g>':'')+
   (starLoop?'<g class="fx-loop">'+infinity+'</g>':'')+
   (bolts?boltShapes.slice(0,id==='legendary'?2:3).map((path,i)=>'<g class="fx-bolt bolt-'+i+'"><path class="bolt-halo" d="'+path+'"/><path d="'+path+'"/></g>').join(''):'')+
   '</svg>':'')+
  (illuminated?'<div class="fx-flash"></div>':'')+'</div>';
}
