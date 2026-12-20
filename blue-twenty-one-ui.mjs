import {blueHandTotal,BLUE_RANKS} from './blue-twenty-one.mjs?v=0.1.210';
const rankSet=new Set(BLUE_RANKS);
const units=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const format=n=>units(n).toLocaleString('en-US');
const ranks=a=>Array.isArray(a)?a.map(String).filter(r=>rankSet.has(r)):[];
const card=(rank,hidden=false)=>hidden?'<span class="blue21-card blue21-back" aria-label="Hidden card"></span>':'<span class="blue21-card">'+rank+'</span>';
export function mountBlueTwentyOne(host,{getState,getBalance,getMaxStake=getBalance,onDeal,onHit,onStand,onFold,onDone}={}){
 const control=new AbortController(),opts={signal:control.signal};
 let busy=false,closed=false,error='',rawStake='',done=false;
 const read=()=>getState?.()??{stage:'offer'};
 const balance=()=>units(getBalance?.()),max=()=>units(getMaxStake?.());
 const parse=raw=>/^\d+$/.test(raw.trim())?Number(raw.trim()):NaN;
 function paint(focus){
  const state=read(),stage=state.stage,playing=stage==='playing',settled=stage==='settled';
  const dealer=ranks(state.dealer),player=ranks(state.player),stake=units(state.stake),outcome=state.outcome;
  const folded=state.folded===true;
  const title=folded?'Folded':outcome==='win'?'You win':outcome==='loss'?'Dealer wins':'Push';
  const returned=Number.isSafeInteger(state.returned)?units(state.returned):outcome==='win'?stake*2:outcome==='push'&&!folded?stake:0;
  const net=returned-stake;
  const result=folded?(stake?'Your stake was forfeited.':'No stake was placed.'):outcome==='win'?'You beat the dealer.':outcome==='loss'?'The dealer took the hand.':'Your stake was returned.';
  const receipt='<div class="blue21-result '+(outcome==='win'?'is-win':folded?'is-fold':'')+'" role="status"><small>Table receipt</small><b>'+title+'</b><span>'+result+'</span><dl>'+
   '<div><dt>Staked</dt><dd>'+format(stake)+' Units</dd></div><div><dt>Returned</dt><dd>'+format(returned)+' Units</dd></div><div><dt>Net</dt><dd>'+(net?(net>0?'+':'−'):'')+format(Math.abs(net))+' Units</dd></div></dl></div>';
  const held=playing?'<span>Stake: '+format(stake)+' Units</span>':'';
  const hall=playing?'<div class="blue21-felt"><section aria-label="Dealer hand"><h3>Dealer <small>'+(settled?blueHandTotal(dealer):dealer.length?blueHandTotal(dealer.slice(0,1))+' shown':'')+'</small></h3><div class="blue21-hand">'+dealer.map((r,i)=>card(r,playing&&i!==0)).join('')+'</div></section><section aria-label="Your hand"><h3>You <small>'+blueHandTotal(player)+'</small></h3><div class="blue21-hand">'+player.map(r=>card(r)).join('')+'</div></section></div>':'';
  host.innerHTML='<section class="blue21"><header><div><small>CHARTER / BLUE’S TABLE</small><h2 id="blue21-title">Twenty-One</h2></div>'+(stage==='offer'?'<span class="blue21-card blue21-back blue21-deck" aria-hidden="true"></span>':'')+'</header><div class="blue21-balance"><span>Balance: <b>'+format(balance())+' Units</b></span>'+held+'</div>'+hall+
   (playing?'<div class="blue21-actions"><button type="button" data-blue21="hit">Hit</button><button type="button" data-blue21="stand">Stand</button><button type="button" class="blue21-fold" data-blue21="fold">Fold · Forfeit '+format(stake)+' Units</button></div>':settled?receipt+'<button type="button" data-blue21="done">Continue</button>':
    '<p>One hand. Beat the dealer without going over 21. A win pays double; a tie returns your stake.</p><form class="blue21-stake"><label for="blue21-units">Stake (in-game Units)</label><div class="blue21-entry"><input id="blue21-units" type="text" inputmode="numeric" pattern="[0-9]+" maxlength="16" autocomplete="off" required><button type="button" data-blue21="max">Max</button></div><button type="submit" data-blue21="deal">Deal one hand</button></form><button type="button" class="blue21-fold" data-blue21="fold">Fold · No stake</button>')+
   '<p class="blue21-error" role="alert"></p></section>';
  const input=host.querySelector('input');if(input)input.value=rawStake;
  host.querySelector('.blue21-error').textContent=error;
  if(focus)host.querySelector('[data-blue21="'+focus+'"]')?.focus({preventScroll:true});
 }
 async function action(fn,arg,next){
  if(closed||busy||done||typeof fn!=='function')return;
  busy=true;error='';const prior=read().stage;
  host.querySelectorAll('button,input').forEach(n=>{n.disabled=true;});
  try{if(await fn(arg)===false)error='That action could not be completed. Try again.';}
  catch{error='That action could not be completed. Try again.';}
  finally{busy=false;if(!closed){const stage=read().stage;paint(stage==='settled'?'done':stage==='playing'?(prior==='offer'?'hit':next):'deal');}}
 }
 host.addEventListener('input',e=>{if(e.target.id==='blue21-units')rawStake=e.target.value;},opts);
 host.addEventListener('submit',e=>{
  if(!e.target.matches('.blue21-stake'))return;e.preventDefault();if(busy||read().stage!=='offer')return;
  const n=parse(rawStake);
  if(!Number.isSafeInteger(n)||n<1||n>max()){error=max()?'Enter a whole number from 1 to '+format(max())+' Units.':'You do not have any Units to stake.';host.querySelector('.blue21-error').textContent=error;host.querySelector('input')?.focus();return;}
  void action(onDeal,n,'hit');
 },opts);
 host.addEventListener('click',e=>{
  const op=e.target.closest('button[data-blue21]')?.dataset.blue21,stage=read().stage;
  if(!op||busy||closed||done)return;
  if(op==='max'&&stage==='offer'){rawStake=max()?String(max()):'';const input=host.querySelector('input');if(input){input.value=rawStake;input.focus();}return;}
  if(op==='hit'&&stage==='playing')void action(onHit,undefined,'hit');
  if(op==='stand'&&stage==='playing')void action(onStand,undefined,'stand');
  if(op==='fold'&&(stage==='offer'||stage==='playing'))void action(onFold,undefined,'fold');
  if(op==='done'&&stage==='settled'){done=true;onDone?.();}
 },opts);
 paint();return ()=>{closed=true;control.abort();};
}
