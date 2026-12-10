-- Enforce the MVP per-account active tag limit (15) in Postgres so neither
-- server claims nor direct RLS tag re-activations can exceed it.

create index tags_owner_active_idx
  on public.tags (owner_id)
  where status = 'active';

create function private.enforce_active_tag_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  active_count int;
begin
  if new.status = 'active'
    and (tg_op = 'INSERT'
      or old.status is distinct from 'active'
      or old.owner_id is distinct from new.owner_id)
  then
    perform pg_advisory_xact_lock(
      hashtext('tags_active_limit'),
      hashtext(new.owner_id::text)
    );

    select count(*) into active_count
    from public.tags
    where owner_id = new.owner_id
      and status = 'active'
      and id is distinct from new.id;

    if active_count >= 15 then
      raise exception 'active tag limit of 15 reached for owner %', new.owner_id
        using errcode = 'check_violation';
    end if;
  end if;

  return new;
end;
$$;

create trigger tags_enforce_active_limit
  before insert or update of status, owner_id on public.tags
  for each row execute function private.enforce_active_tag_limit();
