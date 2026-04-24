alter table public.competition_snapshots
  add column if not exists scorers jsonb not null default '[]'::jsonb;
