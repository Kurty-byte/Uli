// Applies every migration to an in-memory Postgres (PGlite) with a stubbed
// Supabase auth schema, then checks constraints and RLS. Run: pnpm test:db
import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import { readFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'

const root = new URL('../supabase/', import.meta.url).pathname
const db = new PGlite({ extensions: { pgcrypto } })

// Minimal stand-in for what Supabase provides.
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema extensions; create schema auth;
  grant usage on schema extensions to anon, authenticated, service_role;
  create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated, service_role;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  create schema storage;
  create table storage.buckets (
    id text primary key,
    name text,
    public bool,
    file_size_limit bigint,
    allowed_mime_types text[]
  );
  create table storage.objects (
    id uuid default gen_random_uuid() primary key,
    bucket_id text,
    name text,
    owner uuid
  );
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as
    $$ select trim_array(string_to_array(name, '/'), 1) $$;
  grant usage on schema storage to authenticated, service_role;
  grant select on storage.buckets to authenticated;
  grant select, insert, update, delete on storage.objects to authenticated;
  grant execute on function storage.foldername(text) to authenticated;
`)
// pending/ holds P2 migrations not pushed yet; apply them last so they stay tested.
const files = [
  ...readdirSync(`${root}migrations`).sort().map((f) => `migrations/${f}`),
  ...readdirSync(`${root}pending`).sort().map((f) => `pending/${f}`),
]
for (const f of files) {
  await db.exec(readFileSync(root + f, 'utf8'))
  console.log('applied', f)
}

const A = '00000000-0000-0000-0000-00000000000a'
const B = '00000000-0000-0000-0000-00000000000b'
await db.exec(`insert into auth.users (id, raw_user_meta_data) values
  ('${A}', '{"full_name":"Alice"}'), ('${B}', '{}')`)

// Server-side setup (superuser stands in for service role).
const code = (await db.query(`select private.generate_tag_code() c`)).rows[0].c
assert.match(code, /^[0-9A-Za-z]{10}$/)
await db.exec(`
  insert into items (id, owner_id, name) values ('10000000-0000-0000-0000-000000000001', '${A}', 'Laptop bag');
  insert into items (id, owner_id, name) values ('10000000-0000-0000-0000-000000000002', '${B}', 'Umbrella');
  insert into tags (id, owner_id, status, item_id, claimed_at)
    values ('20000000-0000-0000-0000-000000000001', '${A}', 'active', '10000000-0000-0000-0000-000000000001', now());
  insert into tags (id, owner_id) values ('20000000-0000-0000-0000-000000000002', '${A}');
  insert into conversations (id, tag_id, item_id, finder_token_hash)
    values ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001',
            '10000000-0000-0000-0000-000000000001', sha256('tok'));
  insert into messages (conversation_id, sender, body, lat, lng)
    values ('30000000-0000-0000-0000-000000000001', 'finder', 'Found your bag', 7.86, 125.05);
  insert into scans (tag_id, city, country_code) values ('20000000-0000-0000-0000-000000000001', 'Maramag', 'PH');
`)
assert.equal((await db.query(`select display_name from profiles where id='${A}'`)).rows[0].display_name, 'Alice')

const fails = async (sql, re) => {
  try { await db.exec(sql) } catch (e) { if (re) assert.match(e.message, re); return }
  assert.fail('expected failure: ' + sql)
}
// Integrity
await fails(`insert into tags (owner_id, item_id) values ('${A}', '10000000-0000-0000-0000-000000000002')`, /different owners/)
await fails(`insert into tags (status) values ('active')`)
await fails(`insert into tags (code) values ('bad-code!')`, /tags_code_format/)
await fails(`insert into messages (conversation_id, sender) values ('30000000-0000-0000-0000-000000000001', 'finder')`, /messages_has_content/)
await fails(`insert into messages (conversation_id, sender, lat) values ('30000000-0000-0000-0000-000000000001', 'finder', 1)`, /lat_lng/)
await fails(`delete from items where id = '10000000-0000-0000-0000-000000000001'`, /foreign key/)

const as = async (uid, fn) => {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false)`)
  try { await fn() } finally { await db.exec(`reset role`) }
}
const count = async (t) => (await db.query(`select count(*)::int n from ${t}`)).rows[0].n

await as(A, async () => {
  assert.equal(await count('tags'), 2)
  assert.equal(await count('conversations'), 1)
  assert.equal(await count('messages'), 1)
  assert.equal(await count('scans'), 1)
  assert.equal(await count('items'), 1)
  await db.exec(`insert into messages (conversation_id, sender, sender_user_id, body)
    values ('30000000-0000-0000-0000-000000000001', 'owner', '${A}', 'Thank you!')`)
  await fails(`insert into messages (conversation_id, sender, body)
    values ('30000000-0000-0000-0000-000000000001', 'finder', 'spoof')`, /row-level security/)
  await fails(`update tags set code = 'AAAAAAAAAA'`, /permission denied/)
  await fails(`update tags set owner_id = '${B}'`, /permission denied/)
  await db.exec(`update items set lost_at = now()`)
  await db.exec(`update tags set status = 'disabled' where id = '20000000-0000-0000-0000-000000000001'`)
  // unclaimed tag: claim is server-side only
  const r = await db.query(`update tags set status = 'active', item_id = '10000000-0000-0000-0000-000000000001'
    where id = '20000000-0000-0000-0000-000000000002'`)
  assert.equal(r.affectedRows, 0)
  await db.exec(`update conversations set status = 'returned', closed_at = now(), thank_you_note = 'Salamat!'`)
  await fails(`insert into messages (conversation_id, sender, sender_user_id, body)
    values ('30000000-0000-0000-0000-000000000001', 'owner', '${A}', 'after close')`, /row-level security/)
  // teams: create, insert-returning works, creator is admin
  const t = await db.query(`insert into teams (kind, name) values ('business', 'Acme') returning id`)
  const teamId = t.rows[0].id
  assert.equal((await db.query(`select role from team_members where team_id = $1`, [teamId])).rows[0].role, 'admin')
  await db.exec(`insert into items (team_id, name) values ('${teamId}', 'Field tablet')`)
  await fails(`insert into teams (kind, name, public_address) values ('family', 'Fam', 'secret st')`, /business_only/)
  globalThis.teamId = teamId
})
await db.exec(`insert into team_members (team_id, user_id) values ('${globalThis.teamId}', '${B}')`)

await as(B, async () => {
  assert.equal(await count('tags'), 0)
  assert.equal(await count('conversations'), 0)
  assert.equal(await count('messages'), 0)
  assert.equal(await count('scans'), 0)
  assert.equal(await count('items'), 2) // own umbrella + team tablet
  assert.equal(await count('profiles'), 2) // self + teammate A
  assert.equal((await db.query(`update teams set name = 'Hijack'`)).affectedRows, 0) // member, not admin
  await fails(`select * from team_invites`, /permission denied/)
  // items cannot change owner, in either direction
  await fails(`update items set owner_id = '${B}', team_id = null where team_id is not null`, /permission denied/)
  await fails(`update items set owner_id = null, team_id = '${globalThis.teamId}' where owner_id = '${B}'`, /permission denied/)
})

await db.exec(`insert into storage.objects (bucket_id, name) values ('avatars', '${B}/avatar.webp')`)
await fails(`update profiles set avatar_path = '${B}/avatar.webp' where id = '${A}'`, /avatar_path/)
await as(A, async () => {
  await db.exec(`update profiles set avatar_path = '${A}/avatar.webp' where id = '${A}'`)
  await db.exec(`insert into storage.objects (bucket_id, name) values ('avatars', '${A}/avatar.webp')`)
  await fails(`insert into storage.objects (bucket_id, name) values ('avatars', '${B}/avatar.webp')`)
  assert.equal(await count(`storage.objects where name like '${B}/%'`), 0)
})
assert.equal((await db.query(`select public from storage.buckets where id='avatars'`)).rows[0].public, false)

await db.exec(`set role anon`)
for (const t of ['profiles', 'items', 'tags', 'scans', 'conversations', 'messages', 'teams', 'subscriptions'])
  await fails(`select 1 from ${t}`, /permission denied/)
await db.exec(`reset role`)

// account deletion cascades cleanly
await db.exec(`delete from auth.users where id = '${A}'`)
assert.equal((await db.query(`select count(*)::int n from messages`)).rows[0].n, 0)
console.log('all checks passed')
