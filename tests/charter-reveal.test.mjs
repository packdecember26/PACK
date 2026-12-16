import test from 'node:test';
import assert from 'node:assert/strict';
import {createSound} from '../sound.mjs';
import {newSave,normalizeSave} from '../engine.mjs';
import {CHARTER_PACK_COST,openCharterPack,commissionShip,fleetSaleValue,sellFleetCard} from '../fleet.mjs';

test('native Bells receives both Charter names in order without cancelling either utterance',()=>{
 const said=[],bells={name:'Bells',localService:true},cancel=[];
 class Utterance{constructor(text){this.text=text}}
 const sound=createSound({document:{hidden:false},SpeechSynthesisUtterance:Utterance,
   speechSynthesis:{getVoices:()=>[bells],speak:line=>said.push(line),cancel:()=>cancel.push(true)}});
 sound.setVoice(true);sound.announce('Reliquary Frigate');sound.announce('Vela');
 assert.deepEqual(said.map(u=>u.text),['Reliquary Frigate','Vela']);
 assert.ok(said.every(u=>u.voice===bells));assert.equal(cancel.length,0);
 sound.announce('Phase Drive');sound.announce('Mira');
 assert.deepEqual(said.slice(2).map(u=>u.text),['Phase Drive','Mira']);
 sound.announce('not a card name');assert.equal(said.length,4);
 sound.setVoice(false);sound.announce('Maeve');assert.equal(said.length,4);
});

test('each unassigned Charter pull can sell exactly once and docked crew are protected',()=>{
 const s=newSave(),[ship,pilot]=openCharterPack(s,()=>0);
 assert.equal(fleetSaleValue(s.fleet,ship.id),150);assert.equal(fleetSaleValue(s.fleet,pilot.id),100);
 assert.equal(sellFleetCard(s,ship.id,149),0);
 assert.equal(sellFleetCard(s,ship.id,150),150);
 assert.equal(sellFleetCard(s,ship.id,150),0);
 assert.equal(sellFleetCard(s,pilot.id,100),100);assert.equal(s.units,4350);
 s.units=CHARTER_PACK_COST;const rolls=[0,0,.70,0];
 const [replacement,member]=openCharterPack(s,()=>rolls.shift());
 assert.ok(commissionShip(s.fleet,replacement.id,[member.id]));
 const loaded=normalizeSave(JSON.parse(JSON.stringify(s)));
 assert.equal(sellFleetCard(loaded,replacement.id,150),0);
 assert.equal(sellFleetCard(loaded,member.id,100),0);
 assert.equal(loaded.fleet.ships.length,1);
});

test('a stale backup preference never speaks or fetches audio without local Bells',()=>{
 const calls=[];
 class Utterance{constructor(text){this.text=text}}
 const storage={getItem:key=>key==='pack-announcer-backup'?'1':null};
 const sound=createSound({document:{hidden:false},SpeechSynthesisUtterance:Utterance,localStorage:storage,
  speechSynthesis:{getVoices:()=>[{name:'Default',localService:true},{name:'Bells',localService:false}],speak:()=>calls.push('speech')},
  fetch:()=>calls.push('fetch')});
 assert.equal(sound.hasBells,false);sound.primeVoice();sound.announce('Ivory');sound.announce('Pilotlight');
 assert.deepEqual(calls,[]);
});
test('a device Bells error silences the announcer without fallback and preserves the fast pace',()=>{
 const said=[],bells={name:'Bells',localService:true};let fetched=0;
 class Utterance{constructor(text){this.text=text}}
 const sound=createSound({document:{hidden:false},SpeechSynthesisUtterance:Utterance,
  speechSynthesis:{getVoices:()=>[bells,{name:'Default'}],speak:line=>said.push(line),cancel(){}},fetch:()=>fetched++});
 sound.setVoice(true);sound.announce('Ivory');
 assert.equal(said[0].voice,bells);assert.equal(said[0].rate,1.95);
 said[0].onerror({error:'voice-unavailable'});
 sound.announce('Pilotlight');assert.equal(said.length,1);assert.equal(fetched,0);
});
