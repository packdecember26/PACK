import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
test('only owned, gear-eligible Mythic and higher Fate detail panels use the 2×2 layout',()=>{
 assert.match(app,/const squareGear=!readOnly&&!isTherian\(f\)&&godRarityRank\(f\.r\)>=godRarityRank\(5\)/);
 assert.match(app,/squareGear\?itemSection\(f,\{compact:true\}\):''/);
 assert.match(app,/readOnly\?'':\(squareGear\?'':itemSection\(f\)\)/);
 assert.match(css,/\.gear-slots-panel-square \.gear-slots\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});
test('compact equipment keeps each slot, level lock, equipped item and accessible name',()=>{
 const code=app.slice(app.indexOf('function itemSection('),app.indexOf('function pickerChoices('));
 const f={id:7};
 const ctx={isTherian:()=>false,itemSlots:()=>[{slug:'ring',lv:8},null,null,null],s:{},itemSlotCount:()=>2,pickerChoices:()=>[1,2],
  ITEM_SLOT_LEVELS:[1,20,50,99],itemById:new Map([['ring',{name:'Ring'}]]),itemTile:()=>'<i>Ring</i>',itemLevelBadge:lv=>'<b>Lv '+lv+'</b>'};
 runInNewContext(code,ctx);
 const out=ctx.itemSection(f,{compact:true});
 assert.match(out,/gear-slots-panel-square/);assert.match(out,/1 \/ 2 equipped/);
 assert.equal([...out.matchAll(/data-action="open-gear-slot"/g)].length,4);
 assert.match(out,/Slot 1: Ring, level 8/);assert.match(out,/Slot 4 locked until level 99/);
 assert.doesNotMatch(ctx.itemSection(f),/gear-slots-panel-square/);
});
