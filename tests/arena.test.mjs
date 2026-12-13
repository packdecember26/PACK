import test from 'node:test';
import assert from 'node:assert/strict';
import {N,newSave,openPacks,createBattle,advanceBattle} from '../engine.mjs';
import {arenaPortrait} from '../arena.mjs';
import {fateArt} from '../fate-art.mjs';
import {ROSTER,byFateName,rarityPools} from '../roster.mjs';
import {existsSync} from 'node:fs';
import {actionCooldown,CLASS_COOLDOWN_MS,MELEE_RANGE,MEND_RANGE,RADIUS,FACE_TOLERANCE,TURN_SPEED,faceUnits} from '../spatial.mjs';
function game(){const s=newSave();openPacks(s,3,true,()=>0);return [s,createBattle(s,0)];}
function next(s,b,side){
 const party=side?b.e:b.a,actor=party[b.cursor[side]];
 const others=[...b.a,...b.e].filter(f=>f!==actor),old=others.map(f=>f.nextActAt);
 others.forEach(f=>f.nextActAt=Infinity);
 b.timeMs=Math.max(b.timeMs,actor.nextActAt);faceUnits(b,1000);b.turn=side;advanceBattle(s,b,1);
 others.forEach((f,i)=>f.nextActAt=old[i]);
 return b.actions.find(a=>a.from===actor.id);
}
const put=(f,x,y)=>Object.assign(f,{x,y});
test('all 32 catalog Fates reuse their own existing portraits inside the arena',()=>{
 assert.equal(new Set(ROSTER.map(f=>f[1])).size,32);
 assert.deepEqual(rarityPools.slice(0,4).map(x=>x.length),[9,9,5,9]);
 for(const [name,slug] of ROSTER){assert.ok(existsSync(new URL('../assets/fates/'+slug+'.webp',import.meta.url)));assert.match(fateArt(name),/^<svg/);assert.ok(byFateName.has(name));assert.ok(arenaPortrait({name}).includes('/'+slug+'.webp'));}
});
test('positions change before melee, and independently timed strikes stay in range',()=>{
 const [s,b]=game();const y=b.a[0].y;
 advanceBattle(s,b,250);assert.notEqual(b.a[0].y,y);assert.equal(b.actions.length,0);
 const log=[];
 for(let i=0;i<140&&!b.done;i++){advanceBattle(s,b,100);log.push(...b.actions);}
 assert.ok(log.length>8);assert.ok(b.done);
 const actedAt=new Map(),primary=log.filter(a=>!['cleric-heal','blessing-heal'].includes(a.kind));
 assert.ok(primary.some((a,i)=>i>0&&a.at-primary[i-1].at<500),'the old shared action limit is gone');
 for(const a of primary){assert.ok(a.at-(actedAt.get(a.from)??-Infinity)>=1190);actedAt.set(a.from,a.at);}
 assert.ok(log.every(a=>a.range<=(a.radius??MELEE_RANGE)));
 assert.ok(log.filter(a=>!['cleric-heal','blessing-heal'].includes(a.kind)).every(a=>a.facingError<=FACE_TOLERANCE+1e-8));
});
test('ranged healing is explicit and reaches beyond melee range',()=>{
 const [s,b]=game();put(b.a[2],50,48);put(b.a[0],50,75);b.a[0].cur=30;b.cursor[0]=2;
 const a=next(s,b,0);
 assert.equal(a.kind,'heal');assert.equal(a.to,b.a[0].id);assert.equal(a.amount,25);
 assert.ok(a.range>MELEE_RANGE&&a.range<=MEND_RANGE);
});
test('a Tank standing between an ally and a damage attacker intercepts the hit',()=>{
 const [s,b]=game();b.e[0].role='Damage';b.e[0].temper=.4;
 put(b.e[0],50,40);put(b.a[2],50,51);put(b.a[0],54,46);put(b.a[1],85,70);
 const a=next(s,b,1);assert.equal(a.kind,'guard');assert.equal(a.to,b.a[0].id);assert.equal(a.protected,b.a[2].id);
});
test('Tanks prioritize other Tanks even with a closer damage opponent',()=>{
 const [s,b]=game();put(b.a[0],50,52);put(b.e[0],50,42);put(b.e[1],46,51);
 const a=next(s,b,0);assert.equal(a.to,b.e[0].id);
});
test('damage usually hunts an exposed healer, but takes a different opening when healer is out of range',()=>{
 const [s,b]=game();b.cursor[0]=1;b.a[1].temper=.4;
 b.e[1].role='Support';put(b.a[1],50,41);put(b.e[0],49,47);put(b.e[1],53,35);
 assert.equal(next(s,b,0).to,b.e[1].id);
 b.cursor[0]=1;put(b.e[1],78,17);
 assert.equal(next(s,b,0).to,b.e[0].id);
});
test('healthy healers hold their home line while tanks and damage move independently',()=>{
 const [s,b]=game();b.e[1].role='Support';
 const y=b.a[2].y;let distinct=false;
 for(let i=0;i<26&&!b.done;i++){
  advanceBattle(s,b,100);
  assert.ok(b.a[2].y>=59&&b.e[1].y<=41);
  distinct ||= Math.abs(b.a[0].y-b.a[2].y)>15 && Math.abs(b.a[1].x-b.a[0].x)>9;
 }
 assert.ok(Math.abs(y-b.a[2].y)<18&&distinct);
});
test('a flanker that gets around the first line hits the rear instead',()=>{
 const [s,b]=game();b.a[1].name='Eclipse';b.a[1].klass='Assassin';b.cursor[0]=1;b.e[1].role='Support';
 put(b.a[1],38,25);put(b.e[0],44,34);put(b.e[1],43,20);
 const a=next(s,b,0);assert.equal(a.kind,'ambush');assert.equal(a.to,b.e[1].id);assert.ok(a.range<=MELEE_RANGE);
});
test('full labels and health fixtures never overlap, even across matches and corners',async()=>{
 const {overlaps}=await import('../spatial.mjs');
 let tested=0;
 for(let seed=0;seed<36;seed++){
  let x=seed+17;const rng=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
  const s=newSave();openPacks(s,3,true,()=>0);s.cleared=4;
  const b=createBattle(s,seed%5===4?null:seed%5,rng);
  while(!b.done){
   advanceBattle(s,b,32);const live=[...b.a,...b.e];
   for(const [i,f] of live.entries()){
    assert.ok(f.x>=12&&f.x<=88&&f.y>=13&&f.y<=86);
    for(const e of live.slice(i+1))assert.ok(!overlaps(f,e),JSON.stringify([f.name,e.name,b.timeMs]));
    for(const at of [[0,0],[100,0],[0,100],[100,100]])assert.ok(live.filter(e=>Math.abs(e.x-at[0])<26&&Math.abs(e.y-at[1])<26).length<=1);
   }
   tested++;
  }
 }
 assert.ok(tested>10000);
});
test('all nine classes have distinct kits; blessings and shields have range',async()=>{
 const {CLASS,classOf}=await import('../classes.mjs');
 assert.equal(new Set(N.map(([name])=>classOf({name}))).size,9);
 assert.equal(new Set(Object.values(CLASS).map(x=>x[2])).size,9);
 const [s,b]=game();b.a[2].klass='Priestess';b.cursor[0]=2;
 put(b.a[2],50,79);put(b.a[1],50,52);put(b.a[0],22,74);
 const mark=next(s,b,0);assert.equal(mark.kind,'bless');assert.equal(mark.to,b.a[1].id);
 b.cursor[0]=1;put(b.e[0],50,30);b.a[1].cur=45;
 next(s,b,0);assert.equal(b.actions.some(e=>e.kind==='blessing-heal'&&e.to===b.a[1].id),true);
 const [s2,c]=game();c.a[0].klass='Paladin';put(c.a[0],23,65);put(c.a[1],48,68);c.a[1].cur=40;
 const ward=next(s2,c,0);assert.equal(ward.kind,'shield');assert.ok(c.a[1].ward>0&&ward.range<=29);
});
test('Cleric strike heals within its circle, Templar establishes an actual zone, Knight interrupts',()=>{
 const [s,b]=game();const cleric=b.a[2];cleric.klass='Cleric';b.cursor[0]=2;
 put(cleric,50,56);put(b.a[0],74,54);put(b.e[0],50,34);b.a[0].cur=54;
 next(s,b,0);assert.ok(b.actions.some(a=>a.kind==='cleric-heal'&&a.to===b.a[0].id&&a.range<=28));
 const [s2,c]=game();c.a[0].klass='Templar';
 put(c.a[0],50,55);put(c.a[1],74,56);put(c.e[0],50,32);
 assert.equal(next(s2,c,0).kind,'sanctuary');assert.equal(c.zones[0].radius,26);
 const [s3,q]=game();q.a[1].klass='Knight';q.cursor[0]=1;
 put(q.a[1],30,58);put(q.e[1],30,36);q.e[1].role='Damage';put(q.e[0],75,30);
 assert.equal(next(s3,q,0).kind,'charge');assert.ok(q.e[1].staggerUntil>q.timeMs);
});
test('Warrior damage grows with repeated hits and a fallen Fate stays exactly where it died',()=>{
 const [s,b]=game();const f=b.a[1];b.cursor[0]=1;
 put(f,50,56);put(b.e[0],50,34);b.e[0].hp=b.e[0].cur=210;
 const first=next(s,b,0);b.cursor[0]=1;const second=next(s,b,0);
 assert.ok(second.amount>first.amount);
 b.e[0].cur=0;const point=[b.e[0].x,b.e[0].y];for(let i=0;i<16;i++)advanceBattle(s,b,32);
 assert.deepEqual([b.e[0].x,b.e[0].y],point);
});
test('mobile fighters take sustained paths without frame-to-frame reversals',()=>{
 let moved=0,checked=0;const degrees=(a,b)=>Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)));
 for(let k=0;k<10;k++){
  const s=newSave();openPacks(s,3,true,()=>0);s.cleared=4;
  const b=createBattle(s,k%4,()=>k/10);const track=new Map();
  for(let tick=0;tick<350&&!b.done;tick++){
   for(const f of [...b.a,...b.e])track.set(f.id,{...track.get(f.id),x:f.x,y:f.y});
   advanceBattle(s,b,32);
   for(const f of [...b.a,...b.e]){
    if(!f.cur)continue;
    const prev=track.get(f.id),dx=f.x-prev.x,dy=f.y-prev.y,dist=Math.hypot(dx,dy);
    const angle=Math.atan2(dy,dx);
    if(dist>.06){
     moved++;if(prev.moving&&!prev.edge&&f.x>12.8&&f.x<87.2&&f.y>13.8&&f.y<85.2){
      checked++;assert.ok(degrees(prev.angle,angle)<.28,[prev.angle,angle,b.timeMs]);
     }
    }
    Object.assign(prev,{moving:dist>.06,angle,edge:f.x<12.8||f.x>87.2||f.y<13.8||f.y>85.2});
   }
  }
 }
 assert.ok(moved>5300&&checked>4600,{moved,checked});
});
test('a healer cannot cast behind herself, then visibly turns and heals',()=>{
 const [s,b]=game(),a=b.a[2],patient=b.a[0];b.cursor[0]=2;
 put(a,50,46);put(patient,50,79);patient.cur=20;
 const original=a.facing;advanceBattle(s,b,1);
 assert.ok(Math.abs(a.facing-original)<=TURN_SPEED*.001+1e-10);
 assert.ok(!b.actions.some(x=>x.kind==='heal'&&x.from===a.id));
 faceUnits(b,1000);b.turn=0;b.cursor[0]=2;advanceBattle(s,b,1);
 assert.ok(b.actions.some(x=>x.kind==='heal'&&x.from===a.id&&x.to===patient.id&&x.facingError<=FACE_TOLERANCE));
});
test('a fighter takes the short way around the angle boundary',()=>{
 const [s,b]=game(),a=b.a[1];put(a,70,60);put(b.e[0],40,59);put(b.e[1],12,83);
 a.facing=Math.PI-.035;const old=a.facing;faceUnits(b,32);
 assert.ok(a.facing>Math.PI&&a.facing-old<=TURN_SPEED*.032+1e-10,[a.facing,old]);
});
test('healthy backliners use Ward Bolt within range rather than waiting idle',()=>{
 for(const klass of ['Healer','Priestess']){
  const [s,b]=game();const f=b.a[2];f.klass=klass;
  if(klass==='Priestess')f.readyAt=10000;
  put(f,45,76);put(b.e[0],45,34);put(b.e[1],12,20);b.timeMs=3400;b.cursor[0]=2;
  const a=next(s,b,0);assert.equal(a.kind,'ward');assert.equal(a.from,f.id);
  assert.ok(a.range>MELEE_RANGE&&a.range<=RADIUS.ward&&a.amount>0&&a.facingError<=FACE_TOLERANCE);
 }
});
test('a blocked Cleric can cast Sacred Word or heal, but stays melee-first',()=>{
 const [s,b]=game();const f=b.a[2];f.klass='Cleric';put(f,72,60);put(b.e[0],72,32);put(b.e[1],12,30);
 put(b.a[1],72,80);b.timeMs=3400;b.cursor[0]=2;
 let a=next(s,b,0);assert.equal(a.kind,'word');assert.equal(a.from,f.id);assert.ok(a.range<=RADIUS.word);
 b.a[1].cur=22;b.timeMs+=2800;b.cursor[0]=2;
 a=next(s,b,0);assert.equal(a.kind,'absolve');assert.equal(a.to,b.a[1].id);
 put(b.e[0],72,38);b.timeMs+=2800;b.cursor[0]=2;
 a=next(s,b,0);assert.equal(a.from,f.id);assert.equal(a.kind,'hit');
});
test('every named Fate contributes in a representative field battle',async()=>{
 const {catalogFates}=await import('../engine.mjs');
 const cards=catalogFates();
 for(let i=0;i<cards.length;i++){
  const s=newSave();
  s.owned=[cards[i],cards[(i+6)%32],cards[(i+7)%32]].map((f,j)=>({...f,id:j+1}));s.team=[1,2,3];
  const b=createBattle(s,0,()=>.37);let contributed=false;
  while(!b.done){advanceBattle(s,b,100);
   contributed ||= b.actions.some(a=>a.from===1||a.kind==='guard'&&a.to===1);
  }
  assert.ok(contributed,cards[i].name);
 }
});
test('each fighter refills its ring on its action and drains independently',()=>{
 const [s,b]=game();const [tank,warrior,healer]=b.a,[opp1,opp2]=b.e;
 put(tank,30,56);put(warrior,72,56);put(healer,51,82);put(opp1,30,35);put(opp2,72,35);
 opp1.hp=opp1.cur=750;opp2.hp=opp2.cur=750;
 [opp1,opp2].forEach(f=>f.nextActAt=10000);
 faceUnits(b,1000);advanceBattle(s,b,1);
 assert.ok(b.actions.some(x=>x.from===tank.id)&&b.actions.some(x=>x.from===warrior.id),'both charged units can act at the same time');
 assert.equal(actionCooldown(tank,b.timeMs),1);assert.equal(actionCooldown(warrior,b.timeMs),1);
 assert.notEqual(warrior.nextActAt,tank.nextActAt);
 const until=warrior.nextActAt;
 assert.ok(actionCooldown(warrior,b.timeMs+120)<1);
 advanceBattle(s,b,850);assert.ok(!b.actions.some(a=>a.from===warrior.id));
 assert.equal(actionCooldown(warrior,until),0);
 b.timeMs=until;put(warrior,72,56);put(opp2,72,35);faceUnits(b,1000);advanceBattle(s,b,1);
 assert.ok(b.actions.some(a=>a.from===warrior.id));assert.equal(actionCooldown(warrior,b.timeMs),1);
 warrior.cur=0;assert.equal(actionCooldown(warrior,b.timeMs),0);
});
test('all classes have distinct fixed rhythms and aligned fates act at the deadline',()=>{
 assert.equal(Object.keys(CLASS_COOLDOWN_MS).length,9);
 assert.equal(new Set(Object.values(CLASS_COOLDOWN_MS)).size,9);
 const [s,b]=game(),[tank,assassin,healer]=b.a,[opp1,opp2]=b.e;
 put(tank,30,56);put(assassin,72,56);put(healer,51,82);put(opp1,30,35);put(opp2,72,35);
 opp1.hp=opp1.cur=750;opp2.hp=opp2.cur=750;
 for(const f of [assassin,healer,opp1,opp2])f.nextActAt=1e6;
 tank.temper=.24;tank.nextActAt=23;
 faceUnits(b,1000);advanceBattle(s,b,22);assert.equal(b.actions.length,0);
 advanceBattle(s,b,19);const a=b.actions.find(x=>x.from===tank.id);
 assert.equal(a.at,23);
 assert.equal(tank.nextActAt-a.at,CLASS_COOLDOWN_MS.Guardian);
 tank.temper=.94;tank.staggerUntil=2000;tank.staggerAt=41;
 b.timeMs=1989;put(tank,30,56);put(opp1,30,35);faceUnits(b,1000);
 advanceBattle(s,b,20);const after=b.actions.find(x=>x.from===tank.id);
 assert.equal(after.at,2000);
 assert.equal(tank.nextActAt-after.at,CLASS_COOLDOWN_MS.Guardian);
});
test('an assassin ready at the deadline uses a faced target when her preferred healer is behind',()=>{
 const [s,b]=game(),actor=b.a[1],[guard,healer]=b.e;
 actor.name='Mercenary';actor.role='Flanker';actor.klass='Assassin';actor.facing=0;actor.nextActAt=12;
 healer.name='Ivory';healer.role='Support';
 put(actor,50,55);put(guard,71,55);put(healer,29,55);
 for(const f of [...b.a,...b.e])if(f!==actor)f.nextActAt=1e6;
 advanceBattle(s,b,32);const a=b.actions.find(a=>a.from===actor.id);
 assert.equal(a.at,12);assert.equal(a.to,guard.id);
 assert.equal(actor.nextActAt-a.at,CLASS_COOLDOWN_MS.Assassin);
});
