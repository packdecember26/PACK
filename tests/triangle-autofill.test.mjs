import test from 'node:test';
import assert from 'node:assert/strict';
import {autoFillGods} from '../autofill.mjs';
import {newSave,claimStarter,grantGodMerchantItem,equipItemCopy,itemSlots} from '../engine.mjs';
import {triangleProfile,triangleScore} from '../triangle-balance.mjs';
const profile=(s,party)=>triangleProfile(party,f=>itemSlots(s,f.id));
const deployed=s=>s.owned.filter(f=>s.team.includes(f.id));
const setup=()=>{const s=newSave();claimStarter(s);return s;};
test('a full balanced squad beats comparable three-Damage squads while extreme power remains meaningful',()=>{
 const s=setup(),warrior=s.owned.find(f=>f.klass==='Warrior');
 for(let i=0;i<3;i++)s.owned.push({...warrior,id:10+i,hp:warrior.hp*2.5,atk:warrior.atk*2.5});
 autoFillGods(s);
 assert.deepEqual(new Set(deployed(s).map(f=>f.klass)),new Set(['Guardian','Warrior','Healer']));
 const balanced=profile(s,deployed(s));
 assert.ok(balanced.boost>2.5);
 assert.ok(triangleScore(balanced)>triangleScore(profile(s,s.owned.slice(3))));
 for(const f of s.owned.slice(3)){f.hp*=100;f.atk*=100;}
 autoFillGods(s);
 assert.deepEqual(s.team.slice().sort((a,b)=>a-b),[10,11,12]);
});
test('already-equipped gear breaks otherwise identical choices by actual triangle contribution',()=>{
 const s=setup(),warrior=s.owned.find(f=>f.klass==='Warrior');
 s.owned.push({...warrior,id:10,atk:65},{...warrior,id:11,atk:65});
 const flowers=grantGodMerchantItem(s,'yellow-funeral-flowers');
 assert.ok(equipItemCopy(s,11,0,flowers.id));
 autoFillGods(s);
 assert.ok(s.team.includes(11));
 assert.ok(!s.team.includes(10));
 assert.equal(itemSlots(s,11)[0].id,flowers.id);
 assert.equal(autoFillGods(s).changed,false);
});
test('small collections exactly maximize the shared triangle score across every trio',()=>{
 const s=setup(),base=s.owned.slice();
 for(let i=0;i<15;i++){
  const f=base[i%3],scale=.7+i%5*.32;
  s.owned.push({...f,id:10+i,hp:Math.round(f.hp*scale),atk:Math.round(f.atk*scale*(1+(i%4)*.13)),heal:Math.round(f.heal*scale)});
 }
 let optimum=0;
 for(let a=0;a<s.owned.length-2;a++)for(let b=a+1;b<s.owned.length-1;b++)for(let c=b+1;c<s.owned.length;c++)
  optimum=Math.max(optimum,triangleScore(profile(s,[s.owned[a],s.owned[b],s.owned[c]])));
 autoFillGods(s);
 assert.ok(Math.abs(triangleScore(profile(s,deployed(s)))-optimum)<1e-9);
});
test('large collections retain viable candidates for all axes with bounded search and stable repeated fills',()=>{
 const s=setup(),base=s.owned.slice();
 for(let i=0;i<6000;i++){
  const f=base[i%3],scale=1+i%10*.21;
  s.owned.push({...f,id:10+i,hp:Math.round(f.hp*scale),atk:Math.round(f.atk*scale),heal:Math.round(f.heal*scale)});
 }
 const start=performance.now();
 autoFillGods(s);
 const elapsed=performance.now()-start;
 assert.equal(new Set(s.team).size,3);
 assert.ok(profile(s,deployed(s)).boost>=2.5);
 assert.equal(s.owned.length,6003);
 assert.equal(autoFillGods(s).changed,false);
 test.diagnostic?.('6,003 Fates: '+elapsed.toFixed(1)+' ms');
});
