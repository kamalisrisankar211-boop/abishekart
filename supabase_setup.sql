-- Run this in Supabase Dashboard > SQL Editor.
-- Creates the public video list and public bucket.
-- All writes are done by the secure Edge Function using its server-side secret.

create table if not exists public.portfolio_videos (
  slot integer primary key check (slot between 1 and 4),
  title text not null,
  storage_path text not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_videos enable row level security;

grant select on public.portfolio_videos to anon, authenticated;

drop policy if exists "Anyone can view published videos" on public.portfolio_videos;
create policy "Anyone can view published videos"
on public.portfolio_videos for select
to anon, authenticated
using (true);

-- No anon/authenticated INSERT, UPDATE or DELETE policies are created.
-- Therefore, visitors cannot change video records through the public API.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-videos',
  'portfolio-videos',
  true,
  524288000,
  array['video/mp4','video/webm','video/quicktime','video/x-msvideo','video/x-matroska']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Do not add public upload/delete policies.
-- Edge Function uses the service_role key on the server to manage files.