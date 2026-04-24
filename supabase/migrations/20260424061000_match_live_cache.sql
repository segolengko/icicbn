alter table public.matches
  add column if not exists venue text,
  add column if not exists status_long text,
  add column if not exists elapsed integer,
  add column if not exists live_events jsonb not null default '[]'::jsonb,
  add column if not exists live_statistics jsonb not null default '[]'::jsonb;
