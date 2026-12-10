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
const files = readdirSync(`${root}migrations`).sort().map((f) => `migrations/${f}`)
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
})

await as(B, async () => {
  assert.equal(await count('tags'), 0)
  assert.equal(await count('conversations'), 0)
  assert.equal(await count('messages'), 0)
  assert.equal(await count('scans'), 0)
  assert.equal(await count('items'), 1) // own umbrella
  assert.equal(await count('profiles'), 1) // self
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
for (const t of ['profiles', 'items', 'tags', 'scans', 'conversations', 'messages'])
  await fails(`select 1 from ${t}`, /permission denied/)
await db.exec(`reset role`)

// active tag limit (15 per owner; disabled and unclaimed do not count)
for (let i = 1; i <= 15; i++) {
  await db.exec(`
    insert into tags (owner_id, status, item_id, claimed_at)
    values ('${B}', 'active', '10000000-0000-0000-0000-000000000002', now())
  `)
}
await db.exec(`
  insert into tags (id, owner_id, status, item_id, claimed_at)
  values ('20000000-0000-0000-0000-0000000000b1', '${B}', 'disabled', '10000000-0000-0000-0000-000000000002', now());
  insert into tags (owner_id, status) values ('${B}', 'unclaimed');
`)
await fails(`
  insert into tags (owner_id, status, item_id, claimed_at)
  values ('${B}', 'active', '10000000-0000-0000-0000-000000000002', now())
`, /active tag limit/)
await as(B, async () => {
  await fails(`
    update tags set status = 'active'
    where id = '20000000-0000-0000-0000-0000000000b1'
  `, /active tag limit/)
  await db.exec(`
    update tags set status = 'disabled'
    where id = (select id from tags where owner_id = '${B}' and status = 'active' limit 1)
  `)
  await db.exec(`
    update tags set status = 'active'
    where id = '20000000-0000-0000-0000-0000000000b1'
  `)
})

// unclaimed tag limit (15 per owner)
for (let i = 2; i <= 15; i++) {
  await db.exec(`insert into tags (owner_id, status) values ('${B}', 'unclaimed')`)
}
await fails(`insert into tags (owner_id, status) values ('${B}', 'unclaimed')`, /unclaimed tag limit/)

// item-photos bucket & items.photo_path format check
const itemPhotoUuid = '11111111-1111-4111-8111-111111111111'
await fails(`update items set photo_path = '${B}/${itemPhotoUuid}.webp' where owner_id = '${A}'`, /items_photo_path_format/)
await fails(`update items set photo_path = '${A}/not-a-uuid.webp' where owner_id = '${A}'`, /items_photo_path_format/)
await as(A, async () => {
  await db.exec(`update items set photo_path = '${A}/${itemPhotoUuid}.webp' where id = '10000000-0000-0000-0000-000000000001'`)
  await db.exec(`insert into storage.objects (bucket_id, name) values ('item-photos', '${A}/${itemPhotoUuid}.webp')`)
  await fails(`insert into storage.objects (bucket_id, name) values ('item-photos', '${B}/${itemPhotoUuid}.webp')`)
  assert.equal(await count(`storage.objects where bucket_id = 'item-photos' and name like '${B}/%'`), 0)
})
assert.equal((await db.query(`select public from storage.buckets where id='item-photos'`)).rows[0].public, false)

// profiles alert prefs + messages.photo_path format + message-photos bucket RLS
await as(A, async () => {
  const prefs = (await db.query(`select email_alerts_enabled, scan_alerts_enabled from profiles where id = '${A}'`)).rows[0]
  assert.equal(prefs.email_alerts_enabled, true)
  assert.equal(prefs.scan_alerts_enabled, true)
  await db.exec(`update profiles set email_alerts_enabled = false where id = '${A}'`)
})
await fails(`insert into messages (conversation_id, sender, photo_path) values ('30000000-0000-0000-0000-000000000001', 'finder', 'bad/path.webp')`, /messages_photo_path_format/)
const msgPhotoUuid = '22222222-2222-4222-8222-222222222222'
await db.exec(`insert into messages (conversation_id, sender, photo_path) values ('30000000-0000-0000-0000-000000000001', 'finder', '30000000-0000-0000-0000-000000000001/${msgPhotoUuid}.webp')`)
await as(A, async () => {
  await db.exec(`insert into storage.objects (bucket_id, name) values ('message-photos', '30000000-0000-0000-0000-000000000001/${msgPhotoUuid}.webp')`)
})
await as(B, async () => {
  await fails(`insert into storage.objects (bucket_id, name) values ('message-photos', '30000000-0000-0000-0000-000000000001/33333333-3333-4333-8333-333333333333.webp')`)
  assert.equal(await count(`storage.objects where bucket_id = 'message-photos'`), 0)
})
assert.equal((await db.query(`select public from storage.buckets where id='message-photos'`)).rows[0].public, false)

// account deletion cascades cleanly
await db.exec(`delete from auth.users where id = '${A}'`)
assert.equal((await db.query(`select count(*)::int n from messages`)).rows[0].n, 0)
console.log('all checks passed')
