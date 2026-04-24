alter table public.matches
  add column if not exists competition_name text;

update public.matches
set competition_name = 'Serie A'
where competition_name is null
  and league_id = 135;
