import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {charterFrameFront,charterFrameViewer} from '../charter-frame.mjs';
import {charterCardStats} from '../charter-card-stats.mjs';
import {fleetItem} from '../fleet.mjs';

test('Charter front contains only identity and art; Omen details have level-aware stats',()=>{
 const card=fleetItem('omen',1,18),s=charterCardStats(card);
 const front=charterFrameFront(card,{art:'<img src="omen.webp">',color:'#76aaff'});
 assert.match(front,/omen.webp/);assert.match(front,/Lv 18/);assert.match(front,/Rare<\/span> · Starship/);
 assert.doesNotMatch(front,/Hull|Damage per|Flight specs|charter-card-back/);
 const v=charterFrameViewer(card,{},s);
 assert.match(v,/data-view-charter-card="Omen"/);assert.match(v,/charter-card-back.webp/);
 assert.match(v,/charter-readable-stats/);assert.match(v,/Flight specs/);assert.match(v,/561/);
 assert.equal((v.match(/class="charter-frame-stat"/g)||[]).length,14);
 assert.match(v,/<template><div class="fate-card-3d/);
 assert.doesNotMatch(v,/combat-triangle|tabindex="0"/);
});
test('Charter uses the shared swipe-to-spin exhibition without combat triangles',()=>{
 const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 assert.match(app,/enableCardViewerDrag\(godCardViewer/);
 assert.match(app,/template.content.cloneNode\(true\)/);
 assert.doesNotMatch(app,/combatCharterSummary|charterCombatCard/);
 assert.match(app,/combatTriangle\(s,party,label\)/);
});

test('Fleet and active Star Chart use a single framed starship viewer',()=>{
 const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 assert.match(app,/return starshipViewer\(\{hull,primary,flex,parts\}/);
 assert.match(app,/starshipViewer\(ship,\(card,category,style\)=>fleetVisualCard/);
 assert.match(app,/button\('View Starship','open-starship-viewer'/);
});
test('A leveled part does not repeat conflicting level-one stats',()=>{
 const stats=charterCardStats(fleetItem('phase-drive',1,6));
 assert.equal(stats.rows[0].value,'+22%');
 assert.doesNotMatch(stats.note,/20%/);
});
