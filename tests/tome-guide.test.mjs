import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOME_LESSONS,nextTomeLesson} from '../tome-guide.mjs';
const clean={seen:[],skipped:false};
const view=extra=>({ready:true,tab:'packs',standard:true,...extra});
test('Tome’s first two lessons wait for a ready, unblocked first run',()=>{
 assert.equal(nextTomeLesson(null,view())?.id,undefined);
 assert.equal(nextTomeLesson(clean,view({ready:false})),null);
 assert.equal(nextTomeLesson(clean,view({blocked:true})),null);
 assert.equal(nextTomeLesson(clean,view({reveal:true})),null);
 assert.equal(nextTomeLesson(clean,view()).id,'welcome');
 const seen={seen:['welcome']};
 assert.equal(nextTomeLesson(seen,view()).id,'packs');
 assert.equal(nextTomeLesson(seen,view({standard:false})),null);
 assert.equal(nextTomeLesson({seen:['welcome','packs']},view()),null);
 assert.equal(nextTomeLesson({seen:[],skipped:true},view()),null);
});
test('contextual lessons wait for each feature and never interrupt live or auto combat',()=>{
 assert.equal(nextTomeLesson(clean,view({tab:'fates',owned:0})),null);
 assert.equal(nextTomeLesson(clean,view({tab:'fates',owned:3})).id,'squad');
 assert.equal(nextTomeLesson(clean,view({tab:'items'})).id,'items');
 assert.equal(nextTomeLesson(clean,view({tab:'charter'})).id,'charter');
 assert.equal(nextTomeLesson(clean,view({tab:'charter',expedition:true})),null);
 assert.equal(nextTomeLesson(clean,view({tab:'merchant'})).id,'merchant');
 assert.equal(nextTomeLesson(clean,view({tab:'battle'})).id,'battle');
 assert.equal(nextTomeLesson(clean,view({tab:'battle',battleMenu:'ranked'})).id,'ranked');
 const match={stage:'unranked',done:true};
 assert.equal(nextTomeLesson(clean,view({tab:'battle',match})).id,'rewards');
 assert.equal(nextTomeLesson(clean,view({tab:'battle',match,autoBattle:true})),null);
 assert.equal(nextTomeLesson(clean,view({tab:'battle',match:{...match,done:false}})),null);
});
test('guide uses brief unique lessons and an actual PNG',()=>{
 assert.equal(TOME_LESSONS.length,9);
 assert.equal(new Set(TOME_LESSONS.map(row=>row.id)).size,9);
 assert(TOME_LESSONS.every(row=>row.copy.split(/\s+/).length<=20));
 assert.equal(readFileSync(new URL('../assets/tome-guide.png',import.meta.url)).subarray(0,8).toString('hex'),'89504e470d0a1a0a');
});
