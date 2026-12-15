import test from 'node:test';
import assert from 'node:assert/strict';
import {openingSteps,revealCinematic} from '../dist/opening.mjs';
import {rarityRevealMarkup} from '../dist/rarity-reveal.mjs';
import {R} from '../dist/engine.mjs';

const names=['Rare','Epic','Legendary','Mythic','Celestial','Infinite','Eternal'];
const timeline=(rarity)=>openingSteps([{}],{rarityOf:()=>rarity});
test('every higher rarity has a distinct effect; no Infinite loot entry added',()=>{
 const fx=names.map(revealCinematic);
 assert.equal(new Set(fx.map(x=>x.id)).size,7);
 assert.equal(R.some(row=>row[0]==='Infinite'),false);
 assert.match(rarityRevealMarkup(fx[4]),/fx-galaxy-dust/);
 assert.equal((rarityRevealMarkup(fx[5]).match(/class="fx-infinite-star"/g)||[]).length,128);
 assert.equal((rarityRevealMarkup(fx[6]).match(/class="fx-bolt bolt/g)||[]).length,3);
});
test('buildups precede flips and claims follow completed flips',()=>{
 for(const name of names){
  const steps=timeline(name),find=kind=>steps.find(e=>e.kind===kind);
  assert.ok(find('spawn').at<find('cinematic').at);
  assert.ok(find('cinematic').at<find('flip').at);
  assert.ok(find('flip').at<find('reveal').at);
  assert.ok(find('done').at>=find('flip').at+find('cinematic').fx.flip);
 }
 assert.ok(revealCinematic('Celestial').wait>3000);
 assert.ok(revealCinematic('Eternal').flip>revealCinematic('Celestial').flip);
});
test('common, uncommon, and Charter openings retain the existing sequence',()=>{
 for(const name of ['Common','Uncommon'])
  assert.deepEqual(timeline(name).map(x=>x.kind),['rip','lift','spawn','flip','reveal','done']);
 assert.ok(!openingSteps([{kind:'crew'}],{rarityOf:()=>'Eternal'}).some(x=>x.kind==='cinematic'));
});
