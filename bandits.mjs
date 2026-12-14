import {CHARTER_ENEMIES} from './charter-enemies.mjs?v=0.0.95';
const specialties=[
 ['Bulkhead Drill','The whole expedition crew gains 8% maximum health.',{}, {health:8}],
 ['Wreck Reclaim','Earn 14% more Units on voyages.',{salvage:14}],
 ['Aerial Survey','Find side objectives 8 percentage points more often.',{sideChance:8}],
 ['Brace Position','The expedition crew takes 6% less damage.',{}, {armor:6}],
 ['Cable Shortcut','Travel 12% faster between expedition stops.',{navigation:12}],
 ['Field Records','Earn 15% more XP on voyages.',{survey:15}],
 ['Quiet Approach','Travel 7% faster and gain 4 percentage points to find side objectives.',{navigation:7, sideChance:4}],
 ['Spare Storage','Adds one cargo slot to the ship.',{}, {cargo:1}],
 ['Long Signal','Raises additional side objective scan chance by 9 percentage points.',{recon:9}],
 ['Red Line','The whole expedition crew hits 8% harder.',{}, {attack:8}],
 ['Outlaw Routes','Earn 16% more Units from side objectives.',{sideSalvage:16}],
 ['Flight Sweep','Find side objectives 5 percentage points more often and travel 6% faster.',{sideChance:5,navigation:6}],
 ['Crash Rig','Mechanical failure chance drops from 10% to 8%.',{}, {reliability:2}],
 ['Burning Trail','Travel 9% faster and earn 8% more XP on voyages.',{navigation:9,survey:8}],
 ['Salvage Hymn','Earn 9% more Units and 9% more XP on voyages.',{salvage:9,survey:9}],
 ['Crystal Guard','The crew gains 5% maximum health and takes 4% less damage.',{}, {health:5,armor:4}],
 ['Intercept','The crew hits 5% harder and earns 10% more Units from side objectives.',{sideSalvage:10},{attack:5}],
 ['Ash Calibration','Gain 6 percentage points to find side objectives and earn 7% more XP.',{sideChance:6,survey:7}]
];
export const BANDITS=Object.freeze(CHARTER_ENEMIES.map((enemy,i)=>{
 const [ability,description,stats,aura={}]=specialties[i];
 const key='bandit-'+enemy.name.toLowerCase().replace(/ /g,'-');
 return Object.freeze({...enemy,key,bandit:true,kind:'crew',role:'Bandit',rarity:'Uncommon',icon:'◇',ability,description,stats,aura,
  base:enemy.role==='Tank'?{health:180,attack:16,defense:34}:enemy.role==='Support'?{health:130,attack:14,defense:24}:{health:146,attack:19,defense:27}});
}));
export const banditByKey=new Map(BANDITS.map(c=>[c.key,c]));
export const banditByName=new Map(BANDITS.map(c=>[c.name,c]));
export const banditByPortrait=new Map(BANDITS.map(c=>[c.atlas+':'+c.tile,c]));
export const BANDIT_CHANCE=.01, BANDIT_ELIMINATION=Object.freeze({units:240,xp:45});
