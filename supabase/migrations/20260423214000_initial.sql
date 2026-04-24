create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  avatar_url text,
  bio text,
  created_at timestamptz default now()
);

create table if not exists public.teams (
  id uuid primary key default uuid_generate_v4(),
  api_football_id integer unique not null,
  name text not null,
  logo_url text,
  country text,
  league_id integer,
  updated_at timestamptz default now()
);

create table if not exists public.user_favorite_teams (
  user_id uuid references public.profiles(id) on delete cascade,
  team_id uuid references public.teams(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, team_id)
);

create table if not exists public.matches (
  id uuid primary key default uuid_generate_v4(),
  api_fixture_id integer unique not null,
  home_team_id uuid references public.teams(id),
  away_team_id uuid references public.teams(id),
  home_score integer,
  away_score integer,
  status text,
  match_date timestamptz,
  league_id integer,
  season integer,
  updated_at timestamptz default now()
);

create table if not exists public.articles (
  id uuid primary key default uuid_generate_v4(),
  author_id uuid references public.profiles(id) on delete set null,
  team_id uuid references public.teams(id) on delete set null,
  title text not null,
  slug text unique not null,
  body text,
  cover_url text,
  published boolean default false,
  views integer default 0,
  created_at timestamptz default now()
);

create table if not exists public.predictions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade,
  match_id uuid references public.matches(id) on delete cascade,
  home_score integer not null,
  away_score integer not null,
  points integer default 0,
  created_at timestamptz default now(),
  unique (user_id, match_id)
);

create table if not exists public.comments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade,
  article_id uuid references public.articles(id) on delete cascade,
  match_id uuid references public.matches(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  body text not null,
  created_at timestamptz default now(),
  check (article_id is not null or match_id is not null)
);

create index if not exists matches_status_match_date_idx
  on public.matches(status, match_date);

create index if not exists predictions_match_id_idx
  on public.predictions(match_id);

create index if not exists comments_article_id_idx
  on public.comments(article_id);

create index if not exists articles_search_idx
  on public.articles using gin(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(body, '')));
