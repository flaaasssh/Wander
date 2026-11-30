-- WANDER account foundation (Milestone M1, first increment)
-- Run from the Supabase SQL editor or via Supabase CLI migrations.
-- Never expose the service role key to Expo/web clients.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.saved_places (
  user_id uuid not null references auth.users(id) on delete cascade,
  place_id text not null check (char_length(place_id) between 1 and 128),
  saved_at timestamptz not null default now(),
  primary key (user_id, place_id)
);
create index if not exists saved_places_user_date_idx on public.saved_places(user_id, saved_at desc);

create table if not exists public.user_collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 60),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create index if not exists user_collections_user_idx on public.user_collections(user_id);
create unique index if not exists user_collections_name_unique_idx on public.user_collections(user_id, lower(name));

create table if not exists public.user_collection_places (
  user_id uuid not null,
  collection_id uuid not null,
  place_id text not null check (char_length(place_id) between 1 and 128),
  added_at timestamptz not null default now(),
  primary key(collection_id, place_id),
  foreign key(collection_id,user_id) references public.user_collections(id,user_id) on delete cascade
);

create table if not exists public.user_source_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  canonical_key text not null check (char_length(canonical_key) between 1 and 2048),
  source_url text,
  source_text text,
  title text check (char_length(title) <= 120),
  place_id text,
  status text not null default 'needs_review'
    check(status in ('needs_review','ready','saved')),
  created_at timestamptz not null default now(),
  unique(user_id, canonical_key)
);
create index if not exists source_links_user_date_idx on public.user_source_links(user_id,created_at desc);

alter table public.profiles enable row level security;
alter table public.saved_places enable row level security;
alter table public.user_collections enable row level security;
alter table public.user_collection_places enable row level security;
alter table public.user_source_links enable row level security;

-- Permissive policies are per-action and enforce ownership: no global unauthenticated read/write.
create policy "profile_self_select" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "profile_self_insert" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "profile_self_update" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "profile_self_delete" on public.profiles for delete to authenticated using (id = (select auth.uid()));

create policy "saved_self_select" on public.saved_places for select to authenticated using (user_id = (select auth.uid()));
create policy "saved_self_insert" on public.saved_places for insert to authenticated with check (user_id = (select auth.uid()));
create policy "saved_self_delete" on public.saved_places for delete to authenticated using (user_id = (select auth.uid()));

create policy "collections_self_all" on public.user_collections for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "collection_places_self_all" on public.user_collection_places for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "source_links_self_all" on public.user_source_links for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Do not create public policies for private user information.
-- Authentication, initial sync, conflict resolution and tests are a separate PR.
