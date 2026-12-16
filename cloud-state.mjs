const cleanName=name=>typeof name==='string'&&/^[A-Za-z][A-Za-z0-9_-]{2,19}$/.test(name)&&!['admin','pack','moderator','anonymous'].includes(name.toLowerCase());
export const validCommanderName=cleanName;
export const accountSaveKey=(guestKey,id)=>guestKey+':account:'+id;
export function decodeAccountSave(raw){
 try{const r=JSON.parse(raw);if(r?.state&&Number.isSafeInteger(r.revision)&&r.revision>=0)return r;}catch{}
 return null;
}
export function startupSave(remote,local,guest,fresh){
 if(!remote?.found)return {state:local?.state??guest??fresh,revision:0,dirty:true,conflict:null};
 const cloud={state:remote.state,revision:remote.revision};
 if(!local?.dirty)return {...cloud,dirty:false,conflict:null};
 if(local.revision===cloud.revision)return {...local,conflict:null};
 return {...local,conflict:cloud};
}
export function cloudError(error){
 const code=error?.code;
 if(code==='email_address_not_authorized'||code==='over_email_send_rate_limit'||code==='unexpected_failure')return 'PACK can’t send that confirmation email right now. No progress has been changed.';
 if(code==='23505')return 'That commander name is taken. Choose another.';
 if(code==='email_not_confirmed')return 'Confirm your email first, then sign in.';
 if(code==='invalid_credentials')return 'Email or password is incorrect.';
 if(code==='weak_password')return 'Choose a stronger password.';
 if(code==='22023')return 'That could not be saved. Check the details and try again.';
 return 'Couldn’t reach PACK online. Your browser progress is unchanged.';
}


export function compactPackSave(state){
 const out={...structuredClone(state),infiniteSaveVersion:1};
 // Combat values are derived from name, rarity, level and ascension on load.
 // Keep every actual card, copy ID, equipped slot, and extra persisted field.
 if(Array.isArray(out.owned))out.owned=out.owned.map(({hp,atk,heal,symbol,role,klass,...card})=>card);
 return out;
}
export const isPackSaveSizeError=error=>/PACK save exceeds/i.test(error?.message??'')||error?.status===413;
