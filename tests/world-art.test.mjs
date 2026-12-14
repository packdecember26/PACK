import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {starMap, worldAppearance} from '../star-map.mjs';

test('all nine silhouettes cycle without repeats; tint and tilt differ across cycles',()=>{
 const looks=Array.from({length:18},(_,i)=>worldAppearance(47,'origin',i));
 assert.equal(new Set(looks.slice(0,9).map(a=>a.sprite)).size,9);
 assert.equal(new Set(looks.slice(9).map(a=>a.sprite)).size,9);
 assert.notDeepEqual(looks[0],looks[9]);
 assert.notDeepEqual(looks[0],worldAppearance(47,'veil',0));
 assert.deepEqual(looks[0],worldAppearance(47,'origin',0));
});
test('chart shows exactly one upcoming planet before and after arrival, keeping distant stops hidden',()=>{
 const arrived=starMap({cursor:4,docked:true}), departed=starMap({cursor:5,docked:false});
 const world=worldAppearance(47,'origin',4);
 for(const html of [arrived,departed]){
  assert.match(html,new RegExp('world-'+world.sprite+'\\.png'));
  assert.ok(html.includes('hue-rotate('+world.hue+'deg)'));
 }
 assert.equal((arrived.match(/class="chart-unknown/g)||[]).length,1);
 assert.equal((departed.match(/class="chart-unknown/g)||[]).length,2);
 assert.equal((departed.match(/class="chart-world"/g)||[]).length,2);
 const advancing=starMap({cursor:4,docked:false});
 for(const [html,index] of [[advancing,4],[arrived,5],[departed,5]]){
  const previews=html.match(/<g class="chart-world chart-world-next"[^>]*><image[^>]*>/g);
  assert.equal(previews.length,1);
  assert.ok(previews[0].includes('world-'+worldAppearance(47,'origin',index).sprite+'.png'));
  assert.ok(previews[0].includes('opacity="0.55"'));
 }
 assert.match(arrived,/class="chart-world"[^>]*opacity="0.78"/);
});
test('discovered derelict branch uses carrier art and retains completion glyph',()=>{
 const route={stage:'fork',nodes:[{id:0,lane:-1,parent:null,kind:'derelict',done:true}]};
 assert.match(starMap({cursor:4,detour:route}),/derelict-carrier\.png.*✓/);
 assert.doesNotMatch(starMap({cursor:4,detour:route,scanning:true}),/derelict-carrier\.png/);
});
test('every referenced asset is a distinct mobile-sized PNG file',()=>{
 const names=[...Array.from({length:9},(_,i)=>'world-'+(i+1)), 'derelict-carrier'];
 const bytes=names.map(name=>readFileSync(new URL('../assets/charter/worlds/'+name+'.png',import.meta.url)));
 for(const png of bytes){
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.ok(png.length<65000);
  assert.ok([3,4,6].includes(png[25]),'supports transparency');
 }
 assert.equal(new Set(bytes.map(png=>png.toString('base64'))).size,10);
});
