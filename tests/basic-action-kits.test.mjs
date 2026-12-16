import test from 'node:test';
import assert from 'node:assert/strict';
import {basicActionCopy} from '../basic-action-copy.mjs';
import {startSpatial,stepSpatial} from '../spatial.mjs';
import {grantHealing} from '../celestial-fates.mjs';
import {createOnlineBattle,scoreOnlineBattle,stepOnline,RANKED_CURRENT_VERSION} from '../online-ranked.mjs';
const unit=(id,klass,x,y,extra={})=>({id,klass,name:klass,hp:100,cur:100,atk:18,heal:20,symbol:'',r:0,role:'Damage',pos:[x,y],...extra});
function world(ally,enemy,{options={},otherReady=false}={}){
 const b=startSpatial({a:ally,e:enemy,stage:'unranked',basicActionKits:true,therianCombat:true,classRedesign:true,...options},()=>.51);
 for(const f of [...b.a,...b.e]){
  [f.x,f.y]=f.pos;f.rootUntil=999999;f.nextActAt=100000;f.facing=0;
 }
 b.a[0].nextActAt=0;
 if(otherReady)b.e[0].nextActAt=0;
 return b;
}
const by=(b,f,kind)=>b.actions.filter(x=>x.from===f&&x.basicAction===kind);
const act=b=>{stepSpatial(b,40);return b;};
test('class screen lists exactly two approved basic actions for all 10 classes',()=>{
 const kits={Healer:['Twin Heal','Mercy Bolt'],Cleric:['Mend Strike','Judgment'],Priestess:['Blessing','Curse Bolt'],Paladin:['Shelter','Shield Bash'],Templar:['Ward','Sunder Armor'],Guardian:['Intercede','Repel'],Knight:['Intercept','Silver Thrust'],Warrior:['Heavy Cleave','Challenge'],Assassin:['Backstab','Vanish'],Therian:['Maul','Dread Roar']};
 for(const [klass,names] of Object.entries(kits))assert.deepEqual(basicActionCopy(klass).map(p=>p[0]),names);
 assert.match(basicActionCopy('Healer')[0][1],/range/);assert.match(basicActionCopy('Cleric')[1][1],/melee.*prevents.*healing/);
 assert.match(basicActionCopy('Priestess')[1][1],/ranged/);assert.deepEqual(basicActionCopy('constructor'),[]);
});
test('Twin Heal reaches beyond melee and either splits or lands both heals; Mercy Bolt fires with another ally alive',()=>{
 const h=()=>unit(1,'Healer',20,50), f=(id,x)=>unit(id,'Warrior',x,50,{cur:20});
 let b=act(world([h(),f(2,58)],[unit(-1,'Knight',66,50)]));
 assert.deepEqual(by(b,1,'Twin Heal').map(x=>[x.to,x.amount]),[[2,20],[2,20]]);assert.ok(by(b,1,'Twin Heal')[0].range>23);
 b=act(world([h(),f(2,54),f(3,65)],[unit(-1,'Knight',72,50)]));
 assert.deepEqual(by(b,1,'Twin Heal').map(x=>x.to),[2,3]);
 b=act(world([h(),unit(2,'Knight',42,50)],[unit(-1,'Knight',65,50)]));
 assert.equal(by(b,1,'Mercy Bolt')[0].kind,'ward-launch');assert.equal(b.a[0].nextActAt,1730);
});
test('Cleric attacks in melee only, heals her neighbors or blocks incoming heals on the victim',()=>{
 const c=()=>unit(1,'Cleric',30,50);
 const b=act(world([c(),unit(2,'Warrior',31,67,{cur:35})],[unit(-1,'Knight',51,50)]));
 assert.ok(by(b,1,'Mend Strike').some(a=>a.kind==='hit'));assert.ok(b.a[1].cur>35);
 const j=act(world([c(),unit(2,'Warrior',31,67)],[unit(-1,'Knight',51,50)]));
 assert.ok(by(j,1,'Judgment').some(a=>a.kind==='kit-judgment'));assert.equal(grantHealing(j,j.e[0],j.e[0],20),0);
 j.timeMs+=1900;assert.ok(grantHealing(j,j.e[0],j.e[0],20)>0);
 const distant=act(world([c(),unit(2,'Warrior',31,67,{cur:35})],[unit(-1,'Knight',60,50)]));
 assert.equal(distant.actions.length,0);
});
test('Priestess chooses a ranged Blessing or ranged Curse Bolt',()=>{
 const p=()=>unit(1,'Priestess',25,50);
 const b=act(world([p(),unit(2,'Warrior',63,50,{cur:35})],[unit(-1,'Knight',66,50)]));
 assert.ok(by(b,1,'Blessing').some(a=>a.range>23));assert.ok(b.a[1].blessing>0);
 const c=act(world([p()],[unit(-1,'Knight',53,50),unit(-2,'Warrior',67,50,{cur:30})]));
 assert.deepEqual(by(c,1,'Curse Bolt').map(x=>[x.kind,x.to]),[['ward-launch',-2]]);
});
test('defenders choose support or hit, guard redirects exactly one eligible hit',()=>{
 const enemy=()=>unit(-1,'Warrior',51,50),paladin=()=>unit(1,'Paladin',30,50),partner=cur=>unit(2,'Warrior',30,68,{cur});
 let b=act(world([paladin(),partner(55)],[enemy()]));
 assert.equal(b.a[1].ward,10);assert.ok(by(b,1,'Shelter').length);
 b=act(world([paladin(),partner(100)],[enemy()]));
 assert.ok(by(b,1,'Shield Bash').length);assert.equal(b.a[1].ward,0);
 const templar=()=>unit(1,'Templar',30,50);
 b=act(world([templar()],[enemy(),unit(-2,'Warrior',48,58)]));assert.ok(b.zones.some(z=>z.kind==='weaken'&&z.kitWard));
 b=world([templar()],[enemy()]);b.e[0].ward=40;act(b);
 assert.equal(b.e[0].ward,13);assert.ok(b.actions.some(a=>a.kind==='kit-sunder'));
 const guard=()=>unit(1,'Guardian',30,50);
 b=act(world([guard(),unit(2,'Warrior',50,50,{cur:55})],[unit(-1,'Warrior',69,50)]));
 assert.ok(by(b,1,'Intercede').length);assert.equal(b.a[0].kitGuard.id,2);
 b.e[0].facing=Math.PI;b.e[0].nextActAt=0;act(b);
 assert.equal(b.a[0].kitGuard,null);assert.ok(b.actions.some(a=>a.kind==='redirect'));
 b.e[0].nextActAt=0;act(b);assert.ok(!b.actions.some(a=>a.kind==='redirect'));
 b=world([guard()],[enemy()]);b.e[0].rootUntil=0;act(b);assert.ok(by(b,1,'Repel').length);assert.ok(b.e[0].x>51);
});
test('damage classes use their own two actions without a second cooldown',()=>{
 const enemy=()=>unit(-1,'Warrior',51,50),knight=()=>unit(1,'Knight',30,50);
 let b=act(world([knight()],[enemy()]));assert.ok(by(b,1,'Silver Thrust').length);
 b=act(world([knight(),unit(2,'Healer',69,50,{atk:80})],[enemy()]));
 assert.ok(by(b,1,'Intercept').length);assert.equal(b.e[0].skipActionBy,1);
 const warrior=()=>unit(1,'Warrior',30,50);
 b=act(world([warrior()],[enemy(),unit(-2,'Knight',50,56)]));assert.equal(by(b,1,'Heavy Cleave').length,2);assert.equal(b.count,1);
 b=act(world([warrior()],[enemy()]));assert.ok(by(b,1,'Challenge').length);
 const assassin=cur=>unit(1,'Assassin',30,50,{cur});
 b=world([assassin(100)],[enemy()]);b.a[0].rootUntil=0;b.e[0].facing=Math.PI;act(b);assert.ok(by(b,1,'Backstab').length);assert.ok(b.a[0].x>51);
 b=act(world([assassin(35)],[enemy()]));assert.ok(by(b,1,'Vanish').length);assert.ok(b.a[0].cloakActs>0);
});
test('Therians keep only Maul and Dread Roar as basic actions',()=>{
 const beast=()=>unit(1,'Knight',30,50,{name:'Darksilver',r:3});
 let b=world([beast()],[unit(-1,'Cleric',75,50)]);b.a[0].therianMode='roar';act(b);
 assert.ok(by(b,1,'Dread Roar').length);assert.equal(b.e[0].skipActionBy,1);
 b=world([beast()],[unit(-1,'Cleric',51,50)]);b.a[0].therianMode='burst';b.a[0].therianBurst=3;act(b);
 assert.ok(by(b,1,'Maul').some(a=>a.kind==='therian-burst'));assert.ok(b.a[0].nextActAt<400);
});
test('Ranked V11 client replay matches authoritative scoring; older V10 stays legacy',()=>{
 const gods=['Ivory','Sister','Darksilver'],lineup=gods.map((name,i)=>({id:i+1,name,lv:20,r:i===2?3:0,slot:i,ascended:false}));
 const data={elo:1900,seed:91,gods,lineup,gear:[[],[],[]],loadoutVersion:11};
 assert.equal(RANKED_CURRENT_VERSION,13);assert.equal(createOnlineBattle(data.elo,gods,91,data.gear,10,lineup).basicActionKits,false);
 const b=createOnlineBattle(data.elo,gods,91,data.gear,11,lineup);let result,actions=new Set();
 for(let i=0;i<3000&&!result;i++){result=stepOnline(b,40);for(const a of b.actions)if(a.basicAction)actions.add(a.basicAction);}
 assert.ok(result);assert.ok(actions.has('Mercy Bolt')||actions.has('Twin Heal'));assert.equal(scoreOnlineBattle(data).won,result==="win");
});
