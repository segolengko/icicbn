update public.matches
set season = 2025
where api_fixture_id in (960001, 960002, 960003, 960004, 960005)
  and season = 2026;
