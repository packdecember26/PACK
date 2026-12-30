// The server atomically takes a notice once. Defer display until the current
// account is idle and never show another account's receipt in this session.
export function createDeveloperRewardMonitor({account,canShow,claim,show,acceptReceipt=()=>{}}){
 let pending=null,inFlight=null;
 function flush(){
  if(!pending||pending.account!==account()||!canShow())return false;
  if(show(pending.receipt)===false)return false;
  pending=null;return true;
 }
 return {check(){
  const owner=account();
  if(!owner)return Promise.resolve(false);
  if(pending&&pending.account!==owner)pending=null;
  if(pending)return Promise.resolve(flush());
  if(inFlight||!canShow())return inFlight??Promise.resolve(false);
  inFlight=(async()=>{
   try{
    const receipt=await Promise.resolve().then(claim);
    if(owner!==account()||!Number.isSafeInteger(receipt?.gems)||receipt.gems<1)return false;
    pending={account:owner,receipt};acceptReceipt(receipt);
    return flush();
   }catch{return false;}
   finally{inFlight=null;}
  })();return inFlight;
 }};
}
