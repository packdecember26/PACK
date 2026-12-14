import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {ROSTER} from '../roster.mjs';
import {ITEMS} from '../items.mjs';

test('every God and item Fate has a separate full-resolution WebP',()=>{
 for(const [,slug] of ROSTER)assert.ok(statSync(new URL('../assets/fates-full/'+slug+'.webp',import.meta.url)).size>50000,slug);
 for(const {id} of ITEMS)assert.ok(statSync(new URL('../assets/items-full/'+id+'.webp',import.meta.url)).size>50000,id);
});
