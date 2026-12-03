-- WindView: run once in Supabase → SQL Editor → New query → Run.
-- One row holds the latest hourly forecast (wind, waves, tide) for every spot, written every few
-- hours by the GitHub Action and read by the site.

create table if not exists public.forecast_snapshot (
  id          smallint primary key default 1 check (id = 1),
  fetched_at  timestamptz not null,
  fresh       integer     not null default 0,
  total       integer     not null default 0,
  forecast    jsonb       not null
);

-- Anyone may read the snapshot (it is public forecast data); only the secret key may write it.
-- New Supabase projects grant no table privileges by default, so grant them explicitly.
grant select on public.forecast_snapshot to anon, authenticated;
grant select, insert, update on public.forecast_snapshot to service_role;
alter table public.forecast_snapshot enable row level security;

drop policy if exists "forecast is public" on public.forecast_snapshot;
create policy "forecast is public"
  on public.forecast_snapshot
  for select
  to anon, authenticated
  using (true);
