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

-- ── credits: per-user AI allowance with a daily refill ───────────────────────
create table if not exists public.profiles (
  id                   uuid primary key references auth.users (id) on delete cascade,
  credits              int  not null default 20,
  credits_refreshed_on date not null default current_date
);

alter table public.profiles enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated using (auth.uid() = id);

create or replace function public.consume_credit(cost int)
returns int
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); cur int; refreshed date; daily int := 20;
begin
  if uid is null then return -1; end if;
  insert into public.profiles (id) values (uid) on conflict (id) do nothing;
  select credits, credits_refreshed_on into cur, refreshed from public.profiles where id = uid for update;
  if refreshed is null or refreshed < current_date then cur := daily; refreshed := current_date; end if;
  if cur < cost then
    update public.profiles set credits = cur, credits_refreshed_on = refreshed where id = uid;
    return -1;
  end if;
  update public.profiles set credits = cur - cost, credits_refreshed_on = refreshed where id = uid;
  return cur - cost;
end $$;

create or replace function public.current_credits()
returns int
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); cur int; refreshed date; daily int := 20;
begin
  if uid is null then return null; end if;
  insert into public.profiles (id) values (uid) on conflict (id) do nothing;
  select credits, credits_refreshed_on into cur, refreshed from public.profiles where id = uid;
  if refreshed is null or refreshed < current_date then return daily; end if;
  return cur;
end $$;

grant execute on function public.consume_credit(int) to authenticated;
grant execute on function public.current_credits() to authenticated;
