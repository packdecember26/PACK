import test from 'node:test';
import assert from 'node:assert/strict';
import {charterFrameFront,charterFrameViewer,installCharterFrameFlips} from '../charter-frame.mjs';
import {charterCardStats} from '../charter-card-stats.mjs';
import {fleetItem} from '../fleet.mjs';

test('Charter front contains only identity and art; Omen back has level-aware stats',()=>{
 const card=fleetItem('omen',1,18),s=charterCardStats(card);
 const front=charterFrameFront(card,{art:'<img src="omen.webp">',color:'#76aaff'});
 assert.match(front,/omen.webp/);assert.match(front,/Lv 18/);assert.match(front,/Rare<\/span> · Starship/);
 assert.doesNotMatch(front,/Hull|Damage per|Flight specs/);
 const v=charterFrameViewer(card,{},s);
 assert.match(v,/charter-card-back.webp/);assert.match(v,/Flight specs/);assert.match(v,/561/);
 assert.equal((v.match(/class="charter-frame-stat"/g)||[]).length,7);
 assert.match(v,/data-charter-back aria-hidden="true" inert/);
});
test('Charter flip disables the hidden face and returns to the same card',()=>{
 let click;
 installCharterFrameFlips({addEventListener(type,fn){assert.equal(type,'click');click=fn;}});
 const make=()=>({state:{},inert:false,setAttribute(k,v){this.state[k]=v;},focus(){this.focused=true;}});
 const front=make(),back=make(),control=make();
 const wrap={dataset:{side:'front'},querySelector(s){return ({
  '[data-charter-front]':front,'[data-charter-back]':back,'.charter-frame-toggle':control
 })[s];}};
 const button={closest:()=>wrap};
 for(const side of ['back','front']){
  click({target:{closest:()=>button}});
  assert.equal(wrap.dataset.side,side);assert.equal(front.inert,side==='back');
  assert.equal(back.inert,side==='front');assert.equal(control.state['aria-pressed'],String(side==='back'));
 }
});
