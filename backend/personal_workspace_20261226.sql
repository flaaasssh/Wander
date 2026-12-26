create table public.personal_workspace (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision integer not null default 1 check (revision > 0),
 payload jsonb not null check (jsonb_typeof(payload) = 'object' and pg_column_size(payload) <= 524288),
 updated_at timestamptz not null default now()
);
alter table public.personal_workspace enable row level security;
revoke all on public.personal_workspace from public, anon, authenticated;
grant select, insert, update on public.personal_workspace to authenticated;
create policy workspace_read on public.personal_workspace for select to authenticated using ((select auth.uid()) = user_id);
create policy workspace_insert on public.personal_workspace for insert to authenticated with check ((select auth.uid()) = user_id);
create policy workspace_update on public.personal_workspace for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
