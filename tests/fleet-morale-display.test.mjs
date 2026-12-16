import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {SHIP_MORALE} from '../fleet.mjs';

test('the Fleet heading shows a smile only for Content or Motivated',()=>{
 const source=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 const start=source.indexOf('function shipMoraleBadge('),end=source.indexOf('function fleetShipCard(',start);
 const badge=runInNewContext(source.slice(start,end)+';shipMoraleBadge');
 for(const [mood,morale] of SHIP_MORALE.entries()){
  const html=badge({mood,morale});
  assert.ok(html.includes(morale));assert.equal(html.includes('data-positive'),mood>=3);
  assert.equal(html.includes('M7 13q3 4 6 0'),mood>=3);
 }

});

test('each collapsed ship exposes one Orders button directly after morale',()=>{
 const source=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 const begin=source.indexOf('function fleetShipCard('),end=source.indexOf('function shipCargoPanel(',begin);
 const card=runInNewContext(source.slice(begin,end)+';fleetShipCard',{
  s:{fleet:{orders:{}}},number:String,shipSuccessfulExpeditions:()=>0,shipRetirementQuote:()=>({}),starshipStatus:()=>({state:'home'}),fleetLocked:()=>false,shipLogistics:()=>({}),
  expandedFleetHull:null,escapeOnline:s=>s,shipPortrait:()=>'<img>',shipActivityMarkup:()=>'<small>Docked at Carrier</small>',shipMoraleBadge:()=>'<small>Neutral</small>',
  charterStatPanel:()=>'',charterCardRows:()=>({}),shipCargoPanel:()=>'',fleetLoadout:()=>'',statusLine:()=>'',button:()=>'',money:()=>''
 });
 const row=card({hull:{id:3,name:'Relic'},callSign:'A-1'});
 assert.match(row,/<\/button><\/h4><small>Neutral<\/small><button[^>]+data-action="open-ship-orders"[^>]+aria-label="Orders for A-1"[^>]*>Orders<\/button>/);
 assert.equal(row.match(/open-ship-orders/g).length,1);
 assert.match(row,/id="ship-details-3" class="fleet-ship-body" hidden/);
});

test('return is highlighted only when there is a valid recall action',()=>{
 const source=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 const begin=source.indexOf('function drawShipOrders('),end=source.indexOf('function handleShipOrder(',begin);
 const ctx={timeSkipButton:()=>'',s:{fleet:{}},editorShip:()=>({callSign:'A-1'}),starshipStatus:()=>({}),statusLine:()=>'',escapeOnline:s=>s,shipActivityMarkup:()=>'<small>Docked at Carrier</small>',fleetLocked:()=>false,shipOrderState:()=>ctx.state,
  charterPickerDialog:{},button:(label,action,id,classes,disabled)=>'<button data-action="'+action+'" class="'+classes+'"'+(disabled?' disabled':'')+'>'+label+'</button>'};
 const draw=runInNewContext(source.slice(begin,end)+';drawShipOrders',ctx);
 for(const [active,assigned,action,disabled] of [[true,null,'return-primary-ship',false],[false,'origin','recall-spare-ship',false],[false,null,'recall-spare-ship',true]]){
  ctx.state={active,assigned,canEquip:!active&&!assigned,canDispatch:!active};
  draw({id:3});const html=ctx.charterPickerDialog.innerHTML;
  assert.ok(html.indexOf('Order to Galaxy')<html.indexOf('Return to Carrier'));
  assert.ok(html.includes('data-action="'+action+'" class="wide ship-order-return"'+(disabled?' disabled':'')+'>Return to Carrier'));
 }
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.ship-order-return:not\(:disabled\)\{[^}]+box-shadow:/);
});
