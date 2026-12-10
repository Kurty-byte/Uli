-- Enforce the 15-unclaimed-tag cap per owner and add private item-photos
-- Storage bucket with owner-scoped RLS and photo_path format constraint.

create index tags_owner_unclaimed_idx
  on public.tags (owner_id)
  where status = 'unclaimed';

create function private.enforce_unclaimed_tag_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  unclaimed_count int;
begin
  if new.status = 'unclaimed'
    and new.owner_id is not null
    and (tg_op = 'INSERT'
      or old.status is distinct from 'unclaimed'
      or old.owner_id is distinct from new.owner_id)
  then
    perform pg_advisory_xact_lock(
      hashtext('tags_unclaimed_limit'),
      hashtext(new.owner_id::text)
    );

    select count(*) into unclaimed_count
    from public.tags
    where owner_id = new.owner_id
      and status = 'unclaimed'
      and id is distinct from new.id;

    if unclaimed_count >= 15 then
      raise exception 'unclaimed tag limit of 15 reached for owner %', new.owner_id
        using errcode = 'check_violation';
    end if;
  end if;

  return new;
end;
$$;

create trigger tags_enforce_unclaimed_limit
  before insert or update of status, owner_id on public.tags
  for each row execute function private.enforce_unclaimed_tag_limit();

alter table public.items
  add constraint items_photo_path_format
  check (
    photo_path is null
    or photo_path ~ ('^' || owner_id::text || '/[0-9a-f-]{36}\.webp$')
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('item-photos', 'item-photos', false, 524288, '{image/webp}')
on conflict (id) do nothing;

create policy "item-photos: owner selects" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'item-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "item-photos: owner inserts" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'item-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "item-photos: owner updates" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'item-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'item-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "item-photos: owner deletes" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'item-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
