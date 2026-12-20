import test from 'node:test';
import assert from 'node:assert/strict';
import {rewardCard,rewardCardGrid} from '../reward-card.mjs';
import {readFileSync} from 'node:fs';
test('different reward types share one Fate frame and preserve a readable card name',()=>{
 const cards=[
  rewardCard({name:'Maraca',art:'<img src="maraca.webp">',category:'Consumable'}),
  rewardCard({name:'Yellow Funeral Flowers',art:'<span class="item-tile"><img src="flowers.webp"></span>',category:'Equipment'}),
  rewardCard({name:'Hull Warden',art:'<span class="charter-bandit-art"></span>',category:'Bandit',list:true})
 ];
 for(const html of cards){assert.match(html,/class="voyage-found-item pack-reward-card reward-fate-card"/);assert.match(html,/class="reward-fate-art"/);assert.match(html,/class="reward-fate-name"/);}
 assert.match(cards[2],/^<li/);
 assert.match(rewardCard({name:'A & B',art:''}),/A &amp; B/);
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.reward-fate-card\{[^}]*inline-size:3\.75rem;block-size:5\.625rem/);
});

test('God, Charter and fallback reward faces share equal slots in a single list',()=>{
 const varied=[rewardCard({name:'A',art:'',list:true,godFrame:true}),rewardCard({name:'B',art:'',list:true,charterFrame:true}),rewardCard({name:'C',art:'',list:true})];
 const html=rewardCardGrid(['',...varied]);
 assert.match(html,/^<ul class="pack-reward-grid expedition-loot"/);
 assert.equal((html.match(/<li /g)||[]).length,3);
 assert.equal((html.match(/pack-reward-card/g)||[]).length,3);
 assert.equal(rewardCardGrid(['',null]),'');
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.pack-reward-grid>\.pack-reward-card\{[^}]*inline-size:var\(--reward-card-w\);block-size:var\(--reward-card-h\)/);
});
