import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {manualSaveGate} from '../manual-save.mjs';
import {validCommanderName,accountSaveKey,decodeAccountSave,startupSave,cloudError,compactPackSave,isPackSaveSizeError} from '../cloud-state.mjs';
const source=readFileSync(new URL('../account-ui.mjs',import.meta.url),'utf8').split('\n').filter(s=>!s.startsWith('import ')).join('\n').replace('export function accountController','function accountController');
const flush=()=>new Promise(r=>setImmediate(r));
async function setup(){
 const stub={querySelector(){return stub;},addEventListener(){},close(){},reset(){}},values=new Map(),requests=[];
 let renders=0,visible=true;
 const api={takeEmailAction:()=>null,browserSession:async()=>({id:'own'}),inRecovery:()=>false,
  commanderProfile:async()=>({name:'Player',portrait:null}),readProgress:async()=>({found:true,state:{},revision:8}),
  leaderboard:page=>new Promise((resolve,reject)=>requests.push({page,resolve,reject})),
  writeProgress:async(r)=>({ok:true,revision:r+1})};
 const ctx={api,manualSaveGate,validCommanderName,accountSaveKey,decodeAccountSave,startupSave,cloudError,compactPackSave,isPackSaveSizeError,document:stub,location:{hostname:'example.test'},sessionStorage:{getItem:()=>null,removeItem(){}},localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)},queueMicrotask,setTimeout,clearTimeout};
 const c=runInNewContext(source+';accountController;',ctx)({guestKey:'test',snapshot:()=>({}),fresh:()=>({}),isBusy:()=>false,onState(){},onReady(){},onProfile(){},onBoard(){renders++;},boardVisible:()=>visible});
 await c.boot(null);requests[0].resolve({page:0,total:50,rows:[{elo:500}]});await flush();
 return {c,requests,renders:()=>renders,visible:v=>visible=v};
}
test('polls coalesce and unchanged standings do not redraw the screen',async()=>{
 const {c,requests,renders}=await setup();const before=renders();const a=c.loadBoard(0),b=c.loadBoard(0);assert.equal(a,b);assert.equal(requests.length,2);
 requests[1].resolve({page:0,total:50,rows:[{elo:500}]});await a;assert.equal(renders(),before);
 const next=c.loadBoard(0);requests[2].resolve({page:0,total:50,rows:[{elo:600}]});await next;assert.equal(c.board().rows[0].elo,600);assert.equal(renders(),before+1);
});
test('a newer page survives old responses and polling preserves selected page',async()=>{
 const {c,requests}=await setup();c.loadBoard(0);c.loadBoard(1);c.loadBoard(c.boardPage());assert.equal(requests.length,2);
 requests[1].resolve({page:0,total:50,rows:[{elo:600}]});await flush();assert.equal(requests[2].page,1);assert.equal(c.board().rows[0].elo,500);
 requests[2].resolve({page:1,total:50,rows:[{elo:100}]});await flush();assert.equal(c.board().page,1);assert.equal(c.boardPage(),1);
});
test('committed save refreshes immediately and queues a fresh read if already loading',async()=>{
 const {c,requests}=await setup();c.loadBoard(0);c.save();assert.equal(await c.sync(false),true);assert.equal(requests.length,2);
 requests[1].resolve({page:0,total:50,rows:[{elo:500}]});await flush();assert.equal(requests.length,3);requests[2].resolve({page:0,total:50,rows:[{elo:700}]});await flush();assert.equal(c.board().rows[0].elo,700);
});
test('failed live refresh retains last standings and recovers; hidden saves do not poll',async()=>{
 const {c,requests,visible}=await setup();const fail=c.loadBoard(0);requests[1].reject(Error('offline'));await fail;assert.equal(c.boardError(),true);assert.equal(c.board().rows[0].elo,500);
 const retry=c.loadBoard(0);requests[2].resolve({page:0,total:50,rows:[{elo:500}]});await retry;assert.equal(c.boardError(),false);
 visible(false);c.save();await c.sync(false);assert.equal(requests.length,3);
});
test('visible home and full leaderboard poll every five seconds and refresh on resume',()=>{
 const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');assert.match(app,/setInterval\(refreshVisibleLeaderboard,5000\)/);assert.match(app,/window.addEventListener\('pageshow',refreshVisibleLeaderboard\)/);assert.match(app,/window.addEventListener\('focus',refreshVisibleLeaderboard\)/);assert.match(app,/tab==='leaderboard'\?account.boardPage\(\):0/);assert.match(app,/account.board\(\)\?\.page===0/);
});
