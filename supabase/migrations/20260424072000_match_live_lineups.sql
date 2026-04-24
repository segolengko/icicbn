alter table public.matches
  add column if not exists live_lineups jsonb not null default '[]'::jsonb,
  add column if not exists live_player_stats jsonb not null default '[]'::jsonb;
