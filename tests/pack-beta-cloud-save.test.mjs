import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

// Run: npm install --no-save @electric-sql/pglite@0.3.15 && node tests/pack-beta-cloud-save.test.mjs
// Emulates only the Supabase role names and auth.uid() claim plumbing, with actual Postgres SQL.
const db = await PGlite.create();
const migration = new URL('../supabase/migrations/20261213104036_pack_beta_cloud_save.sql', import.meta.url);
const alice = '11111111-1111-4111-8111-111111111111';
const bob = '22222222-2222-4222-8222-222222222222';
const base = {units:10, fates:[{id:'a'}]};
const retryOrdered = {fates:[{id:'a'}], units:10};
const second = {units:5, fates:[{id:'a'}, {id:'b'}]};
const third = {units:8, fates:[{id:'a'}, {id:'c'}]};

async function role(name, uid = '') {
  await db.exec('reset role;');
  assert.ok(['anon', 'authenticated', 'service_role'].includes(name));
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid]);
  await db.exec('set role ' + name);
}
async function read() {
  return (await db.query('select public.pack_read_save() as result')).rows[0].result;
}
async function write(revision, state) {
  return (await db.query('select public.pack_write_save($1, $2::jsonb) as result', [revision, JSON.stringify(state)])).rows[0].result;
}
const denied = fn => assert.rejects(fn, {code:'42501'});
const bad = fn => assert.rejects(fn, {code:'22023'});
try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    insert into auth.users(id) values ('${alice}'), ('${bob}');
  `);
  await db.exec(await readFile(migration, 'utf8'));

  await role('anon', alice);
  await denied(read);
  await denied(() => write(0, base));
  await role('service_role', alice);
  await denied(read);
  await role('authenticated');
  await denied(read);
  await denied(() => write(0, base));
  await role('authenticated', alice);
  assert.deepEqual(await read(), {found:false, revision:0, state:null});
  await denied(() => db.query('select * from pack_beta_private.saves'));
  await denied(() => db.query("insert into pack_beta_private.saves (user_id,revision,state) values ($1,1,'{}')", [bob]));
  for (const invalid of [null, {}, [], 1, 'str', {tooLarge:'x'.repeat(262144)}, {unicode:'é'.repeat(131072)}]) await bad(() => write(0, invalid));
  await bad(() => write(-1, base));
  await bad(() => write(null, base));
  assert.deepEqual(await write(4, base), {ok:false,revision:0});
  assert.deepEqual(await write(0, base), {ok:true,revision:1});
  assert.deepEqual(await write(0, retryOrdered), {ok:true,revision:1});
  assert.deepEqual(await write(0, second), {ok:false,revision:1});
  const firstTab = await read();
  const secondTab = await read();
  assert.deepEqual(firstTab, {found:true,revision:1,state:base});
  assert.deepEqual(await write(firstTab.revision, second), {ok:true,revision:2});
  assert.deepEqual(await write(secondTab.revision, third), {ok:false,revision:2});
  assert.deepEqual(await write(firstTab.revision, second), {ok:true,revision:2});
  assert.deepEqual(await read(), {found:true,revision:2,state:second});
  assert.deepEqual(await write(0, second), {ok:false,revision:2});

  await role('authenticated', bob);
  assert.deepEqual(await read(), {found:false,revision:0,state:null});
  assert.deepEqual(await write(0, third), {ok:true,revision:1});
  assert.deepEqual(await read(), {found:true,revision:1,state:third});
  await role('authenticated', alice);
  assert.deepEqual(await read(), {found:true,revision:2,state:second});
  await db.exec('reset role;');
  await db.query('delete from auth.users where id=$1', [alice]);
  assert.equal((await db.query('select count(*)::integer as n from pack_beta_private.saves')).rows[0].n, 1);
  console.log('PASS: authenticated RPCs, private rows, cross-account isolation, validation, CAS, idempotent retry, and cascading deletion');
} finally {
  await db.close();
}
