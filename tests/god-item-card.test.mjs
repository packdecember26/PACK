import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {godItemCard,godItemStats} from '../god-item-card.mjs';

test('God items reuse the God Fate frame with shared reverse, level and compact stats',()=>{
 const rendered=godItemCard({slug:'templar-crossbow',lv:25},{favorite:true});
 assert.match(rendered,/fate-card-3d__front/);
 assert.match(rendered,/fate-card-3d__back/);
 assert.match(rendered,/items\/templar-crossbow\.webp/);
 assert.match(rendered,/Common · God Item/);
 assert.match(rendered,/title="Lv">Lv<\/small><strong>25/);
 assert.match(rendered,/title="Damage"/);
 assert.match(rendered,/aria-label="Favorite">★/);
 assert.doesNotMatch(rendered,/combat-triangle/);
 const compact=godItemCard({slug:'templar-crossbow',lv:25},{compact:true});
 assert.doesNotMatch(compact,/title="Damage"/);
 assert.match(compact,/title="Lv"/);
});

test('Effects expose readable stats from the shown copy level and item rarity',()=>{
 const one=godItemStats({slug:'templar-crossbow',lv:1});
 const high=godItemStats({slug:'templar-crossbow',lv:99,r:2});
 assert.notEqual(one,high);
 assert.match(high,/Bolt damage/);
 assert.match(high,/of attack/);
 assert.match(high,/fate-scaling-value/);
 assert.match(godItemCard({slug:'templar-crossbow',lv:99,r:2}),/Rare · God Item/);
 assert.equal(godItemCard({slug:'missing',lv:12}), '');
});

test('Owned cards, God Merchant offers, and God item rewards show framed artworks',()=>{
 const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 assert.match(app,/itemFace\(best/);
 assert.match(app,/god\?itemFace\(\{slug:card.id/);
 assert.match(app,/art:itemFace\(\{slug:item.id.*godFrame:true/);
 assert.match(app,/function drawMaracaDialog\(\)/);
 assert.match(app,/function showConsumables[\s\S]*?data-action="inspect-maraca"[\s\S]*?charterFateFace\(card\)/);
});
