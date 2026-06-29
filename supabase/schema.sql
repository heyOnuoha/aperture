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
  credits_refreshed_on date not null default current_date,
  is_admin             boolean not null default false
);
alter table public.profiles add column if not exists is_admin boolean not null default false;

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

-- ── admin: view all users + grant credits ───────────────────────────────────
create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public stable as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.admin_list_users()
returns table (id uuid, email text, credits int, is_admin boolean, refreshed_on date)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized'; end if;
  return query
    select p.id, u.email::text, p.credits, p.is_admin, p.credits_refreshed_on
    from public.profiles p join auth.users u on u.id = p.id
    order by u.created_at desc;
end $$;

create or replace function public.admin_add_credits(target uuid, amount int)
returns int language plpgsql security definer set search_path = public as $$
declare newbal int;
begin
  if not public.is_admin() then raise exception 'not authorized'; end if;
  insert into public.profiles (id) values (target) on conflict (id) do nothing;
  update public.profiles set credits = greatest(0, credits + amount) where id = target returning credits into newbal;
  return newbal;
end $$;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_add_credits(uuid, int) to authenticated;

-- make yourself admin (edit the email):
insert into public.profiles (id, is_admin)
select id, true from auth.users where email = 'favouronu@gmail.com'
on conflict (id) do update set is_admin = true;

-- ── public author identity (usernames + display names) ───────────────────────
alter table public.profiles add column if not exists username     text;
alter table public.profiles add column if not exists display_name text;
create unique index if not exists profiles_username_key on public.profiles (username);

create or replace function public.public_authors(ids uuid[])
returns table (id uuid, username text, display_name text)
language sql security definer set search_path = public stable as $$
  select id, username, display_name from public.profiles where id = any(ids);
$$;

create or replace function public.set_profile(p_username text, p_display_name text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  insert into public.profiles (id) values (auth.uid()) on conflict (id) do nothing;
  update public.profiles
     set username = nullif(trim(p_username), ''), display_name = nullif(trim(p_display_name), '')
   where id = auth.uid();
end $$;

grant execute on function public.public_authors(uuid[]) to anon, authenticated;
grant execute on function public.set_profile(text, text) to authenticated;
