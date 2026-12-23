-- Supabase PostgreSQL migration. Apply only to a configured project.
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check (char_length(display_name) between 1 and 80),
 bio text not null default ''
);
create table public.shared_trips (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null check (char_length(name) between 1 and 150),
 start_date date not null, end_date date not null,
 check (end_date >= start_date)
);
create table public.trip_members (
 trip_id uuid references public.shared_trips(id) on delete cascade,
 user_id uuid references auth.users(id) on delete cascade,
 role text not null check (role in ('editor','viewer')),
 primary key(trip_id,user_id)
);
create table public.trip_items (
 id uuid primary key default gen_random_uuid(),
 trip_id uuid not null references public.shared_trips(id) on delete cascade,
 author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 kind text not null check(kind in ('place','activity','hotel','transport')),
 title text not null check(char_length(title) between 1 and 200),
 place_id text, source_url text, day date, notes text not null default '',
 created_at timestamptz not null default now()
);
create table public.personal_saves (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 place_id text not null, primary key(user_id,place_id)
);
create table public.trip_invites (
 token uuid primary key default gen_random_uuid(),
 trip_id uuid not null references public.shared_trips(id) on delete cascade,
 role text not null check(role in ('editor','viewer')),
 expires_at timestamptz not null default now()+interval '7 days'
);
create schema if not exists private;
grant usage on schema private to authenticated;
create function private.owns_trip(t uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.shared_trips where id=t and owner_id=auth.uid())
$$;
create function private.can_access_trip(t uuid, editing boolean default false) returns boolean language sql stable security definer set search_path='' as $$
 select private.owns_trip(t) or exists(select 1 from public.trip_members where trip_id=t and user_id=auth.uid() and (not editing or role='editor'))
$$;
alter table public.profiles enable row level security;
alter table public.shared_trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.trip_items enable row level security;
alter table public.personal_saves enable row level security;
alter table public.trip_invites enable row level security;
create policy own_profile on public.profiles for all to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy trip_read on public.shared_trips for select to authenticated using(private.can_access_trip(id));
create policy trip_create on public.shared_trips for insert to authenticated with check(owner_id=auth.uid());
create policy trip_update on public.shared_trips for update to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy trip_delete on public.shared_trips for delete to authenticated using(owner_id=auth.uid());
create policy members_read on public.trip_members for select to authenticated using(private.can_access_trip(trip_id));
create policy members_manage on public.trip_members for all to authenticated using(private.owns_trip(trip_id)) with check(private.owns_trip(trip_id));
create policy items_read on public.trip_items for select to authenticated using(private.can_access_trip(trip_id));
create policy items_add on public.trip_items for insert to authenticated with check(private.can_access_trip(trip_id,true) and author_id=auth.uid());
create policy items_delete on public.trip_items for delete to authenticated using(private.owns_trip(trip_id) or (author_id=auth.uid() and private.can_access_trip(trip_id,true)));
create policy saves_private on public.personal_saves for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy invites_owner on public.trip_invites for all to authenticated using(private.owns_trip(trip_id)) with check(private.owns_trip(trip_id));
create function public.join_trip(invite_token uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare invitation public.trip_invites%rowtype;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 select * into invitation from public.trip_invites where token=invite_token and expires_at>now();
 if not found then raise exception 'Invalid or expired invitation'; end if;
 if not private.owns_trip(invitation.trip_id) then
 insert into public.trip_members(trip_id,user_id,role) values(invitation.trip_id,auth.uid(),invitation.role) on conflict do nothing;
 end if;
 return invitation.trip_id;
end;
$$;
revoke all on function public.join_trip(uuid) from public,anon;
grant execute on function public.join_trip(uuid) to authenticated;

create table public.trip_votes (item_id uuid references public.trip_items(id) on delete cascade,user_id uuid default auth.uid() references auth.users(id) on delete cascade,primary key(item_id,user_id));
alter table public.trip_votes enable row level security;
create policy vote_read on public.trip_votes for select to authenticated using(exists(select 1 from public.trip_items i where i.id=trip_votes.item_id and private.can_access_trip(i.trip_id)));
create policy vote_add on public.trip_votes for insert to authenticated with check(user_id=auth.uid() and exists(select 1 from public.trip_items i where i.id=trip_votes.item_id and private.can_access_trip(i.trip_id,true)));
create policy vote_delete on public.trip_votes for delete to authenticated using(user_id=auth.uid());
revoke all on function private.owns_trip(uuid),private.can_access_trip(uuid,boolean) from public,anon;
grant execute on function private.owns_trip(uuid),private.can_access_trip(uuid,boolean) to authenticated;
grant select,insert,update,delete on public.profiles,public.shared_trips,public.trip_members,public.trip_items,public.trip_invites,public.personal_saves,public.trip_votes to authenticated;
revoke execute on function public.join_trip(uuid) from public, anon;
grant execute on function public.join_trip(uuid) to authenticated;
revoke update on public.trip_items from authenticated;
grant update(kind,title,place_id,source_url,day,notes) on public.trip_items to authenticated;
create policy items_update on public.trip_items for update to authenticated
using (private.owns_trip(trip_id) or (author_id=auth.uid() and private.can_access_trip(trip_id,true)))
with check (private.owns_trip(trip_id) or (author_id=auth.uid() and private.can_access_trip(trip_id,true)));
create function private.trip_people(t uuid) returns table(user_id uuid, role text, display_name text)
language sql stable security definer set search_path='' as $$
 select s.owner_id,'owner'::text,coalesce(p.display_name,'Trip owner') from public.shared_trips s left join public.profiles p on p.id=s.owner_id where s.id=t and auth.uid() is not null and private.can_access_trip(t)
 union all
 select m.user_id,m.role,coalesce(p.display_name,'Traveller') from public.trip_members m left join public.profiles p on p.id=m.user_id where m.trip_id=t and auth.uid() is not null and private.can_access_trip(t)
$$;
revoke all on function private.trip_people(uuid) from public,anon;
grant execute on function private.trip_people(uuid) to authenticated;
create function public.trip_people(t uuid) returns table(user_id uuid, role text, display_name text)
language sql stable security invoker set search_path='' as $$ select * from private.trip_people(t) $$;
revoke all on function public.trip_people(uuid) from public,anon;
grant execute on function public.trip_people(uuid) to authenticated;
alter function public.join_trip(uuid) set schema private;
create function public.join_trip(invite_token uuid) returns uuid language sql security invoker set search_path='' as $$select private.join_trip(invite_token)$$;
revoke all on function public.join_trip(uuid) from public,anon;
grant execute on function public.join_trip(uuid) to authenticated;
revoke all on function private.join_trip(uuid) from public,anon;
grant execute on function private.join_trip(uuid) to authenticated;
revoke update on public.trip_members from authenticated;
grant update(role) on public.trip_members to authenticated;
