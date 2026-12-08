-- Uli core schema: owners, items, tags, scans, finder conversations, push.
-- Covers FR-01..FR-14 (P0 and P1). Teams, family sharing and billing are in
-- the next migration so they can be dropped if validation shows no demand.
--
-- Access model
--   * Finders never touch the database directly. The finder page, starting a
--     conversation and finder messages go through Next.js route handlers that
--     use the service role, check Turnstile and rate limits, and match the
--     finder's cookie token against conversations.finder_token_hash.
--   * anon has no grants and no policies on any table.
--   * Owners (authenticated) read their own rows through RLS and may edit a
--     small set of columns directly. Claiming tags, generating tags and
--     billing changes stay server-side.

create extension if not exists pgcrypto with schema extensions;

-- Internal helpers live here. It is not in the API's exposed schemas.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

-------------------------------------------------------------------------------
-- Types
-------------------------------------------------------------------------------

-- Lost mode lives on the item (items.lost_at) and "returned" on the
-- conversation, so a tag only says whether it is usable.
create type public.tag_status as enum ('unclaimed', 'active', 'disabled');
create type public.conversation_status as enum ('open', 'returned', 'closed');
create type public.message_sender as enum ('owner', 'finder');

-------------------------------------------------------------------------------
-- Shared trigger functions
-------------------------------------------------------------------------------

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Random base62 code (FR-01). Rejection sampling keeps every symbol equally
-- likely. 10 characters = 62^10 ~ 8.4e17 codes, so lookups cannot be guessed.
create function private.generate_tag_code(len int default 10)
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alphabet constant text := '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  bytes bytea;
  result text := '';
  b int;
  i int;
begin
  while length(result) < len loop
    bytes := extensions.gen_random_bytes(len * 2);
    for i in 0 .. length(bytes) - 1 loop
      b := get_byte(bytes, i);
      if b < 248 then -- 248 = 4 * 62; drop the rest to avoid modulo bias
        result := result || substr(alphabet, b % 62 + 1, 1);
        exit when length(result) = len;
      end if;
    end loop;
  end loop;
  return result;
end;
$$;

revoke execute on function private.generate_tag_code(int) from public;
grant execute on function private.generate_tag_code(int) to service_role;

-------------------------------------------------------------------------------
-- profiles: one row per auth user. Email stays in auth.users only.
-------------------------------------------------------------------------------

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 80),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(left(trim(coalesce(new.raw_user_meta_data ->> 'full_name',
                              new.raw_user_meta_data ->> 'name', '')), 80), '')
  );
  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-------------------------------------------------------------------------------
-- items: what a tag is stuck on. Separate from tags so one item can carry
-- several tags, and reassigning a tag (FR-08) keeps old conversations
-- pointing at the item they were about.
-------------------------------------------------------------------------------

create table public.items (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null references public.profiles (id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 80),
  photo_path    text,  -- storage object path in a private bucket, not a URL
  owner_message text check (char_length(owner_message) <= 500),
  reward_note   text check (char_length(reward_note) <= 200),
  lost_at       timestamptz,  -- not null = lost mode on (FR-11)
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index items_owner_id_idx on public.items (owner_id);

create trigger items_set_updated_at
  before update on public.items
  for each row execute function private.set_updated_at();

-------------------------------------------------------------------------------
-- tags: one printed QR code.
-------------------------------------------------------------------------------

create table public.tags (
  id          uuid primary key default gen_random_uuid(),
  -- "C" collation: base62 is case-sensitive, compare bytes.
  code        text collate "C" not null unique
              default private.generate_tag_code()
              constraint tags_code_format check (code ~ '^[0-9A-Za-z]{8,16}$'),
  -- Null on an unclaimed tag from an anonymous sheet. Set on a sheet
  -- generated for a signed-in owner, so only that owner can claim it.
  owner_id    uuid references public.profiles (id) on delete cascade,
  status      public.tag_status not null default 'unclaimed',
  -- No ON DELETE action: deleting an item fails while an active tag still
  -- shows it. The app disables or reassigns those tags first.
  item_id     uuid references public.items (id),
  design      jsonb,  -- FR-16 custom PDF design
  created_at  timestamptz not null default now(),
  claimed_at  timestamptz,
  updated_at  timestamptz not null default now(),

  constraint tags_claimed_has_owner
    check (status = 'unclaimed' or owner_id is not null),
  constraint tags_claimed_at_matches_status
    check ((status = 'unclaimed') = (claimed_at is null)),
  constraint tags_active_has_item
    check (status <> 'active' or item_id is not null)
);

create index tags_owner_id_idx on public.tags (owner_id);
create index tags_item_id_idx on public.tags (item_id);

create trigger tags_set_updated_at
  before update on public.tags
  for each row execute function private.set_updated_at();

-- A tag may only point at an item with the same owner.
create function private.check_tag_item_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.item_id is not null and not exists (
    select 1 from public.items i
    where i.id = new.item_id
      and i.owner_id is not distinct from new.owner_id
  ) then
    raise exception 'tag % and item % have different owners', new.id, new.item_id
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger tags_check_item_owner
  before insert or update of item_id, owner_id on public.tags
  for each row execute function private.check_tag_item_owner();

-------------------------------------------------------------------------------
-- scans: one row per finder-page view (FR-10, FR-17). City level only.
-------------------------------------------------------------------------------

create table public.scans (
  id              bigint generated always as identity primary key,
  tag_id          uuid not null references public.tags (id) on delete cascade,
  scanned_at      timestamptz not null default now(),
  city            text check (char_length(city) <= 100),
  country_code    text check (country_code ~ '^[A-Z]{2}$'),
  user_agent_hash bytea  -- for counting repeat scans, never the raw string
);

create index scans_tag_id_scanned_at_idx on public.scans (tag_id, scanned_at desc);

-------------------------------------------------------------------------------
-- conversations: one finder talking to one tag's owner.
-------------------------------------------------------------------------------

create table public.conversations (
  id                uuid primary key default gen_random_uuid(),
  tag_id            uuid not null references public.tags (id) on delete cascade,
  -- Item shown when the finder scanned. Survives the tag being reassigned.
  item_id           uuid references public.items (id) on delete set null,
  -- SHA-256 of the finder's random token. The raw token is only in the
  -- finder's cookie and conversation link.
  finder_token_hash bytea not null unique
                    check (octet_length(finder_token_hash) = 32),
  status            public.conversation_status not null default 'open',
  created_at        timestamptz not null default now(),
  last_message_at   timestamptz not null default now(),
  owner_read_at     timestamptz,
  closed_at         timestamptz,  -- also set when returned; drives 90-day purge
  thank_you_note    text check (char_length(thank_you_note) <= 500),  -- FR-13
  reported_spam_at  timestamptz,  -- FR-14, spam-rate metric
  blocked_at        timestamptz,  -- FR-14, finder token can no longer post

  constraint conversations_closed_at_matches_status
    check ((status = 'open') = (closed_at is null))
);

create index conversations_tag_id_last_message_idx
  on public.conversations (tag_id, last_message_at desc);
create index conversations_item_id_idx on public.conversations (item_id);
create index conversations_closed_at_idx
  on public.conversations (closed_at) where closed_at is not null;

-------------------------------------------------------------------------------
-- messages
-------------------------------------------------------------------------------

create table public.messages (
  id                  bigint generated always as identity primary key,
  conversation_id     uuid not null references public.conversations (id) on delete cascade,
  sender              public.message_sender not null,
  -- Which signed-in user wrote an owner message (matters for teams).
  sender_user_id      uuid references public.profiles (id) on delete set null,
  body                text check (char_length(body) between 1 and 2000),
  photo_path          text,  -- EXIF-stripped copy in a private bucket
  -- Only set after the finder taps "share location" (FR-06).
  lat                 double precision check (lat between -90 and 90),
  lng                 double precision check (lng between -180 and 180),
  location_accuracy_m real check (location_accuracy_m >= 0),
  created_at          timestamptz not null default now(),

  constraint messages_has_content
    check (body is not null or photo_path is not null or lat is not null),
  constraint messages_lat_lng_together
    check ((lat is null) = (lng is null)),
  constraint messages_finder_has_no_user
    check (sender = 'owner' or sender_user_id is null)
);

create index messages_conversation_id_idx on public.messages (conversation_id, id);
create index messages_sender_user_id_idx on public.messages (sender_user_id);

create function private.touch_conversation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.conversations
  set last_message_at = new.created_at
  where id = new.conversation_id;
  return new;
end;
$$;

revoke execute on function private.touch_conversation() from public;

create trigger messages_touch_conversation
  after insert on public.messages
  for each row execute function private.touch_conversation();

-------------------------------------------------------------------------------
-- push_subscriptions: Web Push endpoints (FR-12).
-------------------------------------------------------------------------------

create table public.push_subscriptions (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  endpoint     text not null unique,
  p256dh       text not null,
  auth         text not null,
  created_at   timestamptz not null default now(),
  last_used_at timestamptz
);

create index push_subscriptions_user_id_idx on public.push_subscriptions (user_id);

-------------------------------------------------------------------------------
-- RLS helpers. SECURITY DEFINER so policies on child tables do not re-run
-- the tags policy per row. Each checks the caller's auth.uid() itself.
-- The teams migration replaces their bodies to add team access.
-------------------------------------------------------------------------------

create function private.can_manage_tag(p_tag_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.tags t
    where t.id = p_tag_id
      and t.owner_id = (select auth.uid())
  );
$$;

create function private.can_manage_conversation(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversations c
    where c.id = p_conversation_id
      and private.can_manage_tag(c.tag_id)
  );
$$;

-- Owner may post only while the conversation is open and not blocked.
create function private.can_reply(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversations c
    where c.id = p_conversation_id
      and c.status = 'open'
      and c.blocked_at is null
      and private.can_manage_tag(c.tag_id)
  );
$$;

revoke execute on function private.can_manage_tag(uuid) from public;
revoke execute on function private.can_manage_conversation(uuid) from public;
revoke execute on function private.can_reply(uuid) from public;
grant execute on function private.can_manage_tag(uuid) to authenticated;
grant execute on function private.can_manage_conversation(uuid) to authenticated;
grant execute on function private.can_reply(uuid) to authenticated;

-------------------------------------------------------------------------------
-- Privileges. Supabase grants everything on new public tables to anon and
-- authenticated by default; narrow that, then let RLS filter rows.
-------------------------------------------------------------------------------

revoke all on public.profiles, public.items, public.tags, public.scans,
  public.conversations, public.messages, public.push_subscriptions
  from anon, authenticated;

grant select, update (display_name)                       on public.profiles to authenticated;
-- Ownership columns are insert-only so an item cannot move between owners.
grant select, insert, delete,
      update (name, photo_path, owner_message, reward_note, lost_at)
                                                          on public.items to authenticated;
-- Owners edit what the tag shows and can disable it; code, owner and claim
-- state change only server-side.
grant select, update (item_id, status, design)            on public.tags to authenticated;
grant select                                              on public.scans to authenticated;
grant select, update (status, closed_at, owner_read_at,
                      thank_you_note, reported_spam_at, blocked_at)
                                                          on public.conversations to authenticated;
grant select, insert                                      on public.messages to authenticated;
grant select, insert, delete                              on public.push_subscriptions to authenticated;

-------------------------------------------------------------------------------
-- Row-level security
-------------------------------------------------------------------------------

alter table public.profiles           enable row level security;
alter table public.items              enable row level security;
alter table public.tags               enable row level security;
alter table public.scans              enable row level security;
alter table public.conversations      enable row level security;
alter table public.messages           enable row level security;
alter table public.push_subscriptions enable row level security;

create policy "profiles: read own" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "items: owner reads" on public.items
  for select to authenticated
  using (owner_id = (select auth.uid()));

create policy "items: owner creates" on public.items
  for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy "items: owner updates" on public.items
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "items: owner deletes" on public.items
  for delete to authenticated
  using (owner_id = (select auth.uid()));

create policy "tags: owner reads" on public.tags
  for select to authenticated
  using (owner_id = (select auth.uid()));

-- Claimed tags only; claiming (unclaimed -> active) is server-side.
create policy "tags: owner updates claimed" on public.tags
  for update to authenticated
  using (owner_id = (select auth.uid()) and status <> 'unclaimed')
  with check (owner_id = (select auth.uid()) and status <> 'unclaimed');

create policy "scans: owner reads" on public.scans
  for select to authenticated
  using (private.can_manage_tag(tag_id));

create policy "conversations: owner reads" on public.conversations
  for select to authenticated
  using (private.can_manage_tag(tag_id));

create policy "conversations: owner updates" on public.conversations
  for update to authenticated
  using (private.can_manage_tag(tag_id))
  with check (private.can_manage_tag(tag_id));

create policy "messages: owner reads" on public.messages
  for select to authenticated
  using (private.can_manage_conversation(conversation_id));

create policy "messages: owner sends" on public.messages
  for insert to authenticated
  with check (
    sender = 'owner'
    and sender_user_id = (select auth.uid())
    and private.can_reply(conversation_id)
  );

create policy "push_subscriptions: own" on public.push_subscriptions
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-------------------------------------------------------------------------------
-- Realtime: owners subscribe to their conversations and messages (FR-09).
-------------------------------------------------------------------------------

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.conversations, public.messages;
  end if;
end;
$$;
