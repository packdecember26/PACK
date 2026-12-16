const SELECTOR='.fate-title,.fate-meta';
export function fittedFateNameSize(base,width,natural){
 if(!(base>0&&width>0&&natural>width+.25))return base;
 return Math.floor(base*Math.max(0,width-.65)/natural*100)/100;
}
export function installFateNameFitting(doc=document,win=window){
 const known=new Map(),pending=new Set();
 const ctx=doc.createElement('canvas').getContext('2d');
 let scheduled=false;
 function queue(){
  if(scheduled||!pending.size)return;
  scheduled=true;win.requestAnimationFrame(fit);
 }
 function fit(){
  scheduled=false;
  const titles=[...pending].filter(el=>el.isConnected);pending.clear();
  for(const el of titles)el.removeAttribute('data-fate-sized');
  const measured=titles.map(el=>{
   const w=el.clientWidth,props=win.getComputedStyle(el),base=parseFloat(props.fontSize);
   const usable=w-(parseFloat(props.paddingLeft)||0)-(parseFloat(props.paddingRight)||0);
   if(!ctx||!(usable>1&&base>0))return [el,base,base,w];
   ctx.font=props.fontWeight+' '+base+'px '+props.fontFamily;
   const raw=el.textContent.trim();
   const label=(props.textTransform==='uppercase'||props.textTransform===undefined&&el.matches('.fate-title'))?raw.toUpperCase():raw;
   const natural=ctx.measureText(label).width;
   return [el,base,fittedFateNameSize(base,usable,natural),w];
  });
  for(const [el,base,size,w] of measured){
   const record=known.get(el);if(record)record.width=w;
   if(size<base&&size>0){
    el.style.setProperty('--fate-fitted-size',size+'px');el.setAttribute('data-fate-sized','');
   }else el.style.removeProperty('--fate-fitted-size');
  }
 }
 const ro=win.ResizeObserver?new win.ResizeObserver(entries=>{
  for(const {target} of entries){
   if(known.get(target)?.width!==target.clientWidth)pending.add(target);
  }
  queue();
 }):null;
 function add(el){
  if(!known.has(el)){known.set(el,{width:-1});ro?.observe(el);}
  pending.add(el);
 }
 function eachTitle(node,fn){
  if(node.nodeType!==1)return;
  if(node.matches(SELECTOR))fn(node);
  for(const el of node.querySelectorAll(SELECTOR))fn(el);
 }
 const observer=new win.MutationObserver(changes=>{
  for(const change of changes){
   const t=change.target.nodeType===1?change.target:change.target.parentElement;
   const title=t?.closest(SELECTOR);if(title)add(title);
   if(change.type==='attributes'&&t?.open)eachTitle(t,add);
   for(const node of change.addedNodes)eachTitle(node,add);
   for(const node of change.removedNodes)eachTitle(node,el=>{
    if(!el.isConnected){ro?.unobserve(el);known.delete(el);pending.delete(el);}
   });
  }
  queue();
 });
 observer.observe(doc.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['open']});
 eachTitle(doc.body,add);queue();
 function refitAll(){for(const el of known.keys())pending.add(el);queue();}
 win.addEventListener('resize',refitAll,{passive:true});
 doc.fonts?.ready.then(refitAll);
 doc.fonts?.addEventListener('loadingdone',refitAll);
}
