import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {isTherian,THERIAN_TYPE,godRarityRank} from '../roster.mjs';
import {fateCard3D} from '../fate-card-3d.mjs';
import {basicActionCopy} from "../basic-action-copy.mjs";
test('God Fate popup renders stats, class ability, signature and actions together',()=>{
 const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 const code=app.slice(app.indexOf('function redrawDialog(){'),app.indexOf('function cancelCollectionSale('));
 const card={id:1,name:'Moonlife',lv:60,hp:1500,atk:60,heal:360,r:6},hook={
  fateDialog:{innerHTML:''},s:{owned:[card],team:[1]},tab:'fates',inspectId:1,focusReturn:null,
  fateSaleReview:null,fateAscension:null,fateUpgrade:null,copyView:null,itemInspectId:null,slotView:null,fateReview:null,notice:'',
  copiesOf:()=>[card,{id:2}],fateSaleStack:()=>[{id:2,value:500}],fleetLocked:()=>false,mergePlan:()=>({copies:[{id:2}]}),isFavoriteFate:()=>false,fateSaleValue:()=>1000,money:String,number:String,
  button:(label,action)=>'<button data-action="'+action+'">'+label+'</button>',cardFace:f=>fateCard3D({name:f.name,level:f.lv,stats:[['ATK',f.atk],['HP',f.hp]]}),
  upgradeControls:()=>'<button>Upgrade</button>',itemSection:()=>'<section>Equipment</section>',fateDisplayClass:()=>'Healer',basicActionCopy,
  isTherian,THERIAN_TYPE,godRarityRank,CLASS:{Healer:[null,null,'Restores health.']},team:()=>[card],combatCompare:()=>'<figure>Team triangles</figure>',
  escapeOnline:String,abilityDescription:()=>({tier:'Celestial',parts:[{text:'An unusually long ability description ',scales:false},{text:'52.5%',scales:true},{text:' for 10s.',scales:false}]})
 };
 runInNewContext(code+';redrawDialog();',hook);
 const html=hook.fateDialog.innerHTML;
 assert.match(html,/expand-god-card.*>Lv<.*>60<.*>ATK<.*>HP<.*>1500<.*Equipment.*Twin Heal.*Mercy Bolt.*unusually long.*Team triangles.*Upgrade.*Remove from squad.*Sell.*Fuse All/s);
 assert.match(html,/Choose copy.*Deploy Another Copy/s);
 assert.match(html,/<strong class="fate-scaling-value">52\.5%<\/strong> for 10s\./);
 assert.doesNotMatch(html,/Fate views|fate-overview-page|view-fate-artwork/);
 hook.focusReturn={hasAttribute:key=>key==='data-pull-preview'};
 runInNewContext(code+';redrawDialog();',hook);
 assert.match(hook.fateDialog.innerHTML,/Team triangles/);
 assert.doesNotMatch(hook.fateDialog.innerHTML,/Equipment|Upgrade|Remove from squad|Sell|Fuse All/);
});
