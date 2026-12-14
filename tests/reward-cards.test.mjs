import test from 'node:test';
import assert from 'node:assert/strict';
import {rewardCard} from '../reward-card.mjs';
import {readFileSync} from 'node:fs';
test('different reward types share one Fate frame and preserve a readable card name',()=>{
 const cards=[
  rewardCard({name:'Maraca',art:'<img src="maraca.webp">',category:'Consumable'}),
  rewardCard({name:'Yellow Funeral Flowers',art:'<span class="item-tile"><img src="flowers.webp"></span>',category:'Equipment'}),
  rewardCard({name:'Hull Warden',art:'<span class="charter-bandit-art"></span>',category:'Bandit',list:true})
 ];
 for(const html of cards){assert.match(html,/class="voyage-found-item reward-fate-card"/);assert.match(html,/class="reward-fate-art"/);assert.match(html,/class="reward-fate-name"/);}
 assert.match(cards[2],/^<li/);
 assert.match(rewardCard({name:'A & B',art:''}),/A &amp; B/);
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.reward-fate-card\{[^}]*inline-size:3\.75rem;block-size:5\.625rem/);
});
