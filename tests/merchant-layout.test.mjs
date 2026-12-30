import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createScreenPages} from '../screen-pages.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('merchant renders real framed artwork in a definite-width slot with missing-art fallback',()=>{
 const app=read('app.mjs'),css=read('merchant.css');
 assert.match(app,/god\?itemFace\(\{slug:card.id,r:card.r,lv:1\}\)/);
 assert.match(app,/merchant-art-fallback/);
 assert.match(app,/dataset\.artMissing='true'/);
 assert.match(css,/\.merchant-art\{[^}]*place-items:stretch[^}]*inline-size:100%/);
 assert.match(css,/\.merchant-art>:is\(\.god-item-face,\.charter-display-button\)[\s\S]*?inline-size:100%;block-size:100%;min-inline-size:0/);
 assert.match(css,/\.merchant-card\{[^}]*minmax\(0,1fr\)[^}]*align-items:start/);
 assert.match(app,/merchant-buy-units/);assert.match(app,/merchant-buy-gems/);
 assert.match(read('screen-pages.css'),/#app\[data-pack-view=merchant\] #screen\{[^}]*overflow-y:auto/);
});

test('merchant scroll viewport stays above dock when the mobile toolbar changes',()=>{
 const styles=new Map(),dockStyles=new Map(),pending=[],listeners={};
 const style=map=>({setProperty:(key,val)=>map.set(key,val),removeProperty:key=>map.delete(key)});
 const viewport={offsetTop:0,height:650,scale:1,addEventListener:(kind,fn)=>listeners[kind]=fn};
 const win={visualViewport:viewport,addEventListener:()=>{},requestAnimationFrame:fn=>(pending.push(fn),pending.length)};
 const doc={documentElement:{clientHeight:780}};
 let menuTop=588;
 const btn={addEventListener:()=>{},setAttribute:()=>{}};
 const pager={hidden:false,querySelector:()=>btn};
 const screen={isConnected:true,contains:()=>false,classList:{remove:()=>{}}};
 const app={style:style(styles),querySelector:()=>screen,addEventListener:()=>{}};
 const dock={style:style(dockStyles)};
 const menu={getBoundingClientRect:()=>({top:menuTop})};
 const update=createScreenPages({app,dock,menu,pager,win,doc});
 update('merchant:god');
 assert.equal(styles.get('--pack-merchant-dock-top'),'580px');
 assert.equal(dockStyles.get('--pack-browser-bottom'),'130px');
 viewport.height=720;menuTop=658;
 listeners.resize();
 assert.equal(styles.get('--pack-merchant-dock-top'),'650px');
 assert.equal(dockStyles.get('--pack-browser-bottom'),'60px');
 update('fates');
 assert.equal(styles.has('--pack-merchant-dock-top'),false);
});
