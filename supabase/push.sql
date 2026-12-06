-- WindView wind-alert notifications: run once in Supabase → SQL Editor → New query → Run (safe to run again).
-- Needs accounts.sql first (it creates the alerts table these notifications come from).

-- The phones that may receive notifications: one row per app install, written by the app itself
-- after the rider allows notifications. The token is what Apple (APNs) or Google (FCM) gives that
-- install; it identifies the phone, not the person, and stops working when the app is removed.
create table if not exists public.push_tokens (
  token       text primary key check (char_length(token) between 20 and 400),
  user_id     uuid not null references auth.users (id) on delete cascade,
  platform    text not null check (platform in ('ios', 'android')),
  lang        text check (char_length(lang) <= 5),
  updated_at  timestamptz not null default now()
);
create index if not exists push_tokens_user on public.push_tokens (user_id);
grant select, insert, update, delete on public.push_tokens to authenticated;
alter table public.push_tokens enable row level security;
drop policy if exists "own push tokens" on public.push_tokens;
create policy "own push tokens" on public.push_tokens for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Which alerts were already sent, so a rider gets at most one notification per spot per day.
-- Only the sender (secret key) reads and writes it; old rows can be deleted at any time.
create table if not exists public.alert_log (
  user_id  uuid not null references auth.users (id) on delete cascade,
  spot_id  text not null,
  day      date not null,
  sent_at  timestamptz not null default now(),
  primary key (user_id, spot_id, day)
);
alter table public.alert_log enable row level security;
