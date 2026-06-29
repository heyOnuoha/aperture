-- Credits: per-user AI prompt allowance with a daily refill. Run in the SQL editor.
-- Idempotent.

create table if not exists public.profiles (
  id                  uuid primary key references auth.users (id) on delete cascade,
  credits             int  not null default 20,
  credits_refreshed_on date not null default current_date
);

alter table public.profiles enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated using (auth.uid() = id);

-- Atomically refill (once/day to 20), then spend `cost`. Returns remaining,
-- or -1 if there isn't enough. Pass a negative cost to refund. SECURITY DEFINER
-- so it can ensure the row + write regardless of RLS; scoped to auth.uid().
create or replace function public.consume_credit(cost int)
returns int
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); cur int; refreshed date; daily int := 20;
begin
  if uid is null then return -1; end if;
  insert into public.profiles (id) values (uid) on conflict (id) do nothing;
  select credits, credits_refreshed_on into cur, refreshed from public.profiles where id = uid for update;
  if refreshed is null or refreshed < current_date then
    cur := daily; refreshed := current_date;
  end if;
  if cur < cost then
    update public.profiles set credits = cur, credits_refreshed_on = refreshed where id = uid;
    return -1;
  end if;
  update public.profiles set credits = cur - cost, credits_refreshed_on = refreshed where id = uid;
  return cur - cost;
end $$;

-- Refill-aware balance for display (does not spend).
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
