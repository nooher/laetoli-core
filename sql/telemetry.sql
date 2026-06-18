-- Shared telemetry sink (see @laetoli/core TELEMETRY_SQL). Anon INSERT-only RLS.
create table if not exists public.telemetry_events (
  id         bigint generated always as identity primary key,
  level      text not null check (level in ('error','warn','info','event')),
  message    text not null,
  context    jsonb,
  release    text,
  url        text,
  at         timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists telemetry_events_at_idx    on public.telemetry_events (at desc);
create index if not exists telemetry_events_level_idx on public.telemetry_events (level);
alter table public.telemetry_events enable row level security;
drop policy if exists telemetry_insert on public.telemetry_events;
create policy telemetry_insert on public.telemetry_events
  for insert to anon, authenticated with check (true);
