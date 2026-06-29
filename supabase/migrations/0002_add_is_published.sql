-- Migration: add the Explore "publish" flag, distinct from link-readable is_public.
-- Safe/idempotent — run in the Supabase SQL editor on an existing project.
-- (Fresh projects can just run supabase/schema.sql instead.)

alter table public.diagrams add column if not exists is_published boolean not null default false;

create index if not exists diagrams_published_idx on public.diagrams (is_published, updated_at desc);

drop policy if exists "read public" on public.diagrams;
create policy "read public" on public.diagrams
  for select to anon, authenticated
  using (is_public = true or is_published = true);
