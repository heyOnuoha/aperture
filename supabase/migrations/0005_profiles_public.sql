-- Public author identity: usernames + display names, with safe public read.
-- Edits go through a SECURITY DEFINER RPC (NOT an update policy) so users can
-- never write their own credits / is_admin. Run in the SQL editor. Idempotent.

alter table public.profiles add column if not exists username     text;
alter table public.profiles add column if not exists display_name text;
create unique index if not exists profiles_username_key on public.profiles (username);

-- Public lookup of author identity for a set of owner ids. Only exposes
-- username + display_name (never credits / is_admin). Readable by anyone.
create or replace function public.public_authors(ids uuid[])
returns table (id uuid, username text, display_name text)
language sql security definer set search_path = public stable as $$
  select id, username, display_name from public.profiles where id = any(ids);
$$;

-- Update only the caller's own name fields (credits/is_admin stay untouchable).
create or replace function public.set_profile(p_username text, p_display_name text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  insert into public.profiles (id) values (auth.uid()) on conflict (id) do nothing;
  update public.profiles
     set username = nullif(trim(p_username), ''),
         display_name = nullif(trim(p_display_name), '')
   where id = auth.uid();
end $$;

grant execute on function public.public_authors(uuid[]) to anon, authenticated;
grant execute on function public.set_profile(text, text) to authenticated;
