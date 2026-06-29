-- Aperture — persistence schema (Phase 3)
-- Run in the Supabase SQL editor (or `supabase db push`).

-- ── profiles ────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text unique,
  display_name text,
  created_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles are readable by everyone" on public.profiles;
create policy "profiles are readable by everyone"
  on public.profiles for select using (true);

drop policy if exists "users manage their own profile" on public.profiles;
create policy "users manage their own profile"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- auto-create a profile row when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, split_part(new.email, '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── diagrams ────────────────────────────────────────────────────────────────
create table if not exists public.diagrams (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null references auth.users (id) on delete cascade,
  title      text not null default 'Untitled',
  data       jsonb not null,
  is_public  boolean not null default false,
  share_id   text unique not null default replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists diagrams_owner_idx on public.diagrams (owner, updated_at desc);
create index if not exists diagrams_public_idx on public.diagrams (is_public, updated_at desc);

alter table public.diagrams enable row level security;

drop policy if exists "owners read their diagrams" on public.diagrams;
create policy "owners read their diagrams"
  on public.diagrams for select using (auth.uid() = owner);

drop policy if exists "public diagrams are readable" on public.diagrams;
create policy "public diagrams are readable"
  on public.diagrams for select using (is_public = true);

drop policy if exists "owners insert their diagrams" on public.diagrams;
create policy "owners insert their diagrams"
  on public.diagrams for insert with check (auth.uid() = owner);

drop policy if exists "owners update their diagrams" on public.diagrams;
create policy "owners update their diagrams"
  on public.diagrams for update using (auth.uid() = owner) with check (auth.uid() = owner);

drop policy if exists "owners delete their diagrams" on public.diagrams;
create policy "owners delete their diagrams"
  on public.diagrams for delete using (auth.uid() = owner);

-- keep updated_at fresh
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists diagrams_touch_updated_at on public.diagrams;
create trigger diagrams_touch_updated_at
  before update on public.diagrams
  for each row execute function public.touch_updated_at();
