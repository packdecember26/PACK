import test from 'node:test';
import assert from 'node:assert/strict';
import {LEGENDARY_GOD_ITEMS,legendaryGodDetails} from '../legendary-god-items.mjs';
import {legendaryRelicStart,legendaryRelicHeal,legendaryRelicDeath,legendaryRelicTick} from '../legendary-god-effects.mjs';
const unit=(id,side,items=[],hp=100,cur=hp,lv=1)=>({
 id,side,hp,cur,atk:10,ward:0,x:0,y:0,nextActAt:10000,items,itemCopies:items.map(slug=>({slug,lv,r:4}))
});
const battle=(a,e,at=0)=>{
 const b={legendaryGodItems:true,a,e,timeMs:at,events:[]};
 const emit=(b,key,f,to,amount)=>b.events.push([key,f.id,to.id,amount]);
 const heal=(b,f,to,amount)=>{
  if(!to.cur||to.sacrilegeUntil>b.timeMs)return 0;
  const restored=Math.max(0,Math.min(to.hp-to.cur,amount));to.cur+=restored;
  if(restored)legendaryRelicHeal(b,f,to,restored,{emit,heal});
  return restored;
 };
 return {b,hooks:{emit,heal,targetable:f=>f.cur>0&&!f.hidden,distance:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
  damage:(f,to,amount,key)=>emit(b,key,f,to,amount)}};
};
test('exactly nine native Legendary items; each printed number changes with level',()=>{
 assert.equal(LEGENDARY_GOD_ITEMS.length,9);
 const figures=s=>s.match(/\d+(?:\.\d+)?/g);
 for(const item of LEGENDARY_GOD_ITEMS){
  assert.equal(item.r,4);
  const [low]=legendaryGodDetails({slug:item.id,lv:1,r:4}),[high]=legendaryGodDetails({slug:item.id,lv:99,r:4});
  const base=figures(low),max=figures(high);
  assert.equal(base.length,max.length);
  for(let i=0;i<base.length;i++)assert.notEqual(base[i],max[i],item.id+' @ '+base[i]);
 }
});
test('Aegis covers lowest max HP; Crown only reinforces armor once',()=>{
 const owner=unit(1,0,['gilded-aegis','crown-of-ash']),low=unit(2,0,[],80),high=unit(3,0,[],150);
 const {b,hooks}=battle([owner,low,high],[unit(9,1)]);
 legendaryRelicStart(b,hooks.emit);
 assert.equal(low.ward,26);assert.equal(high.ward,0);
 owner.cur=30;legendaryRelicTick(b,hooks);
 assert.equal(owner.ward,40);
 owner.ward=0;legendaryRelicTick(b,hooks);assert.equal(owner.ward,0);
});
test('seal duplicates cannot reapply while the recipient is recovering',()=>{
 const s=unit(1,0,['saintbreaker-seal']),second=unit(2,0,['saintbreaker-seal']),enemy=unit(9,1);
 const {b,hooks}=battle([s,second],[enemy],11000);legendaryRelicTick(b,hooks);
 assert.equal(enemy.sacrilegeUntil,13900);assert.equal(b.events.length,1);
 b.timeMs=15000;legendaryRelicTick(b,hooks);assert.equal(b.events.length,1);
 b.timeMs=17900;legendaryRelicTick(b,hooks);assert.equal(b.events.length,2);
});
test('Aureole and Chalice modify only proper ally healing, once per cooldown',()=>{
 const healer=unit(1,0,['chalice-of-noon'],100,40),target=unit(2,0,['aureole-spindle'],100,40);
 const {b,hooks}=battle([healer,target],[unit(9,1)]);
 hooks.heal(b,healer,target,50);
 assert.equal(healer.nextActAt,4300);assert.equal(healer.cur,61);
 target.cur=30;hooks.heal(b,healer,target,50);assert.equal(healer.nextActAt,4300);assert.equal(healer.cur,61);
});
test('first real death each side activates one Last Oath and one Widow per squad',()=>{
 const oath=unit(1,0,['last-oath']),same=unit(2,0,['last-oath']),dead=unit(3,0,[],100,0);
 const widow=unit(4,1,['widows-scepter']),other=unit(5,1,[],100,30);
 const {b,hooks}=battle([oath,same,dead],[widow,other]);
 legendaryRelicDeath(b,dead,hooks);assert.equal(oath.nextActAt,4700);assert.equal(same.nextActAt,4700);
 assert.equal(other.cur,68);
 legendaryRelicDeath(b,dead,hooks);assert.equal(other.cur,68);
});
test('Orrery reads removable armor and Iron Psalm fires once at its correct upgraded target cap',()=>{
 const equipped=unit(1,0,['eclipsing-orrery','iron-psalm'],100,100,99),e1=unit(2,1),e2=unit(3,1),e3=unit(4,1),e4=unit(5,1);
 e1.ward=90;e2.ward=35;e4.hidden=true;
 const {b,hooks}=battle([equipped],[e1,e2,e3,e4],10000);
 legendaryRelicTick(b,hooks);
 assert.equal(e1.ward,4);assert.equal(e2.ward,35);
 assert.deepEqual(b.events.filter(e=>e[0]==='iron-psalm').map(e=>e[2]),[2,3,4]);
 legendaryRelicTick(b,hooks);assert.equal(b.events.length,4);
});
test('old Ranked contexts get no new effects even if they contain a Legendary slug',()=>{
 const wearer=unit(1,0,LEGENDARY_GOD_ITEMS.map(c=>c.id),100,20),other=unit(2,0),e=unit(9,1);
 const {b,hooks}=battle([wearer,other],[e],20000);b.legendaryGodItems=false;
 legendaryRelicStart(b,hooks.emit);legendaryRelicTick(b,hooks);
 legendaryRelicHeal(b,wearer,other,20,hooks);
 legendaryRelicDeath(b,{side:1,cur:0},hooks);
 assert.deepEqual(b.events,[]);assert.equal(wearer.ward,0);
});
