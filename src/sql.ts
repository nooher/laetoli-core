/**
 * Canonical SQL for the shared `telemetry_events` table. Apps copy this into a
 * migration (or import the string). RLS: anon/authenticated INSERT only — the
 * browser reports but can never read the stream; only service_role can SELECT.
 */
export const TELEMETRY_SQL = `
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
`.trim()

export const PLATFORM_CONFIG_SQL = `
create table if not exists public.platform_config (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.platform_config enable row level security;
drop policy if exists platform_config_read on public.platform_config;
create policy platform_config_read on public.platform_config
  for select to anon, authenticated using (true);
`.trim()
