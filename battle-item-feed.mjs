// Item activations are separate from ordinary combat numbers and damage rules.
const uses={
 twin:['magic-twin-chalice','Created a twin'],
 'supply-backpack':['supply-backpack','Granted starting bonus health','crew'],
 vow:['kept-promise-ring','Stats increased'],
 flowers:['yellow-funeral-flowers','Created a healing circle'],
 banner:['white-war-banner','Boosted allies'],
 mask:['bloodied-iron-mask','Gained bonus damage'],
 cloak:['tattered-black-cloak','Turned invisible'],
 'ritual-shield':['ritual-shield-scroll','Shielded the team'],
 barbs:['barbed-silver-jewelry','Prepared damage reflection'],
 reflect:['barbed-silver-jewelry','Reflected a hit'],
 'crossbow-launch':['templar-crossbow','Fired a ranged attack'],
 'shield-spike':['shield-spike','Deployed a protection field','crew'],
 'medkit-heal':['medkit','Restored health','crew'],
 'handgun-launch':['relic-handgun','Fired a bonus shot','crew']
};
const titles={
 'magic-twin-chalice':'Magic Twin Chalice','supply-backpack':'Supply Backpack','kept-promise-ring':'Kept Promise Ring',
 'yellow-funeral-flowers':'Yellow Funeral Flowers','white-war-banner':'White War Banner','bloodied-iron-mask':'Bloodied Iron Mask',
 'tattered-black-cloak':'Tattered Black Cloak','ritual-shield-scroll':'Ritual Shield Scroll','barbed-silver-jewelry':'Barbed Silver Jewelry',
 'templar-crossbow':'Templar Crossbow','shield-spike':'Shield Spike',medkit:'Medkit','relic-handgun':'Relic Handgun'
};
export function captureItemUses(b,events){
 const units=new Map([...b.a,...b.e].map(f=>[f.id,f]));
 for(const event of events){
  const use=Object.hasOwn(uses,event.kind)?uses[event.kind]:null;
  const actor=units.get(event.itemOwner??event.from);
  if(!use||!actor)continue;
  const [slug,effect,crew]=use,key=actor.id+':'+event.kind;
  const list=b.itemNotices??=[];
  // One notice for a team-wide application; retain a short readable history.
  if(list.some(n=>n.key===key&&event.at-n.at<650))continue;
  list.unshift({id:(b.itemNoticeSequence??0)+1,key,at:event.at,actor:actor.id,actorName:actor.name,title:titles[slug],effect,art:(crew?'charter-fates/':'items/')+slug+'.webp'});
  b.itemNoticeSequence=list[0].id;
  if(list.length>3)list.pop();
 }
}
