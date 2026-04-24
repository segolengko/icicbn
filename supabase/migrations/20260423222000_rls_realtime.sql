alter table public.profiles enable row level security;
alter table public.teams enable row level security;
alter table public.user_favorite_teams enable row level security;
alter table public.matches enable row level security;
alter table public.articles enable row level security;
alter table public.predictions enable row level security;
alter table public.comments enable row level security;

drop policy if exists "profiles_public_read" on public.profiles;
create policy "profiles_public_read"
  on public.profiles
  for select
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own"
  on public.profiles
  for delete
  to authenticated
  using (auth.uid() = id);

drop policy if exists "teams_public_read" on public.teams;
create policy "teams_public_read"
  on public.teams
  for select
  using (true);

drop policy if exists "favorites_select_own" on public.user_favorite_teams;
create policy "favorites_select_own"
  on public.user_favorite_teams
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "favorites_insert_own" on public.user_favorite_teams;
create policy "favorites_insert_own"
  on public.user_favorite_teams
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "favorites_delete_own" on public.user_favorite_teams;
create policy "favorites_delete_own"
  on public.user_favorite_teams
  for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "matches_public_read" on public.matches;
create policy "matches_public_read"
  on public.matches
  for select
  using (true);

drop policy if exists "articles_public_read_published" on public.articles;
create policy "articles_public_read_published"
  on public.articles
  for select
  using (published = true);

drop policy if exists "articles_insert_own" on public.articles;
create policy "articles_insert_own"
  on public.articles
  for insert
  to authenticated
  with check (auth.uid() = author_id);

drop policy if exists "articles_update_own" on public.articles;
create policy "articles_update_own"
  on public.articles
  for update
  to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

drop policy if exists "articles_delete_own" on public.articles;
create policy "articles_delete_own"
  on public.articles
  for delete
  to authenticated
  using (auth.uid() = author_id);

drop policy if exists "predictions_select_own" on public.predictions;
create policy "predictions_select_own"
  on public.predictions
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "predictions_insert_own" on public.predictions;
create policy "predictions_insert_own"
  on public.predictions
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "predictions_update_own" on public.predictions;
create policy "predictions_update_own"
  on public.predictions
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "predictions_delete_own" on public.predictions;
create policy "predictions_delete_own"
  on public.predictions
  for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "comments_public_read" on public.comments;
create policy "comments_public_read"
  on public.comments
  for select
  using (true);

drop policy if exists "comments_insert_own" on public.comments;
create policy "comments_insert_own"
  on public.comments
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "comments_update_own" on public.comments;
create policy "comments_update_own"
  on public.comments
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "comments_delete_own" on public.comments;
create policy "comments_delete_own"
  on public.comments
  for delete
  to authenticated
  using (auth.uid() = user_id);

create index if not exists comments_match_id_idx
  on public.comments(match_id);

alter table public.matches replica identity full;
alter table public.comments replica identity full;

do $$
begin
  if exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) then
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'matches'
    ) then
      alter publication supabase_realtime add table public.matches;
    end if;

    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'comments'
    ) then
      alter publication supabase_realtime add table public.comments;
    end if;
  end if;
end
$$;
