// Keep the real game controls in their original DOM: paging only changes visibility.
const concealed='pack-page-hidden';
const repeat=':scope > :is(h2,.charter-tabs,.fates-page-nav,.battle-heading,[data-fit-pin])';
const divisions=[
 '.home-page','.home-leaderboard','.home-leaderboard ol','.fates-collection',
 '.item-page','.consumables-screen','.merchant-view','.merchant-offers','.merchant-bundles',
 '.collection-grid','.equipment-card-grid','.pack-online-board','.network-settings',
 '.hangar','.fleet-ship-list','.fleet-ship','.fleet-member-grid','.carrier-screen',
 '.carrier-memorial[open]','.carrier-plots','.colony-list','.colony-cards','.colony-detail',
 '.colony-build','.colony-blueprints','.charter-destination','.side-quest-choices',
 '#fight-board','.ranked-menu','.screen > .box','.sale-confirm-prefs[open]','.class-list'
].join(',');
export const visibleBottom=(layoutHeight,viewport)=>viewport
 ? Math.min(layoutHeight,viewport.offsetTop+viewport.height)
 : layoutHeight;
export const pageIndex=(i,count)=>Math.max(0,Math.min(i,count-1));
// Keep the pack shop together, including the sale receipt. Reveal paging is separate.
// Collections, Battle, Merchants, and all Charter sections use normal browser scrolling.
const scrollingScreens=new Set(['fates','items','consumables','charter','battle','merchant','network']);
export const usesNativeScreenScroll=scope=>scope==='packs:shop'||scrollingScreens.has(scope.split(':',1)[0]);


// A parent that fits by itself is left intact. Open large lists into smaller
// units only when necessary, keeping card actions with their cards.
export function flowPages(units,{show,hide,fits,split,splitBeforeBreak=()=>false}){
 const pages=[], oversized=[];
 let page=[];
 const finish=()=>{if(page.length){pages.push(page);for(const n of page)hide(n);page=[];}};
 function add(n){
  show(n);
  if(fits()){page.push(n);return;}
  hide(n);
  if(page.length&&splitBeforeBreak(n)){
   const children=split(n);
   if(children.length){children.forEach(add);return;}
  }
  if(page.length){finish();show(n);if(fits()){page.push(n);return;}hide(n);}
  const children=split(n);
  if(children.length){
   for(const child of children)add(child);
  }else{
   oversized.push(n);pages.push([n]);
  }
 }
 for(const n of units)add(n);
 finish();
 return {pages,oversized};
}

export function createScreenPages({app,dock,menu,pager,win=window,doc=document}){
 const back=pager.querySelector('[data-fit-prev]'),next=pager.querySelector('[data-fit-next]'),label=pager.querySelector('output');
 const viewport=win.visualViewport;
 let screen,scope='',index=0,frame=0,all=[],pages=[],tooTall=new Set(),focused;
 function refreshDock(){
  const layout=doc.documentElement.clientHeight;
  const inset=Math.max(0,layout-visibleBottom(layout,viewport));
  dock.style.setProperty('--pack-browser-bottom',inset+'px');
  if(scope.startsWith('merchant:')){
   // The dock may be higher than the CSS safe-area inset because the
   // browser's toolbar is visible. Reserve exactly its measured space.
   const top=menu.getBoundingClientRect().top;
   if(top>0)app.style.setProperty('--pack-merchant-dock-top',Math.floor(top-8)+'px');
  }else app.style.removeProperty('--pack-merchant-dock-top');
 }
 function display(which){
  const n=pageIndex(which,pages.length),page=pages[n];
  index=n;
  all.forEach(el=>el.classList.add(concealed));
  page?.forEach(el=>{
   for(let cursor=el;cursor&&cursor!==screen;cursor=cursor.parentElement)cursor.classList.remove(concealed);
  });
  label.textContent=(n+1)+' / '+pages.length;
  back.setAttribute('aria-disabled',String(n===0));
  next.setAttribute('aria-disabled',String(n>=pages.length-1));
  // Exception for enlarged text and an indivisible panel taller than the screen.
  screen.classList.toggle('pack-page-scroll-fallback',Boolean(page?.some(el=>tooTall.has(el))));
 }
 function fit(){
  frame=0;refreshDock();
  if(!screen?.isConnected)return;
  focused=screen.contains(doc.activeElement)?doc.activeElement:null;
  for(const el of all)el.classList.remove(concealed);
  all=[];pages=[];tooTall.clear();pager.hidden=true;
  screen.classList.remove('pack-page-scroll-fallback');
  if(usesNativeScreenScroll(scope))return;
  const layout=doc.documentElement.clientHeight;
  const appTail=parseFloat(getComputedStyle(app).paddingBottom)||0;
  const bottom=Math.min(visibleBottom(layout,viewport)-appTail,menu.getBoundingClientRect().top-8);
  // Native pinch zoom is a reading aid; never paginate under it.
  if((viewport?.scale??1)>1.02||bottom-screen.getBoundingClientRect().top<164)return;
  const fits=()=>screen.getBoundingClientRect().bottom<=bottom+1;
  if(fits())return;
  const fixed=new Set(screen.querySelectorAll(repeat));
  const units=[...screen.children].filter(el=>!fixed.has(el)&&el.getClientRects().length&&getComputedStyle(el).position!=='fixed');
  const hide=el=>el.classList.add(concealed);
  const show=el=>{for(let cursor=el;cursor&&cursor!==screen;cursor=cursor.parentElement)cursor.classList.remove(concealed);};
  // Hide empty grouping wrappers as well, or their padding would use every page.
  function hideUnit(el){
   hide(el);
   for(let parent=el.parentElement;parent&&parent!==screen&&parent.matches(divisions)&&[...parent.children].every(c=>c.classList.contains(concealed)||c.hidden);parent=parent.parentElement)hide(parent);
  }
  function split(el){
   if(!el.matches(divisions))return [];
   show(el);
   const children=[...el.children].filter(c=>c.getClientRects().length&&getComputedStyle(c).position!=='fixed');
   if(children.length<2){hideUnit(el);return [];}
   for(const child of children){all.push(child);hide(child);}
   hideUnit(el);
   return children;
  }
  all=units.slice();units.forEach(hide);
  const plan=flowPages(units,{show,hide:hideUnit,fits,split,splitBeforeBreak:el=>el.matches('.equipment-card-grid,.collection-grid')});pages=plan.pages;tooTall=new Set(plan.oversized);
  if(!pages.length){all.forEach(el=>el.classList.remove(concealed));return;}
  const target=focused?pages.findIndex(p=>p.some(el=>el.contains(focused))):-1;
  display(target>=0?target:index);
  pager.hidden=pages.length<=1;
 }
 const queue=()=>{refreshDock();if(!frame)frame=win.requestAnimationFrame(fit);};
 function navigate(delta){
  if(!pages.length||pageIndex(index+delta,pages.length)===index)return;
  display(index+delta);win.scrollTo(0,0);
 }
 back.addEventListener('click',()=>navigate(-1));
 next.addEventListener('click',()=>navigate(1));
 win.addEventListener('resize',queue,{passive:true});
 viewport?.addEventListener('resize',queue,{passive:true});
 viewport?.addEventListener('scroll',refreshDock,{passive:true});
 app.addEventListener('toggle',e=>{if(screen?.contains(e.target)){queue();}},true);
 doc.fonts?.ready.then(queue);
 return (key)=>{
  if(key!==scope){scope=key;index=0;}
  screen=app.querySelector('#screen');pager.hidden=true;
  queue();
 };
}
