create table if not exists public.competition_snapshots (
  id uuid primary key default uuid_generate_v4(),
  club_slug text not null,
  team_name text not null,
  competition_code text not null,
  competition_name text not null,
  competition_type text not null,
  area_name text not null default 'Kompetisi resmi',
  season_label text not null default '-',
  current_matchday text not null default '-',
  stage_label text not null default '-',
  summary text not null default '',
  note text not null default '',
  source_name text not null default 'football-data.org',
  source_url text,
  standings jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  unique (club_slug, competition_code)
);

create index if not exists competition_snapshots_club_slug_idx
  on public.competition_snapshots(club_slug);

alter table public.competition_snapshots enable row level security;

drop policy if exists "competition_snapshots_public_read" on public.competition_snapshots;
create policy "competition_snapshots_public_read"
  on public.competition_snapshots
  for select
  using (true);
