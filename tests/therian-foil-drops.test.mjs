import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {standardPackPools,standardOrdinaryPools,standardPackFateAt,ROSTER,THERIAN_TYPE,isTherian,byFateName} from '../roster.mjs';
import {R,fateStatsAt} from '../engine.mjs';
import {fateCard3D} from '../fate-card-3d.mjs';
import {fatePortraitPath} from "../fate-art.mjs";

test('only tiers with Therians roll them, at exactly 10% combined',()=>{
 for(const [tier,pool] of standardPackPools.entries()){
  const actual=new Map(),eligible=pool.some(i=>ROSTER[i][4]===THERIAN_TYPE);
  for(let t=0;t<10000;t++){
   const index=standardPackFateAt(tier,(t+.5)/10000);
   actual.set(index,(actual.get(index)??0)+1);
  }
  const expected=standardOrdinaryPools[tier].length?pool:[...pool,...standardOrdinaryPools[0]];
  assert.equal(actual.size,expected.length);
  assert.ok([...actual.keys()].every(i=>expected.includes(i)));
  assert.equal([...actual].filter(([i])=>ROSTER[i][4]===THERIAN_TYPE).reduce((n,[,count])=>n+count,0),eligible?1000:0);
  assert.equal(ROSTER[standardPackFateAt(tier,.9)][4]===THERIAN_TYPE,eligible);
  assert.notEqual(ROSTER[standardPackFateAt(tier,.899999999)][4],THERIAN_TYPE);
 }
});
test('Therians shimmer without input in Fate menus but not in pack reveals',()=>{
 const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 const code=app.slice(app.indexOf('const fateDisplayClass='),app.indexOf('const grid='));
 const ctx={R,fateStatsAt,fateCard3D,fatePortraitPath,number:String,classOf:()=> 'Knight',isTherian,byFateName,THERIAN_TYPE,s:{},equippedItems:()=>[],isFavoriteFate:()=>false,RARITY_BORDER:Array(8).fill('#fff'),button:()=>''};
 const card=runInNewContext(code+';card;',{...ctx}),cardFace=runInNewContext(code+';cardFace;',{...ctx});
 const therian={name:'Darksilver',id:1,r:3,lv:99};
 for(const mode of ['collection','team'])assert.match(card(therian,mode),/class="therian-foil"/);
 assert.match(cardFace(therian),/class="therian-foil"/);
 assert.doesNotMatch(card(therian,'pull'),/class="therian-foil"/);
 assert.doesNotMatch(card({name:'Castle',id:2,r:3,lv:99},'collection'),/class="therian-foil"/);
 const css=readFileSync(new URL('../dist/styles.css',import.meta.url),'utf8');
 assert.match(css,/\.therian-foil::after\{[^}]*animation:therian-foil-sweep [^}]*infinite/);
 const sweep=css.match(/\.therian-foil::after\{[^}]+/)[0];
 assert.match(sweep,/linear-gradient\(118deg/);
 assert.match(sweep,/therian-foil-sweep 3\.8s ease-in-out/);
 assert.ok([...sweep.matchAll(/#[0-9a-f]{8}/gi)].every(([c])=>c.startsWith('#ffffff')));
 assert.match(css,/prefers-reduced-motion:reduce\)\{\s*\.therian-foil::after\{animation:none/);
});
