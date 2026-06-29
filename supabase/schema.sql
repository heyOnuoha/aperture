-- Aperture schema — paste into the Supabase SQL editor and Run (one-time setup).
-- Idempotent: safe to run more than once.

create table if not exists public.diagrams (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null references auth.users (id) on delete cascade,
  title      text not null default 'Untitled',
  data       jsonb not null,
  is_public  boolean not null default false,  -- readable by anyone with the link (view or live-collab)
  is_published boolean not null default false, -- listed on the public Explore feed (view + clone)
  share_id   text not null unique default replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- upgrade existing tables (no-op on a fresh create)
alter table public.diagrams add column if not exists is_published boolean not null default false;

create index if not exists diagrams_owner_idx     on public.diagrams (owner, updated_at desc);
create index if not exists diagrams_published_idx on public.diagrams (is_published, updated_at desc);

alter table public.diagrams enable row level security;

drop policy if exists "read own"     on public.diagrams;
drop policy if exists "read public"  on public.diagrams;
drop policy if exists "insert own"   on public.diagrams;
drop policy if exists "update own"   on public.diagrams;
drop policy if exists "delete own"   on public.diagrams;

create policy "read own"    on public.diagrams for select to authenticated        using (auth.uid() = owner);
create policy "read public" on public.diagrams for select to anon, authenticated  using (is_public = true or is_published = true);
create policy "insert own"  on public.diagrams for insert to authenticated        with check (auth.uid() = owner);
create policy "update own"  on public.diagrams for update to authenticated        using (auth.uid() = owner) with check (auth.uid() = owner);
create policy "delete own"  on public.diagrams for delete to authenticated        using (auth.uid() = owner);

-- Realtime is OPTIONAL — it only adds live cross-tab/user updates. The app works
-- without it. This is swallowed if unavailable so setup never fails.
do $$
begin
  alter publication supabase_realtime add table public.diagrams;
exception when others then null;
end $$;
