-- Admin: an is_admin flag + admin-only functions to view all users and grant
-- credits. Run in the SQL editor. Idempotent.

alter table public.profiles add column if not exists is_admin boolean not null default false;

-- caller's admin status (used by the UI + as a guard inside admin functions)
create or replace function public.is_admin()
returns boolean
language sql security definer set search_path = public stable as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- all users with email + balance (admin only)
create or replace function public.admin_list_users()
returns table (id uuid, email text, credits int, is_admin boolean, refreshed_on date)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized'; end if;
  return query
    select p.id, u.email::text, p.credits, p.is_admin, p.credits_refreshed_on
    from public.profiles p
    join auth.users u on u.id = p.id
    order by u.created_at desc;
end $$;

-- add (or subtract) credits for a user (admin only); returns the new balance
create or replace function public.admin_add_credits(target uuid, amount int)
returns int
language plpgsql security definer set search_path = public as $$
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

-- ── Bootstrap your own account as admin (edit the email if needed) ───────────
insert into public.profiles (id, is_admin)
select id, true from auth.users where email = 'favouronu@gmail.com'
on conflict (id) do update set is_admin = true;
