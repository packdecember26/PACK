export const PACK_RELEASE='0.1.223';
export function releaseIsNewer(remote,local=PACK_RELEASE){
 if(!/^\d+\.\d+\.\d+$/.test(remote??'')||!/^\d+\.\d+\.\d+$/.test(local??''))return false;
 const a=remote.split('.').map(Number),b=local.split('.').map(Number);
 for(let i=0;i<3;i++)if(a[i]!==b[i])return a[i]>b[i];
 return false;
}
export function createReleaseMonitor({fetcher=fetch,base=location.href,onRequired,now=Date.now}={}){
 let checking=null,required=false;
 return {required:()=>required,check(){
  if(required)return Promise.resolve(true);
  if(checking)return checking;
  const url=new URL('./release.json',base);url.searchParams.set('t',String(now()));
  checking=(async()=>{
   try{
    const response=await fetcher(url,{cache:'no-store',signal:AbortSignal.timeout(7000)});
    if(!response.ok)return false;
    const manifest=await response.json();
    if(releaseIsNewer(manifest.minimum)){required=true;onRequired?.(manifest.minimum);}
    return required;
   }catch{return false;}finally{checking=null;}
  })();return checking;
 }};
}
