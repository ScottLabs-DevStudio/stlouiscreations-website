-- Filament Guide lead capture. Not applied automatically: review, then apply to
-- the intended Supabase project with `supabase db push` or the SQL editor.
-- This is separate from db/migrations, which `npm run db:migrate` applies to the
-- Neon DATABASE_URL.
--
-- RLS is enabled with no policies, so the anon and authenticated roles cannot
-- read or write these tables. Only the server route, using the service role
-- key (which bypasses RLS), inserts rows.

create table if not exists public.filament_guide_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  company text check (company is null or char_length(company) <= 160),
  need text not null check (char_length(need) between 1 and 2000),
  source text not null default 'filament-guide-page' check (char_length(source) <= 64),
  user_agent text check (user_agent is null or char_length(user_agent) <= 512)
);

alter table public.filament_guide_leads enable row level security;
revoke all on table public.filament_guide_leads from anon, authenticated;

create index if not exists filament_guide_leads_created_at_idx
  on public.filament_guide_leads (created_at desc);

-- Per-IP rate limit for the lead route. key_hash is an HMAC of the client IP,
-- so raw addresses are never stored.
create table if not exists public.filament_guide_rate_limit_events (
  id bigint generated always as identity primary key,
  key_hash text not null check (char_length(key_hash) = 64),
  created_at timestamptz not null default now()
);

alter table public.filament_guide_rate_limit_events enable row level security;
revoke all on table public.filament_guide_rate_limit_events from anon, authenticated;

create index if not exists filament_guide_rate_limit_events_key_created_idx
  on public.filament_guide_rate_limit_events (key_hash, created_at desc);

-- Count and record in one transaction under a per-key lock so concurrent
-- submissions from one client cannot all pass the same count.
create or replace function public.filament_guide_consume_rate_limit(
  p_key_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  recent integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('filament_guide_rate_limit:' || p_key_hash, 0));
  select count(*) into recent
    from public.filament_guide_rate_limit_events
    where key_hash = p_key_hash
      and created_at >= now() - make_interval(secs => p_window_seconds);
  if recent >= p_limit then
    return false;
  end if;
  insert into public.filament_guide_rate_limit_events (key_hash) values (p_key_hash);
  return true;
end;
$$;

revoke all on function public.filament_guide_consume_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.filament_guide_consume_rate_limit(text, integer, integer) to service_role;
