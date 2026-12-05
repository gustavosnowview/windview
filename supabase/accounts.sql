-- WindView accounts: run once in Supabase → SQL Editor → New query → Run (safe to run again).
-- Sign-in itself is Supabase Auth (email link, later Google). These tables hold what a rider keeps
-- in the account. Row-level security: each signed-in user reads and writes only their own rows.

-- Rider profile: drives the kite/wing size advice and the home spot on the front page.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  weight_kg   smallint check (weight_kg between 30 and 150),
  sports      text[]   not null default '{}' check (sports <@ array['kite', 'wind', 'wing']::text[]),
  level       text     check (level in ('beginner', 'intermediate', 'advanced')),
  home_spot   text,
  lang        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Favourite spots, the same list the site keeps in the browser, synced to the account.
create table if not exists public.favorites (
  user_id     uuid not null references auth.users (id) on delete cascade,
  spot_id     text not null,
  created_at  timestamptz not null default now(),
  primary key (user_id, spot_id)
);

-- Wind alerts the rider asked for ("tell me when this spot gets 18+ knots"). Sending them is the
-- next phase; asking already works so we learn which spots people want.
create table if not exists public.alerts (
  user_id     uuid not null references auth.users (id) on delete cascade,
  spot_id     text not null,
  min_kn      smallint not null default 18 check (min_kn between 8 and 40),
  created_at  timestamptz not null default now(),
  primary key (user_id, spot_id)
);

grant select, insert, update, delete on public.profiles, public.favorites, public.alerts to authenticated;
alter table public.profiles  enable row level security;
alter table public.favorites enable row level security;
alter table public.alerts    enable row level security;

drop policy if exists "own profile"   on public.profiles;
drop policy if exists "own favorites" on public.favorites;
drop policy if exists "own alerts"    on public.alerts;
create policy "own profile"   on public.profiles  for all to authenticated using (id = auth.uid())      with check (id = auth.uid());
create policy "own favorites" on public.favorites for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own alerts"    on public.alerts    for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Which sign-up invitations work: anonymous counts only (no user id, no IP, nothing personal).
-- Anyone may add a row; nobody can read them through the API (only the dashboard / secret key).
create table if not exists public.cta_events (
  id          bigint generated always as identity primary key,
  cta         text not null check (cta in ('alert', 'kite', 'fav', 'days', 'banner', 'header')),
  action      text not null check (action in ('view', 'click', 'signup')),
  lang        text check (char_length(lang) <= 5),
  created_at  timestamptz not null default now()
);
grant insert on public.cta_events to anon, authenticated;
alter table public.cta_events enable row level security;
drop policy if exists "anyone can count" on public.cta_events;
create policy "anyone can count" on public.cta_events for insert to anon, authenticated with check (true);

-- "Delete my account" button: removes the signed-in user (profile, favourites and alerts go with
-- it through ON DELETE CASCADE). Runs with owner rights but only ever deletes auth.uid().
create or replace function public.delete_my_account()
returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
