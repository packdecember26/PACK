import test from 'node:test';
import assert from 'node:assert/strict';
import {N,newSave,openPacks,createBattle,advanceBattle,team,squadSlots,CHARTER} from '../engine.mjs';
import {arenaPortrait,arenaMarkup} from '../arena.mjs';
import {fateArt} from '../fate-art.mjs';
import {ROSTER,byFateName,rarityPools} from '../roster.mjs';
import {existsSync} from 'node:fs';
import {actionCooldown,CLASS_COOLDOWN_MS,MELEE_RANGE,MEND_RANGE,RADIUS,FACE_TOLERANCE,TURN_SPEED,faceUnits,CLASS_EFFECTS,preferredTarget,startSpatial} from '../spatial.mjs';
// Spatial mechanics are exercised with a synthetic Battle-only patrol.
function testPatrol(s,index,rng=Math.random){
 const slots=squadSlots(s);
 const a=team(s).map(f=>({...f,cur:f.hp,startSlot:slots.indexOf(f.id)}));
 const e=CHARTER[index].enemy.map(([name,symbol,role,hp,atk,heal=0,r=0],i)=>({id:-(i+1),name,symbol,role,hp,cur:hp,atk,heal,r,lv:1}));
 return startSpatial({a,e,stage:null,galaxy:null,name:'Test patrol',done:false,log:''},rng);
}
function game(){const s=newSave();openPacks(s,3,true,()=>0);return [s,testPatrol(s,0)];}
function next(s,b,side){
 const party=side?b.e:b.a,actor=party[b.cursor[side]];
 const others=[...b.a,...b.e].filter(f=>f!==actor),old=others.map(f=>f.nextActAt);
 others.forEach(f=>f.nextActAt=Infinity);
 b.timeMs=Math.max(b.timeMs,actor.nextActAt);faceUnits(b,1000);b.turn=side;advanceBattle(s,b,1);
 others.forEach((f,i)=>f.nextActAt=old[i]);
 return b.actions.find(a=>a.from===actor.id&&!a.secondary);
}
const put=(f,x,y)=>Object.assign(f,{x,y});
test('all 59 catalog Fates reuse their own existing portraits inside the arena',()=>{
 assert.equal(new Set(ROSTER.map(f=>f[1])).size,59);
 assert.deepEqual(rarityPools.slice(0,4).map(x=>x.length),[9,9,5,9]);
 for(const [name,slug] of ROSTER){assert.ok(existsSync(new URL('../assets/fates/'+slug+'.webp',import.meta.url)));assert.match(fateArt(name),/^<svg/);assert.ok(byFateName.has(name));assert.ok(arenaPortrait({name}).includes('/'+slug+'.webp'));}
});
test('positions change before melee, and independently timed strikes stay in range',()=>{
 const [s,b]=game();const y=b.a[0].y;
 advanceBattle(s,b,250);assert.notEqual(b.a[0].y,y);assert.equal(b.actions.length,0);
 const log=[];
 for(let i=0;i<140&&!b.done;i++){advanceBattle(s,b,100);log.push(...b.actions);}
 assert.ok(log.length>8);assert.ok(b.done);
 const actedAt=new Map(),primary=log.filter(a=>!a.secondary&&!['ward','word','crossbow','projectile-miss'].includes(a.kind));
 assert.ok(primary.some((a,i)=>i>0&&a.at-primary[i-1].at<500),'the old shared action limit is gone');
 for(const a of primary){assert.ok(a.at-(actedAt.get(a.from)??-Infinity)>=1190);actedAt.set(a.from,a.at);}
 assert.ok(primary.every(a=>a.range<=(a.radius??MELEE_RANGE)+1e-8));
 assert.ok(primary.every(a=>a.facingError<=FACE_TOLERANCE+1e-8));
});

test('the Healer patches two teammates in range and only attacks as the last survivor',()=>{
 const [s,b]=game(),h=b.a[2],first=b.a[0],other=b.a[1];
 put(h,50,56);put(first,50,83);put(other,72,59);
 first.cur=30;other.cur=50;b.cursor[0]=2;
 const a=next(s,b,0),echo=b.actions.find(x=>x.kind==='heal-echo');
 assert.equal(a.kind,'heal');assert.equal(a.to,first.id);assert.equal(a.amount,25);
 assert.ok(a.range>MELEE_RANGE&&a.range<=MEND_RANGE);
 assert.equal(echo.to,other.id);assert.equal(echo.amount,25);assert.equal(echo.at,a.at);
 assert.equal(b.count,1);
 first.cur=first.hp;other.cur=other.hp;b.cursor[0]=2;put(b.e[0],50,24);
 assert.equal(next(s,b,0),undefined);
 first.cur=0;other.cur=0;b.cursor[0]=2;
 assert.equal(next(s,b,0).kind,'ward-launch');
});
test('Guardian coverage starts with a damaging hit and redirects allied damage once',()=>{
 const [s,b]=game(),[g,v,healer]=b.a,[enemy,attacker]=b.e;
 put(g,50,56);put(v,72,57);put(healer,25,78);put(enemy,50,34);put(attacker,72,35);
 Object.assign(attacker,{klass:'Assassin',role:'Damage'});v.cur=30;
 assert.equal(next(s,b,0).kind,'hit');assert.equal(b.zones[0].kind,'cover');
 b.cursor[1]=1;
 const hp=g.cur,before=v.cur,a=next(s,b,1),redirect=b.actions.find(x=>x.kind==='redirect');
 assert.equal(a.to,v.id);assert.equal(a.redirected,true);assert.equal(v.cur,before);
 assert.equal(redirect.recipient,g.id);assert.ok(g.cur<hp);
 b.zones=[];b.cursor[1]=1;
 assert.ok(next(s,b,1).amount>0);assert.ok(v.cur<before);
});
test('Guardian takes progressively less damage from multiple enemies focusing her',()=>{
 function damage(alsoTargetsGuardian){
  const [s,b]=game(),[g,v,h]=b.a,[a,second]=b.e;
  put(g,50,57);put(v,74,60);put(h,20,78);put(a,50,36);put(second,75,37);
  g.hp=g.cur=240;Object.assign(a,{klass:'Warrior',atk:50});
  Object.assign(second,{klass:alsoTargetsGuardian?'Warrior':'Assassin'});
  v.cur=10;h.cur=h.hp;
  const shot=next(s,b,1);assert.equal(shot.to,g.id);
  return shot.amount;
 }
 assert.equal(damage(false),45);
 assert.equal(damage(true),40);
});
test('Tanks prioritize other Tanks even with a closer damage opponent',()=>{
 const [s,b]=game();put(b.a[0],50,52);put(b.e[0],50,42);put(b.e[1],46,51);
 const a=next(s,b,0);assert.equal(a.to,b.e[0].id);
});

test('Warrior prioritizes the strongest opponent rather than the nearest or weakest',()=>{
 const [s,b]=game(),w=b.a[1],[strong,weak]=b.e;
 b.cursor[0]=1;put(w,50,54);put(strong,50,32);put(weak,69,54);
 Object.assign(strong,{hp:120,cur:28,atk:33});Object.assign(weak,{hp:45,cur:16,atk:12});
 assert.equal(preferredTarget(w,b.e,b,b.a),strong);
 assert.equal(next(s,b,0).to,strong.id);
 assert.equal(strong.cur,0);
 assert.equal(preferredTarget(w,[weak],b,b.a),weak);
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

test('Assassin chooses least remaining HP and only gets the bonus from behind',()=>{
 function swing(facing){
  const [s,b]=game(),f=b.a[1],[strong,weak]=b.e;
  Object.assign(f,{klass:'Assassin',role:'Damage'});b.cursor[0]=1;
  put(f,70,50);put(strong,22,26);put(weak,50,50);
  Object.assign(weak,{klass:'Healer',facing,cur:65,hp:120});
  Object.assign(strong,{cur:86,hp:86});
  assert.equal(preferredTarget(f,b.e,b,b.a),weak);
  const a=next(s,b,0);assert.equal(a.to,weak.id);return a;
 }
 const front=swing(0),rear=swing(Math.PI);
 assert.equal(front.kind,'hit');assert.equal(rear.kind,'backstab');
 assert.equal(rear.amount,Math.round(front.amount*(1+CLASS_EFFECTS.assassinBack)));
});
test('living labels and health fixtures never overlap, even across matches and corners',async()=>{
 const {overlaps}=await import('../spatial.mjs');
 let tested=0;
 for(let seed=0;seed<36;seed++){
  let x=seed+17;const rng=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
  const s=newSave();openPacks(s,3,true,()=>0);s.cleared=4;
  const b=seed%5===4?createBattle(s,null,rng):testPatrol(s,seed%5,rng);
  while(!b.done){
   advanceBattle(s,b,32);const live=[...b.a,...b.e].filter(f=>f.cur>0);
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

test('Priestess damages and heals together, then boosts exactly the recipients next attack',async()=>{
 const {CLASS,classOf}=await import('../classes.mjs');
 assert.equal(new Set(N.map(([name])=>classOf({name}))).size,9);
 assert.equal(new Set(Object.values(CLASS).map(x=>x[2])).size,9);
 const [s,b]=game(),p=b.a[2],w=b.a[1],enemy=b.e[0];p.klass='Priestess';b.cursor[0]=2;
 put(p,50,76);put(w,28,60);put(b.a[0],74,62);put(enemy,50,32);
 Object.assign(enemy,{klass:'Warrior',hp:150,cur:150,atk:30});w.cur=35;
 const strike=next(s,b,0),assist=b.actions.find(a=>a.kind==='priestess-heal');
 assert.equal(strike.kind,'ward-launch');assert.equal(assist.to,w.id);
 assert.equal(assist.at,strike.at);assert.ok(assist.amount>0);
 assert.equal(w.blessing,CLASS_EFFECTS.priestessBonus);
 b.cursor[0]=1;put(w,50,54);
 const first=next(s,b,0);assert.equal(first.to,enemy.id);
 assert.equal(first.amount,Math.round(w.atk*(1+CLASS_EFFECTS.priestessBonus)));
 assert.equal(w.blessing,0);
});
test('Cleric hits and heals one teammate, herself, and every injured ally in her circle',()=>{
 const [s,b]=game(),[a,c,f]=b.a;f.klass='Cleric';b.cursor[0]=2;
 put(f,50,56);put(a,29,56);put(c,70,74);put(b.e[0],50,34);put(b.e[1],20,20);
 a.cur=40;c.cur=45;f.cur=65;
 const hit=next(s,b,0),direct=b.actions.find(x=>x.kind==='cleric-aid');
 assert.equal(hit.kind,'hit');assert.equal(direct.to,a.id);
 assert.equal(direct.at,hit.at);
 const circle=b.actions.filter(x=>x.kind==='cleric-heal');
 assert.deepEqual(circle.map(x=>x.to).sort(),[a.id,c.id,f.id].sort());
 assert.ok(circle.every(x=>x.amount>0&&x.range<=RADIUS.cleric));
});
test('Paladin grants armor and a little healing to allies when she attacks',()=>{
 const [s,b]=game(),[p,a,h]=b.a;p.klass='Paladin';
 put(p,50,56);put(a,72,57);put(h,30,61);put(b.e[0],50,34);
 a.cur=35;h.cur=35;
 assert.equal(next(s,b,0).kind,'hit');
 assert.ok(a.ward>0&&h.ward>0&&a.cur>35&&h.cur>35);
 assert.equal(b.actions.filter(x=>x.kind==='shield').length,2);
 assert.equal(b.actions.filter(x=>x.kind==='paladin-heal').length,2);
});
test('Templar weakens enemy damage output and armor inside her post-hit circle',()=>{
 const [s,b]=game(),f=b.a[0],[enemy]=b.e;f.klass='Templar';
 put(f,50,56);put(b.a[1],78,60);put(b.a[2],24,75);put(enemy,50,34);put(b.e[1],77,28);
 Object.assign(enemy,{klass:'Warrior',role:'Damage',hp:240,cur:240,atk:20});f.hp=f.cur=240;
 assert.equal(next(s,b,0).kind,'hit');assert.equal(b.zones[0].kind,'weaken');
 assert.equal(b.zones[0].radius,RADIUS.weaken);
 b.cursor[1]=0;const shot=next(s,b,1);assert.equal(shot.to,f.id);assert.equal(shot.amount,Math.round(20*(1-CLASS_EFFECTS.templarDamage)));
 enemy.ward=20;b.cursor[0]=0;const second=next(s,b,0);
 assert.equal(second.absorbed,13);assert.ok(second.amount>0);
});
test('Knight sacrifices her own attack to cancel the next action of the enemy targeting her Healer',()=>{
 const [s,b]=game(),[g,k,h]=b.a,[other,threat]=b.e;
 Object.assign(k,{klass:'Knight'});Object.assign(threat,{klass:'Assassin',role:'Damage'});
 Object.assign(other,{klass:'Warrior'});h.cur=15;
 put(k,50,57);put(g,22,58);put(h,72,56);put(other,30,39);put(threat,61,38);
 assert.equal(preferredTarget(k,b.e,b,b.a),threat);
 b.cursor[0]=1;
 const hp=threat.cur,a=next(s,b,0);
 assert.equal(a.kind,'interrupt');assert.equal(a.to,threat.id);assert.equal(threat.cur,hp);
 assert.ok(k.nextActAt>b.timeMs);
 b.cursor[1]=1;put(threat,72,34);
 const missed=next(s,b,1);assert.equal(missed.kind,'interrupted');assert.equal(h.cur,15);
 assert.equal(threat.skipActionBy,null);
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
  const b=testPatrol(s,k%4,()=>k/10);const track=new Map();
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
 const [s,b]=game(),a=b.a[1];put(a,70,60);put(b.e[0],40,59);put(b.e[1],12,83);b.e[1].cur=0;
 a.facing=Math.PI-.035;const old=a.facing;faceUnits(b,32);
 assert.ok(a.facing>Math.PI&&a.facing-old<=TURN_SPEED*.032+1e-10,[a.facing,old]);
});

test('a blocked Cleric still attacks and heals together from short range',()=>{
 const [s,b]=game(),f=b.a[2];f.klass='Cleric';put(f,72,60);put(b.e[0],72,32);put(b.e[1],12,30);
 put(b.a[1],72,80);b.a[1].cur=30;b.timeMs=3400;b.cursor[0]=2;
 const a=next(s,b,0);assert.equal(a.kind,'word-launch');assert.equal(a.from,f.id);assert.ok(a.range<=RADIUS.word);
 assert.ok(b.actions.some(x=>x.kind==='cleric-aid'&&x.to===b.a[1].id));
});
test('every named Fate contributes in a suitable combat situation',async()=>{
 const {catalogFates}=await import('../engine.mjs');
 const cards=catalogFates();
 for(let i=0;i<cards.length;i++){
  const s=newSave();
  s.owned=[cards[i],cards[(i+6)%cards.length],cards[(i+7)%cards.length]].map((f,j)=>({...f,id:j+1}));s.team=[1,2,3];
  const b=testPatrol(s,0,()=>.37);put(b.a[0],50,54);put(b.e[0],50,33);put(b.a[1],72,55);put(b.a[2],27,54);b.a[1].cur=12;b.e[1].cur=0;
  assert.ok(next(s,b,0),cards[i].name);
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

test('Assassin stays ready while turning to her weakest target rather than striking the stronger one',()=>{
 const [s,b]=game(),actor=b.a[1],[guard,healer]=b.e;
 actor.name='Mercenary';actor.role='Flanker';actor.klass='Assassin';actor.facing=0;actor.nextActAt=12;
 healer.name='Ivory';healer.role='Support';healer.cur=25;
 put(actor,50,55);put(guard,71,55);put(healer,29,55);
 for(const f of [...b.a,...b.e])if(f!==actor)f.nextActAt=1e6;
 advanceBattle(s,b,32);assert.ok(!b.actions.some(a=>a.from===actor.id));
 assert.equal(actionCooldown(actor,b.timeMs),0);
 faceUnits(b,1000);advanceBattle(s,b,1);
 assert.ok(b.actions.some(a=>a.from===actor.id&&a.to===healer.id));
});

test('living units can move off fallen allies and enemies without moving the fallen badges',()=>{
 const [s,b]=game(),[walker,ally,other]=b.a,[enemy,liveOpponent]=b.e;
 put(walker,50,69);put(ally,50,69);put(enemy,50,69);put(liveOpponent,50,17);
 ally.cur=0;enemy.cur=0;other.cur=0;
 advanceBattle(s,b,280);
 assert.ok(walker.y<69);
 assert.deepEqual([ally.x,ally.y,enemy.x,enemy.y],[50,69,50,69]);
});
test('Warfighter fires four times per second against a target in range; other crew retain their cadence',()=>{
 for(const [crewRole,expected] of [['Warfighter',250],['Pilot',2400]]){
  const unit={id:10,name:'Crew',hp:9999,cur:9999,atk:2,klass:'Warrior',role:'Damage',crewRole};
  const target={id:20,name:'Target',hp:9999,cur:9999,atk:1,klass:'Warrior',role:'Damage'};
  const b=startSpatial({a:[unit],e:[target],stage:null,name:'Range test',done:false},()=>.5);
  Object.assign(unit,{x:50,y:70,facing:-Math.PI/2,nextActAt:0});
  Object.assign(target,{x:50,y:36,facing:Math.PI/2,nextActAt:Infinity});
  const times=[];
  for(let i=0;i<80;i++){
   advanceBattle(newSave(),b,37);
   times.push(...b.actions.filter(a=>a.from===unit.id&&a.kind==='crew-shot-launch').map(a=>a.at));
   if(times.length>=(crewRole==='Warfighter'?5:2))break;
  }
  assert.ok(times.length>=(crewRole==='Warfighter'?5:2));
  assert.deepEqual(times.slice(1).map((t,i)=>t-times[i]),times.slice(1).map(()=>expected));
  if(crewRole==='Warfighter')assert.equal(times[4]-times[0],1000);
 }
});

test('battle timer, accessible HP, and hit log round down without changing fractional damage',()=>{
 const s=newSave();
 const ally={id:1,name:'Greyblade',klass:'Warrior',role:'Damage',r:0,lv:1,hp:100,cur:100,atk:40,heal:0};
 const enemy={id:-1,name:'Opponent',klass:'Warrior',role:'Damage',r:0,lv:1,hp:9.8,cur:9.8,atk:4,heal:0};
 const b=startSpatial({a:[ally],e:[enemy],stage:null,galaxy:null,name:'Test',done:false,log:''},()=>.5);
 put(ally,50,58);put(enemy,50,42);b.timeMs=2700;
 const html=arenaMarkup(b);
 assert.match(html,/data-round>2s</);
 assert.match(html,/aria-label="Opponent health" aria-valuemax="9" aria-valuenow="9"/);
 b.cursor[0]=0;
 const hit=next(s,b,0);assert.ok(hit);assert.equal(hit.amount,9.8);
 assert.match(b.log,/for 9\.$/);
});
