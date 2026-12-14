import test from 'node:test';
import assert from 'node:assert/strict';
import {healthStatus,activeBattleBuffs,combatCaption} from '../battle-status.mjs';
import {newSave,claimStarter,createBattle} from '../engine.mjs';
import {arenaMarkup} from '../arena.mjs';

test('HP, bonus HP, armor and ritual shield counts remain separate',()=>{
 const f={hp:100,cur:37.9,bonusHp:12,ward:9,ritualShields:2};
 const m=healthStatus(f);
 assert.deepEqual([m.hp,m.max,m.bonus,m.armor,m.ritual],[37,100,12,9,2]);
 assert.deepEqual([m.hpWidth,m.bonusWidth,m.armorWidth],[37.9,12,9]);
 assert.equal(healthStatus({...f,cur:0}).armor,0);
});
test('buff colors can coexist and expire with live state',()=>{
 const f={hp:100,cur:90,bonusHp:12,ward:9,blessing:1,side:0,x:50,y:62},z={kind:'shield-spike',side:0,x:50,y:60,radius:25,until:5};
 assert.deepEqual(activeBattleBuffs(f,{timeMs:4,zones:[z]}),['protect','armor','overhealth','blessing']);
 assert.deepEqual(activeBattleBuffs({...f,ward:0},{timeMs:5,zones:[z]}),['overhealth','blessing']);
 assert.deepEqual(activeBattleBuffs(f,{done:true}),[]);
});
test('action captions distinguish hits, heals, blocks, and redirected damage',()=>{
 assert.deepEqual(combatCaption({kind:'hit',amount:22.8}),{label:'Attack −22',tone:'attack'});
 assert.deepEqual(combatCaption({kind:'heal',amount:8}),{label:'Heal +8',tone:'heal'});
 assert.deepEqual(combatCaption({kind:'hit',amount:0,absorbed:4}),{label:'Defend · Block',tone:'armor'});
 assert.deepEqual(combatCaption({kind:'redirect',amount:4}),{label:'Guard −4',tone:'guard',atActor:true});
});
test('arena renders both a live token bar and a separate corner roster bar',()=>{
 const s=newSave();claimStarter(s);
 const b=createBattle(s,null,()=>.25);
 Object.assign(b.a[0],{bonusHp:30,ward:10,ritualShields:2});
 const html=arenaMarkup(b);
 assert.match(html,/Enemy health.*arena-field.*Ally health/);
 assert.match(html,/30 bonus health · 10 armor · 2 ritual shields/);
 assert.match(html,/class="tone-overhealth">\+30 HP/);
 assert.match(html,/class="tone-armor">10 Armor/);
 assert.equal([...html.matchAll(/role="progressbar"/g)].length,2*(b.a.length+b.e.length));
});

test('Invisible is displayed while the cloak is active, not when it ends',()=>{
 const s=newSave();claimStarter(s);
 const b=createBattle(s,null,()=>.25);
 b.a[0].cloakActs=3;
 assert.equal([...arenaMarkup(b).matchAll(/class="unit-visibility-tag tone-cloak">Invisible/g)].length,1);
 b.a[0].cloakActs=0;
 assert.doesNotMatch(arenaMarkup(b),/class="unit-visibility-tag tone-cloak">Invisible/);
});

test('equipped item art is visible for both teams and not on moving tokens',()=>{
 const s=newSave();claimStarter(s);
 const b=createBattle(s,null,()=>.25);
 Object.assign(b.a[0],{items:['ritual-shield-scroll'],itemCopies:[{slug:'ritual-shield-scroll'}]});
 Object.assign(b.e[0],{crewRole:'Medic',crewGear:'medkit',crewGearPerks:{medkit:{},'shield-spike':{}}});
 const html=arenaMarkup(b),start=html.indexOf('class="arena-field'),end=html.indexOf('aria-label="Ally health"');
 assert.match(html.slice(0,start),/roster-item-strip.*medkit.webp.*shield-spike.webp/);
 assert.match(html.slice(end),/roster-item-strip.*ritual-shield-scroll.webp/);
 assert.doesNotMatch(html.slice(start,end),/roster-item-strip|medkit.webp|ritual-shield-scroll.webp/);
 assert.equal((html.match(/alt="Ritual Shield Scroll"/g)??[]).length,1);
});
