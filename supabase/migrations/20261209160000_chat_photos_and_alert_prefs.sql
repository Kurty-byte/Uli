-- Add alert preferences to profiles, photo_path format constraint on messages,
-- and private message-photos Storage bucket with owner-scoped RLS.

alter table public.profiles
  add column email_alerts_enabled boolean not null default true,
  add column scan_alerts_enabled boolean not null default true;

grant update (display_name, avatar_path, email_alerts_enabled, scan_alerts_enabled)
  on public.profiles to authenticated;

alter table public.messages
  add constraint messages_photo_path_format
  check (
    photo_path is null
    or photo_path ~ ('^' || conversation_id::text || '/[0-9a-f-]{36}\.webp$')
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('message-photos', 'message-photos', false, 524288, '{image/webp}')
on conflict (id) do nothing;

create policy "message-photos: owner selects" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'message-photos'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and private.can_manage_conversation(((storage.foldername(name))[1])::uuid)
  );

create policy "message-photos: owner inserts" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'message-photos'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and private.can_manage_conversation(((storage.foldername(name))[1])::uuid)
  );

create policy "message-photos: owner updates" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'message-photos'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and private.can_manage_conversation(((storage.foldername(name))[1])::uuid)
  )
  with check (
    bucket_id = 'message-photos'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and private.can_manage_conversation(((storage.foldername(name))[1])::uuid)
  );

create policy "message-photos: owner deletes" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'message-photos'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and private.can_manage_conversation(((storage.foldername(name))[1])::uuid)
  );
