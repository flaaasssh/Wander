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