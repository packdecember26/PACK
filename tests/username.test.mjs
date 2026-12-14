import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chosenUsername,newSave,normalizeSave} from '../engine.mjs';
import {shipCallSign} from '../fleet.mjs';
test('first-play usernames validate text safely and are preserved in existing saves',()=>{
 assert.equal(chosenUsername('  Verre_27  '),'Verre_27');
 assert.equal(chosenUsername('Étoile'),'Étoile');
 for(const value of ['1first','X','A B','<script>','',null,'Alpha'.repeat(8)])assert.equal(chosenUsername(value),null);
 const s=newSave();s.accountName=chosenUsername('Verre_27');
 assert.equal(normalizeSave(JSON.parse(JSON.stringify(s))).accountName,'Verre_27');
 assert.equal(shipCallSign(s.accountName,1),'V01');
});
