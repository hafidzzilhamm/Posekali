-- Saved projects. Safe to run more than once.
-- The row holds the design; photos are files in the private "projects" bucket, stored as
-- <user id>/<project id>/<file id>.jpg. Files never change: an edited photo gets a new id.

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  design jsonb not null check (octet_length(design::text) <= 65536),
  photos jsonb not null default '[]' check (octet_length(photos::text) <= 16384),
  preview text check (char_length(preview) <= 64),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_by_user on public.projects (user_id, updated_at desc);

alter table public.projects enable row level security;
revoke all on public.projects from anon;
grant select, insert, update, delete on public.projects to authenticated;

drop policy if exists "Owners manage their projects" on public.projects;
create policy "Owners manage their projects" on public.projects
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('projects', 'projects', false, 4194304, '{image/jpeg}')
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Owners read project files" on storage.objects;
create policy "Owners read project files" on storage.objects
  for select to authenticated
  using (bucket_id = 'projects' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Only into the folder of a project that exists, so that deleting projects leaves nothing behind,
-- or into "shared", which holds the strips behind QR codes.
-- "objects.name" is spelled out because projects also has a "name" column.
drop policy if exists "Owners add project files" on storage.objects;
create policy "Owners add project files" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'projects'
    and (storage.foldername(objects.name))[1] = (select auth.uid())::text
    and (
      (storage.foldername(objects.name))[2] = 'shared'
      or exists (
        select 1 from public.projects p
        where p.id::text = (storage.foldername(objects.name))[2] and p.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists "Owners delete project files" on storage.objects;
create policy "Owners delete project files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'projects' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Short links behind QR codes. `url` is a signed link to one file in "shared".
create table if not exists public.shares (
  id text primary key check (id ~ '^[a-z0-9]{16}$'),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  url text not null check (char_length(url) <= 2048),
  expires_at timestamptz not null
);

create index if not exists shares_by_user on public.shares (user_id);

alter table public.shares enable row level security;
revoke all on public.shares from anon;
grant select, insert, delete on public.shares to authenticated;

drop policy if exists "Owners manage their links" on public.shares;
create policy "Owners manage their links" on public.shares
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Visitors have no account. They can look up one link whose id they know, but not list any.
create or replace function public.share_url(share_id text) returns text
  language sql stable security definer set search_path = ''
  as $$ select url from public.shares where id = share_id and expires_at > now() $$;
revoke execute on function public.share_url(text) from public;
grant execute on function public.share_url(text) to anon, authenticated;
