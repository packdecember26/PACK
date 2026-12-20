import assert from 'node:assert/strict';
import test from 'node:test';
import {battleMvp,battleMvpMarkup,trackMvp} from '../battle-mvp.mjs';
import {newSave,claimStarter,createBattle,advanceBattle} from '../engine.mjs';
import {createOnlineBattle,stepOnline} from '../online-ranked.mjs';

const unit=(id,name,side,cur=20)=>({id,name,side,cur,hp:100});
test('The result always awards the winner’s own MVP, even with a higher opposing score',()=>{
 const player=unit(1,'Rosary',0),a=unit(2,'Chapel',1,90),b=unit(3,'Royal',1);
 const match={a:[player],e:[a,b],done:false,won:false};
 trackMvp(match,player,a,90,'damage');trackMvp(match,b,player,40,'damage');
 trackMvp(match,b,a,42,'healing');trackMvp(match,a,player,20,'damage');
 assert.equal(battleMvp(match),null);
 match.done=true;
 assert.equal(battleMvp(match),b);
 assert.match(battleMvpMarkup(match),/Enemy MVP: Royal.*royal\.webp.*ENEMY MVP/);
 match.won=true;
 assert.equal(battleMvp(match),player);
 assert.doesNotMatch(battleMvpMarkup(match),/Enemy MVP/);
});
test('Charmed attacks and twin attacks count for their real owners, not temporary actors',()=>{
 const charmed={...unit(1,'Rosary',1),originalSide:0,infCharm:{by:2}},enemy=unit(2,'Chapel',1),a=unit(3,'Royal',1,80);
 const twin={...unit(4,'Chapel',1),twinOf:2},ally=unit(5,'Ivory',0);
 const b={a:[ally],e:[charmed,enemy,a,twin],done:true,won:false};
 trackMvp(b,{...charmed,side:0,infCharm:null},enemy,11,'damage');
 trackMvp(b,charmed,ally,37,'damage');trackMvp(b,twin,ally,5,'damage');trackMvp(b,a,ally,15,'damage');
 assert.equal(battleMvp(b),enemy);
 b.won=true;
 assert.equal(battleMvp(b),charmed);
});
test('Enemy Charter fighters and ship-only duels display the correct art',()=>{
 const enemy={...unit(1,'Raider',1),charterEnemy:{atlas:'origin',tile:5}};
 const b={done:true,won:false,a:[],e:[enemy]};
 assert.match(battleMvpMarkup(b),/charter-enemies\/origin\.webp.*--enemy-tile-x:100%.*ENEMY MVP/);
 b.e=[{...unit(1,'Raider Skiff',1),starship:true,shipArt:'relic-starship.webp'}];
 assert.match(battleMvpMarkup(b),/charter-fates\/relic-starship\.webp/);
});
test('Completed local loss tracks actual enemy combat and generates the defeat MVP',()=>{
 const s=newSave();claimStarter(s);
 const b=createBattle(s,'unranked',()=>.25);
 for(const f of b.a){f.cur=1;f.hp=1;f.atk=0;f.heal=0;}
 for(let i=0;i<2000&&!b.done;i++)advanceBattle(s,b,40,()=>.25);
 assert.equal(b.done,true);assert.equal(b.won,false);
 assert.ok(Object.values(b.mvpTotals[1]).some(x=>x.damage>0));
 assert.ok(b.e.includes(battleMvp(b)));
 assert.match(battleMvpMarkup(b),/Enemy MVP/);
});
test('Online Ranked playback also records enemy contribution',()=>{
 const b=createOnlineBattle(500,['Rosary','Chapel','Ivory'],42);
 for(const f of b.a){f.cur=1;f.hp=1;f.atk=0;f.heal=0;}
 let result;
 for(let i=0;i<2000&&!result;i++)result=stepOnline(b,40);
 assert.equal(result,'loss');
 b.done=true;b.won=false;
 assert.ok(Object.values(b.mvpTotals[1]).some(x=>x.damage>0));
 assert.ok(b.e.includes(battleMvp(b)));
});
