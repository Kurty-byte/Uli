-- Uli teams, family sharing and billing (FR-15, FR-18..FR-25, all P2).
--
-- Family sharing (Plus) and Teams (business) share one model: a team of
-- kind 'family' or 'business'. Items and tags belong to exactly one person
-- or one team. Only business teams show a public profile to finders.
--
-- No subscription row means the Free plan.

create type public.team_kind as enum ('family', 'business');
create type public.team_role as enum ('admin', 'member');
create type public.plan as enum ('plus', 'teams');
create type public.subscription_status as enum ('active', 'past_due', 'canceled');

-------------------------------------------------------------------------------
-- teams
-------------------------------------------------------------------------------

create table public.teams (
  id                  uuid primary key default gen_random_uuid(),
  kind                public.team_kind not null,
  name                text not null check (char_length(name) between 1 and 80),
  -- Public business profile on the finder page (FR-21, FR-25).
  logo_path           text,
  public_address      text check (char_length(public_address) <= 300),
  hours               text check (char_length(hours) <= 200),
  return_instructions text check (char_length(return_instructions) <= 500),
  default_reward_note text check (char_length(default_reward_note) <= 200),
  brand               jsonb,  -- FR-22 logo colors for tag PDFs
  created_by          uuid default auth.uid()
                      references public.profiles (id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  -- A family's name and details must never reach a finder.
  constraint teams_public_profile_business_only check (
    kind = 'business'
    or num_nonnulls(logo_path, public_address, hours, return_instructions, brand) = 0
  )
);

create index teams_created_by_idx on public.teams (created_by);

create trigger teams_set_updated_at
  before update on public.teams
  for each row execute function private.set_updated_at();

create table public.team_members (
  team_id    uuid not null references public.teams (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  role       public.team_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

create index team_members_user_id_idx on public.team_members (user_id);

-- The creator becomes the first admin.
create function private.add_team_creator()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.created_by is not null then
    insert into public.team_members (team_id, user_id, role)
    values (new.id, new.created_by, 'admin');
  end if;
  return new;
end;
$$;

revoke execute on function private.add_team_creator() from public;

create trigger teams_add_creator
  after insert on public.teams
  for each row execute function private.add_team_creator();

-- Server-only: the invite link carries the raw token, the table its hash.
create table public.team_invites (
  id          uuid primary key default gen_random_uuid(),
  team_id     uuid not null references public.teams (id) on delete cascade,
  email       text not null check (email = lower(email) and email like '%_@_%'),
  role        public.team_role not null default 'member',
  token_hash  bytea not null unique check (octet_length(token_hash) = 32),
  invited_by  uuid references public.profiles (id) on delete set null,
  expires_at  timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz,
  created_at  timestamptz not null default now()
);

create unique index team_invites_pending_email_idx
  on public.team_invites (team_id, email) where accepted_at is null;
create index team_invites_invited_by_idx on public.team_invites (invited_by);

-------------------------------------------------------------------------------
-- Items and tags may now belong to a team instead of a person.
-------------------------------------------------------------------------------

alter table public.items
  alter column owner_id drop not null,
  add column team_id uuid references public.teams (id) on delete cascade,
  add constraint items_one_owner check (num_nonnulls(owner_id, team_id) = 1);

create index items_team_id_idx on public.items (team_id);

alter table public.tags
  add column team_id        uuid references public.teams (id) on delete cascade,
  -- Who holds the item now; alerts go to them (FR-18, FR-23).
  add column assigned_to    uuid references public.profiles (id) on delete set null,
  -- For holders without an account, e.g. a child or a customer.
  add column assigned_label text check (char_length(assigned_label) <= 80),
  drop constraint tags_claimed_has_owner,
  add constraint tags_at_most_one_owner check (num_nonnulls(owner_id, team_id) <= 1),
  add constraint tags_claimed_has_owner
    check (status = 'unclaimed' or num_nonnulls(owner_id, team_id) = 1);

create index tags_team_id_idx on public.tags (team_id);
create index tags_assigned_to_idx on public.tags (assigned_to);

create or replace function private.check_tag_item_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.item_id is not null and not exists (
    select 1 from public.items i
    where i.id = new.item_id
      and i.owner_id is not distinct from new.owner_id
      and i.team_id is not distinct from new.team_id
  ) then
    raise exception 'tag % and item % have different owners', new.id, new.item_id
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger tags_check_item_owner on public.tags;
create trigger tags_check_item_owner
  before insert or update of item_id, owner_id, team_id on public.tags
  for each row execute function private.check_tag_item_owner();

-------------------------------------------------------------------------------
-- subscriptions: written only by the payment webhook (service role).
-------------------------------------------------------------------------------

create table public.subscriptions (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid references public.profiles (id) on delete cascade,
  team_id            uuid references public.teams (id) on delete cascade,
  plan               public.plan not null,
  status             public.subscription_status not null,
  tag_limit          int check (tag_limit > 0),  -- null = unlimited
  current_period_end timestamptz,
  provider           text not null,  -- e.g. 'paymongo'
  provider_ref       text not null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),

  constraint subscriptions_one_subject check (num_nonnulls(user_id, team_id) = 1),
  constraint subscriptions_plan_matches_subject
    check ((plan = 'teams') = (team_id is not null)),
  unique (provider, provider_ref)
);

create unique index subscriptions_one_live_per_user
  on public.subscriptions (user_id) where status <> 'canceled';
create unique index subscriptions_one_live_per_team
  on public.subscriptions (team_id) where status <> 'canceled';

create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function private.set_updated_at();

-------------------------------------------------------------------------------
-- RLS helpers
-------------------------------------------------------------------------------

create function private.is_team_member(p_team_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.team_members m
    where m.team_id = p_team_id
      and m.user_id = (select auth.uid())
  );
$$;

create function private.is_team_admin(p_team_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.team_members m
    where m.team_id = p_team_id
      and m.user_id = (select auth.uid())
      and m.role = 'admin'
  );
$$;

-- Lets team members see each other's display names.
create function private.shares_team(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.team_members mine
    join public.team_members theirs using (team_id)
    where mine.user_id = (select auth.uid())
      and theirs.user_id = p_user_id
  );
$$;

create or replace function private.can_manage_tag(p_tag_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.tags t
    where t.id = p_tag_id
      and (
        t.owner_id = (select auth.uid())
        or (t.team_id is not null and private.is_team_member(t.team_id))
      )
  );
$$;

revoke execute on function private.is_team_member(uuid) from public;
revoke execute on function private.is_team_admin(uuid) from public;
revoke execute on function private.shares_team(uuid) from public;
grant execute on function private.is_team_member(uuid) to authenticated;
grant execute on function private.is_team_admin(uuid) to authenticated;
grant execute on function private.shares_team(uuid) to authenticated;

-------------------------------------------------------------------------------
-- Privileges
-------------------------------------------------------------------------------

revoke all on public.teams, public.team_members, public.team_invites,
  public.subscriptions
  from anon, authenticated;

grant select, insert, update (name, logo_path, public_address, hours,
                              return_instructions, default_reward_note, brand)
                                                     on public.teams to authenticated;
grant select                                         on public.team_members to authenticated;
grant select                                         on public.subscriptions to authenticated;
-- team_invites: server only, no grants.
grant update (assigned_to, assigned_label)           on public.tags to authenticated;

-------------------------------------------------------------------------------
-- Row-level security
-------------------------------------------------------------------------------

alter table public.teams         enable row level security;
alter table public.team_members  enable row level security;
alter table public.team_invites  enable row level security;
alter table public.subscriptions enable row level security;

create policy "profiles: teammates read" on public.profiles
  for select to authenticated
  using (private.shares_team(id));

-- created_by lets insert ... returning see the row before the creator's
-- membership row exists.
create policy "teams: members read" on public.teams
  for select to authenticated
  using (private.is_team_member(id) or created_by = (select auth.uid()));

create policy "teams: anyone signed in creates" on public.teams
  for insert to authenticated
  with check (created_by = (select auth.uid()));

create policy "teams: admins update" on public.teams
  for update to authenticated
  using (private.is_team_admin(id))
  with check (private.is_team_admin(id));

create policy "team_members: members read" on public.team_members
  for select to authenticated
  using (private.is_team_member(team_id));

create policy "items: team members manage" on public.items
  for all to authenticated
  using (team_id is not null and private.is_team_member(team_id))
  with check (owner_id is null and team_id is not null and private.is_team_member(team_id));

create policy "tags: team members read" on public.tags
  for select to authenticated
  using (team_id is not null and private.is_team_member(team_id));

create policy "tags: team members update claimed" on public.tags
  for update to authenticated
  using (team_id is not null and private.is_team_member(team_id) and status <> 'unclaimed')
  with check (team_id is not null and private.is_team_member(team_id) and status <> 'unclaimed');

create policy "subscriptions: subject reads" on public.subscriptions
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (team_id is not null and private.is_team_admin(team_id))
  );
