# Nerazzurri Fan Hub Architecture

## Data flow

1. Browser and React components never call API-Football directly.
2. Vercel Cron invokes internal route handlers under `/api/cron/*`.
3. Those handlers fetch from API-Football on the server only and write through Supabase.
4. Fresh payloads are stored in relational Supabase tables such as `teams`, `matches`, `articles`, `predictions`, and `comments`.
5. Pages in `app/(main)` and client hooks read only from Supabase-backed app routes.

## Route groups

- `app/(auth)` contains `login` and `register`.
- `app/(main)` contains the shared matchday layout plus `news`, `matches`, `predict`, `leaderboard`, `forum`, and `profile/[username]`.

## Layered caching

- Layer 1: API-Football is the upstream source of truth.
- Layer 2: Supabase is the persistent cache and quota shield.
- Layer 3: Next.js page revalidation and route-level cache headers reduce repeated reads.
- Layer 4: Client hooks such as `useLiveMatch` talk only to internal `/api/*` routes backed by Supabase.

## Active season resolution

- Default active season follows API-Football conventions, meaning `2025/26` is stored as `2025`.
- Keep `API_FOOTBALL_SEASON_OVERRIDE` empty for normal current-season operation.
- Sync tries `API_FOOTBALL_SEASON_OVERRIDE` first only when you intentionally want historical/demo data.
- If no override exists, the server tries to read the current league season from API-Football metadata.
- If metadata is unavailable, the server falls back to a local date-based season guess.
- If a lower-tier API-Football plan rejects the active season, the app keeps current-season UI alive from Supabase cache or official Inter seed data instead of forcing an older season into the main cache.

## Scheduling

- Vercel Hobby compatible schedule:
  - `/api/cron/sync-fixtures` daily at `22:30 UTC` (`05:30 WIB`)
  - `/api/cron/score-matches` daily at `22:40 UTC` (`05:40 WIB`)
  - `/api/cron/sync-competitions` daily at `22:50 UTC` (`05:50 WIB`)
- Jika ingin live score menit-ke-menit di production, gunakan Vercel Pro atau scheduler eksternal karena Hobby hanya mengizinkan cron maksimal sekali per hari.

## Security

- Set `CRON_SECRET` in Vercel so cron requests arrive with `Authorization: Bearer <secret>`.
- Keep `SUPABASE_SERVICE_ROLE_KEY` server-only.
- Keep `API_FOOTBALL_KEY` server-only.
- User writes from browser-facing routes should go through the authenticated Supabase server client so RLS still applies.

## Official bootstrap data

- Initial fixtures and editorial seed content are based on official Inter references:
  - `https://www.inter.it/en/matches`
  - `https://www.inter.it/en/news`
  - `https://www.inter.it/en/discover-inter`
- Bootstrap integer IDs for `api_football_id` and `api_fixture_id` are placeholder development values until final API-Football mapping is connected.

## Recommended environment variables

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `API_FOOTBALL_BASE_URL`
- `API_FOOTBALL_KEY`
- `API_FOOTBALL_SEASON_OVERRIDE` optional and sebaiknya tetap kosong kecuali Anda memang ingin demo historis
- `CRON_SECRET`
