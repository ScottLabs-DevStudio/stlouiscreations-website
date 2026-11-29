create table if not exists processed_stripe_events (
  stripe_session_id text primary key,
  status text not null default 'pending' check (status in ('pending', 'done')),
  processed_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists processed_stripe_events_status_idx
  on processed_stripe_events (status);

create index if not exists processed_stripe_events_processed_at_idx
  on processed_stripe_events (processed_at desc);