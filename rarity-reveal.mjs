const IDs=new Set(['uncommon','rare','epic','legendary','mythic','celestial','infinite','eternal']);
const dust=Array.from({length:25},(_,i)=>{
 const a=i*2.39996323,r=51+(i%8)*12;
 return '<i style="--dx:'+Math.round(Math.cos(a)*r)+'px;--dy:'+Math.round(Math.sin(a)*r*.78)+'px;--sz:'+(i%6===0?9:3+i%4)+'px"></i>';
}).join('');
const starLoop=Array.from({length:29},(_,i)=>{
 const t=i/29*Math.PI*2,dx=Math.sin(t),dy=dx*Math.cos(t),spin=i*2.4;
 const sx=Math.round(dx*(73+i%5*12)+Math.cos(spin)*24),sy=Math.round(dy*109+Math.sin(spin)*24);
 return '<i style="--x:'+(50+44*dx).toFixed(2)+'%;--y:'+(50+67*dy).toFixed(2)+'%;--i:'+i+';--sx:'+sx+'px;--sy:'+sy+'px"></i>';
}).join('');
const bolt='<svg class="fx-strike-svg" viewBox="0 0 280 230" aria-hidden="true"><path d="M172 0 149 54 167 73 123 108 151 118 131 148 140 161 140 185 M149 54 117 43 103 19 M123 108 87 93 60 102 M151 118 182 105 205 118 M131 148 94 155 85 178"/></svg>';
const shatter=()=>'<span class="fx-shards">'+dust+'</span>';
const art=(cls)=>'<span class="'+cls+'"></span>';
export function rarityRevealMarkup(fx){
 const id=fx?.id;
 if(!IDs.has(id))return '';
 const body=
 ['uncommon','rare','epic'].includes(id)?art('fx-charge'):
 ['legendary','mythic'].includes(id)?art('fx-lightning-art')+(id==='mythic'?art('fx-lightning-art second-angle'):'')+bolt+art('fx-impact'):
 id==='celestial'?art('fx-galaxy half-a')+art('fx-galaxy half-b')+art('fx-rift')+art('fx-stellar-pop')+shatter():
 id==='infinite'?'<span class="fx-loop"><svg viewBox="0 0 160 86" preserveAspectRatio="none"><path pathLength="1" d="M80 43C61 14 36 6 19 18C-3 32 3 61 22 69C41 78 62 69 80 43C99 17 120 8 138 16C158 25 163 54 141 68C124 80 99 72 80 43Z"/></svg>'+starLoop+'</span>'+art('fx-stellar-pop')+shatter():
 art('fx-void')+art('fx-dying-galaxy g-one')+art('fx-dying-galaxy g-two')+art('fx-dying-galaxy g-three')+art('fx-teardrop')+art('fx-nova')+shatter();
 return '<div class="rarity-performance fx-'+id+'" aria-hidden="true"><div class="fx-stage">'+body+'</div></div>';
}
