import test from 'node:test';
import assert from 'node:assert/strict';
import {currentPlacement} from '../ranked.mjs';
import {readFileSync} from 'node:fs';
test('online placement state is visible before match 10 and absent for practice',()=>{
 const p=(played,projected,complete)=>({played,required:10,wins:Math.floor(played/2),losses:Math.ceil(played/2),projected,complete});
 assert.equal(currentPlacement({elo:500}),null);
 assert.deepEqual(currentPlacement({placement:p(0,'Gold',false)}),p(0,'Gold',false));
 assert.deepEqual(currentPlacement({record:{placement:p(9,'Silver',false)}}),p(9,'Silver',false));
 assert.equal(currentPlacement({placement:p(10,'Gold',true)}).complete,true);
 assert.equal(currentPlacement({placement:p(9,'Gold',true)}).complete,false);
});
test('placement UI never labels a projecting commander as assigned',()=>{
 const s=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 assert.match(s,/placing\?'Unranked'/);assert.match(s,/Rank assigned · 10 \/ 10/);
 assert.match(s,/placement&&!placement\.complete\?placementSummary/);
 assert.match(s,/Projected rank:/);
});
