import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {ROSTER} from '../roster.mjs';
import {leaderboardPortraitSlug} from '../profile-display.mjs';
import {manualSaveGate} from '../manual-save.mjs';
import {validCommanderName,accountSaveKey,decodeAccountSave,startupSave,cloudError,compactPackSave,isPackSaveSizeError} from '../cloud-state.mjs';

test('remote catalog accepts every selectable card and backfills saved portrait choices',()=>{
 const migration=readFileSync(new URL('../supabase/migrations/20261216031800_pack_actual_leaderboard_portraits.sql',import.meta.url),'utf8');
 const constraint=readFileSync(new URL('../supabase/migrations/20261216162353_pack_ranked_complete_rare_roster.sql',import.meta.url),'utf8');
 for(const [name,slug] of ROSTER)assert.ok(constraint.includes("'"+slug+"'"),name);
 assert.match(migration,/profileDisplay,avatar/);
 assert.match(migration,/commander\.user_id=save\.user_id/);
 assert.match(migration,/jsonb_array_elements/);
});
test('both local leaderboard views show your current selection while other players use theirs',()=>{
 assert.equal(leaderboardPortraitSlug({you:true,portrait:'eclipse'},'darksilver'),'darksilver');
 assert.equal(leaderboardPortraitSlug({you:true,portrait:'eclipse'},null),null);
 assert.equal(leaderboardPortraitSlug({you:false,portrait:'silk'},'darksilver'),'silk');
 const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 assert.match(app,/leaderboardPortraitSlug\(row,currentAvatarSlug\(\)\),'leaderboard-portrait'/);
 assert.match(app,/leaderboardPortraitSlug\(f,currentAvatarSlug\(\)\),'online-board-portrait'/);
});
test('a stale nonempty server portrait repairs on sign-in and an overlapping save publishes the latest choice',async()=>{
 const stub={querySelector(){return stub;},addEventListener(){},close(){},reset(){}},values=new Map();
 const portraits=[],writes=[];
 let selected='moonlife-celestial',release;
 const api={
  takeEmailAction:()=>null,browserSession:async()=>({id:'own'}),inRecovery:()=>false,
  commanderProfile:async()=>({name:'Player',portrait:'eclipse'}),
  readProgress:async()=>({found:true,state:{profileDisplay:{avatar:selected}},revision:8}),
  leaderboard:async()=>({rows:[]}),
  setPortrait:async p=>{portraits.push(p);return {portrait:p};},
  writeProgress:async(r,state)=>{
   writes.push(state.profileDisplay.avatar);
   if(writes.length===1)await new Promise(resolve=>{release=resolve;});
   return {ok:true,revision:r+1};
  }
 };
 const ctx={api,manualSaveGate,validCommanderName,accountSaveKey,decodeAccountSave,startupSave,cloudError,compactPackSave,isPackSaveSizeError,
  document:stub,location:{hostname:'example.test'},sessionStorage:{getItem:()=>null,removeItem(){}},
  localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)},
  queueMicrotask,setTimeout,clearTimeout};
 const source=readFileSync(new URL('../account-ui.mjs',import.meta.url),'utf8').split('\n').filter(s=>!s.startsWith('import ')).join('\n').replace('export function accountController','function accountController');
 const controller=runInNewContext(source+';accountController;',ctx)({
  guestKey:'test',snapshot:()=>({profileDisplay:{avatar:selected}}),fresh:()=>({}),
  portraitSlug:()=>selected,isBusy:()=>false,onState(){},onReady(){},onProfile(){},onBoard(){}
 });
 await controller.boot(null);
 await new Promise(r=>setImmediate(r));
 assert.deepEqual(portraits,['moonlife-celestial']);
 selected='vampire';controller.save();const first=controller.savePortraitChoice();
 selected='darksilver';controller.save();controller.savePortraitChoice();release();
 await first;await new Promise(r=>setImmediate(r));
 assert.deepEqual(writes,['vampire','darksilver']);
 assert.deepEqual(portraits,['moonlife-celestial','darksilver']);
});
