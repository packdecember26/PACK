export const ANONYMOUS_COMMANDER='Anonymous Commander';

// Use this projection before sending opponent-facing match data, never the raw save.
export function publicCommanderName(profile){
 if(profile?.anonymousCommander!==false)return ANONYMOUS_COMMANDER;
 return typeof profile.accountName==='string'&&profile.accountName.trim()?
  profile.accountName.trim().slice(0,80):ANONYMOUS_COMMANDER;
}
