import "server-only";

import { revalidatePath } from "next/cache";

import {
  fetchFixtureEvents,
  fetchFixtureLineups,
  fetchFixturePlayers,
  fetchFixtureStatistics,
  fetchCurrentLeagueSeason,
  fetchLeagueFixtures,
  fetchLeagueTeams,
  type ApiFootballFixtureEventItem,
  type ApiFootballFixtureItem,
  type ApiFootballFixtureLineupItem,
  type ApiFootballFixturePlayersItem,
  type ApiFootballFixtureStatisticsItem,
} from "@/lib/api-football/client";
import {
  officialInterSeedArticles,
  officialInterSeedLineupsByMatchId,
  officialInterSeedMatches,
  officialInterSeedPlayerStatsByMatchId,
  officialInterSeedTeams,
} from "@/lib/bootstrap/inter-data";
import { hasApiFootballEnv } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { calculatePredictionPoints } from "@/lib/utils/prediction-points";

const SERIE_A_LEAGUE_ID = 135;
const TEAM_CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 7;
const MATCH_CACHE_TTL_MS = 1000 * 60 * 60 * 6;
const NEAR_MATCH_CACHE_TTL_MS = 1000 * 60 * 10;
const LIVE_MATCH_CACHE_TTL_MS = 1000 * 60;
const PLACEHOLDER_TEAM_API_ID = 950000;
const PLACEHOLDER_FIXTURE_API_ID = 960000;

type TeamCacheRow = {
  id: string;
  name: string;
  api_football_id: number;
  league_id: number | null;
  updated_at: string | null;
};

type MatchCacheRow = {
  id: string;
  api_fixture_id: number;
  home_team_id: string | null;
  away_team_id: string | null;
  competition_name: string | null;
  status: string | null;
  match_date: string | null;
  season: number | null;
  updated_at: string | null;
};

type MatchTimelineCacheItem = {
  id: string;
  minute: string;
  team: string;
  player: string;
  detail: string;
  kind: "goal" | "card" | "substitution" | "var" | "incident";
  assist?: string | null;
};

type MatchStatisticCacheItem = {
  id: string;
  label: string;
  home: string;
  away: string;
};

type MatchLineupPlayerCacheItem = {
  id: string;
  name: string;
  number: string;
  position: string;
  grid?: string | null;
  captain?: boolean;
};

type MatchLineupCacheItem = {
  id: string;
  team: string;
  coach: string;
  formation: string;
  startXI: MatchLineupPlayerCacheItem[];
  substitutes: MatchLineupPlayerCacheItem[];
};

type MatchPlayerStatCacheItem = {
  id: string;
  team: string;
  name: string;
  number: string;
  position: string;
  rating: string;
  minutes: string;
  goals: string;
  assists: string;
  passes: string;
  shots: string;
  cards: string;
};

type FixtureLiveCachePayload = {
  live_events: MatchTimelineCacheItem[];
  live_statistics: MatchStatisticCacheItem[];
  live_lineups: MatchLineupCacheItem[];
  live_player_stats: MatchPlayerStatCacheItem[];
};

type TeamSyncResult = {
  ok: boolean;
  reason?: string;
  source: "seed" | "cache" | "api";
  syncedTeams: number;
  interApiTeamId: number | null;
  teamIdByApiId: Map<number, string>;
};

type SeasonResolution = {
  season: number;
  source: "override" | "api" | "date";
};

function revalidateFanHubPaths() {
  revalidatePath("/");
  revalidatePath("/matches");
  revalidatePath("/news");
  revalidatePath("/forum");
  revalidatePath("/forum/inter");
  revalidatePath("/competitions");
}

function getCurrentSerieASeason(reference = new Date()) {
  const month = reference.getMonth() + 1;
  const year = reference.getFullYear();

  return month >= 7 ? year : year - 1;
}

function getConfiguredSerieASeason() {
  const override = Number(process.env.API_FOOTBALL_SEASON_OVERRIDE);

  if (Number.isInteger(override) && override >= 2000) {
    return override;
  }

  return null;
}

async function resolveSerieASeason(): Promise<SeasonResolution> {
  const override = getConfiguredSerieASeason();

  if (override) {
    return {
      season: override,
      source: "override",
    };
  }

  if (hasApiFootballEnv) {
    try {
      const activeSeason = await fetchCurrentLeagueSeason(SERIE_A_LEAGUE_ID);

      if (activeSeason) {
        return {
          season: activeSeason,
          source: "api",
        };
      }
    } catch {
      // Fallback ke perhitungan lokal jika endpoint metadata tidak tersedia di plan saat ini.
    }
  }

  return {
    season: getCurrentSerieASeason(),
    source: "date",
  };
}

function isPlaceholderApiId(value: number | null | undefined, threshold: number) {
  return typeof value === "number" && value >= threshold;
}

function isTimestampStale(timestamp: string | null | undefined, ttlMs: number) {
  if (!timestamp) {
    return true;
  }

  return Date.now() - new Date(timestamp).getTime() > ttlMs;
}

function getNewestTimestamp(rows: Array<{ updated_at: string | null }>) {
  const timestamps = rows
    .map((row) => row.updated_at)
    .filter((value): value is string => Boolean(value))
    .map((value) => new Date(value).getTime())
    .filter((value) => Number.isFinite(value));

  if (!timestamps.length) {
    return null;
  }

  return new Date(Math.max(...timestamps)).toISOString();
}

function isLiveStatus(status: string | null | undefined) {
  if (!status) {
    return false;
  }

  return !["NS", "TBD", "PST", "FT", "AET", "PEN", "CANC"].includes(status);
}

function getMatchKickoffDiff(matchDate: string | null | undefined) {
  if (!matchDate) {
    return null;
  }

  const diff = new Date(matchDate).getTime() - Date.now();
  return Number.isFinite(diff) ? diff : null;
}

function isKickoffWindow(matchDate: string | null | undefined) {
  const diff = getMatchKickoffDiff(matchDate);

  if (diff === null) {
    return false;
  }

  return diff <= 1000 * 60 * 15 && diff >= -1000 * 60 * 60 * 4;
}

function isNearKickoff(matchDate: string | null | undefined) {
  const diff = getMatchKickoffDiff(matchDate);

  if (diff === null) {
    return false;
  }

  return diff > 1000 * 60 * 15 && diff <= 1000 * 60 * 60 * 6;
}

function getFixtureCacheTtl(matches: MatchCacheRow[]) {
  if (matches.some((match) => isLiveStatus(match.status) || isKickoffWindow(match.match_date))) {
    return LIVE_MATCH_CACHE_TTL_MS;
  }

  if (matches.some((match) => isNearKickoff(match.match_date))) {
    return NEAR_MATCH_CACHE_TTL_MS;
  }

  return MATCH_CACHE_TTL_MS;
}

function isSameDayWindow(existingDate: string | null, nextDate: string, maxHours = 72) {
  if (!existingDate) {
    return false;
  }

  const diff = Math.abs(new Date(existingDate).getTime() - new Date(nextDate).getTime());
  return Number.isFinite(diff) && diff <= maxHours * 60 * 60 * 1000;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatEventMinute(event: ApiFootballFixtureEventItem) {
  const elapsed = event.time.elapsed;
  const extra = event.time.extra;

  if (!elapsed) {
    return "LIVE";
  }

  return extra ? `${elapsed}+${extra}'` : `${elapsed}'`;
}

function getTimelineKind(
  type: ApiFootballFixtureEventItem["type"],
  detail: ApiFootballFixtureEventItem["detail"]
): MatchTimelineCacheItem["kind"] {
  const normalizedType = type.toLowerCase();
  const normalizedDetail = detail?.toLowerCase() ?? "";

  if (normalizedType === "goal") {
    return "goal";
  }

  if (
    normalizedType === "card" ||
    normalizedDetail.includes("yellow") ||
    normalizedDetail.includes("red")
  ) {
    return "card";
  }

  if (normalizedType.includes("subst")) {
    return "substitution";
  }

  if (normalizedType.includes("var") || normalizedDetail.includes("var")) {
    return "var";
  }

  return "incident";
}

function buildEventDetail(event: ApiFootballFixtureEventItem) {
  const parts = [event.detail, event.comments].filter(Boolean) as string[];

  if (event.assist.name) {
    parts.push(`Assist ${event.assist.name}`);
  }

  return parts.join(" - ") || event.type;
}

function mapFixtureEventsToCache(events: ApiFootballFixtureEventItem[]) {
  return events.map((event, index) => {
    const playerName = event.player.name ?? event.team.name;

    return {
      id: `${event.team.id}-${event.time.elapsed ?? "live"}-${index}`,
      minute: formatEventMinute(event),
      team: event.team.name,
      player: playerName,
      detail: buildEventDetail(event),
      kind: getTimelineKind(event.type, event.detail),
      assist: event.assist.name,
    } satisfies MatchTimelineCacheItem;
  });
}

function normalizeStatisticValue(value: string | number | null) {
  if (value === null || value === "") {
    return "-";
  }

  return String(value);
}

function mapFixtureStatisticsToCache(
  statistics: ApiFootballFixtureStatisticsItem[]
): MatchStatisticCacheItem[] {
  const [homeStats, awayStats] = statistics;

  if (!homeStats || !awayStats) {
    return [];
  }

  const homeMap = new Map(homeStats.statistics.map((stat) => [stat.type, stat.value]));
  const awayMap = new Map(awayStats.statistics.map((stat) => [stat.type, stat.value]));
  const preferredOrder = [
    "Ball Possession",
    "Total Shots",
    "Shots on Goal",
    "Corner Kicks",
    "Yellow Cards",
    "Red Cards",
    "Goalkeeper Saves",
    "Passes %",
  ];
  const allLabels = Array.from(new Set([...homeMap.keys(), ...awayMap.keys()]));
  const orderedLabels = [
    ...preferredOrder.filter((label) => allLabels.includes(label)),
    ...allLabels.filter((label) => !preferredOrder.includes(label)),
  ];

  return orderedLabels
    .map((label) => {
      const home = normalizeStatisticValue(homeMap.get(label) ?? null);
      const away = normalizeStatisticValue(awayMap.get(label) ?? null);

      if (home === "-" && away === "-") {
        return null;
      }

      return {
        id: `stat-${slugify(label)}`,
        label,
        home,
        away,
      } satisfies MatchStatisticCacheItem;
    })
    .filter((item): item is MatchStatisticCacheItem => Boolean(item))
    .slice(0, 8);
}

function toLineupPlayerCacheItem(
  player:
    | ApiFootballFixtureLineupItem["startXI"][number]["player"]
    | ApiFootballFixtureLineupItem["substitutes"][number]["player"]
): MatchLineupPlayerCacheItem {
  return {
    id: player.id ? String(player.id) : `player-${slugify(player.name ?? "unknown")}`,
    name: player.name ?? "Pemain",
    number: player.number ? String(player.number) : "-",
    position: player.pos ?? "-",
    grid: player.grid,
  };
}

function mapFixtureLineupsToCache(lineups: ApiFootballFixtureLineupItem[]) {
  return lineups.map((lineup, index) => ({
    id: `lineup-${lineup.team.id ?? index}`,
    team: lineup.team.name,
    coach: lineup.coach.name ?? "Staf pelatih",
    formation: lineup.formation ?? "-",
    startXI: lineup.startXI.map((entry) => toLineupPlayerCacheItem(entry.player)),
    substitutes: lineup.substitutes.map((entry) => toLineupPlayerCacheItem(entry.player)),
  }));
}

function formatPlayerPair(primary: number | string | null | undefined, secondary?: number | string | null) {
  const primaryValue = primary === null || primary === undefined ? null : String(primary);
  const secondaryValue = secondary === null || secondary === undefined ? null : String(secondary);

  if (!primaryValue && !secondaryValue) {
    return "-";
  }

  if (primaryValue && secondaryValue) {
    return `${primaryValue} / ${secondaryValue}`;
  }

  return primaryValue ?? secondaryValue ?? "-";
}

function mapFixturePlayersToCache(playersByTeam: ApiFootballFixturePlayersItem[]) {
  return playersByTeam
    .flatMap((teamEntry) =>
      teamEntry.players.map((playerEntry, index) => {
        const stat = playerEntry.statistics[0];
        const games = stat?.games;
        const goals = stat?.goals;
        const shots = stat?.shots;
        const passes = stat?.passes;
        const cards = stat?.cards;

        return {
          id: playerEntry.player.id
            ? String(playerEntry.player.id)
            : `player-${teamEntry.team.id}-${index}`,
          team: teamEntry.team.name,
          name: playerEntry.player.name ?? "Pemain",
          number: playerEntry.player.number ? String(playerEntry.player.number) : "-",
          position: games?.position ?? playerEntry.player.pos ?? "-",
          rating: games?.rating ?? "-",
          minutes: games?.minutes ? String(games.minutes) : "-",
          goals: goals?.total ? String(goals.total) : "0",
          assists: goals?.assists ? String(goals.assists) : "0",
          passes: formatPlayerPair(passes?.total ?? null, passes?.accuracy ?? null),
          shots: formatPlayerPair(shots?.total ?? null, shots?.on ?? null),
          cards:
            cards?.red && cards.red > 0
              ? `${cards.red}R`
              : cards?.yellow && cards.yellow > 0
                ? `${cards.yellow}Y`
                : "-",
        } satisfies MatchPlayerStatCacheItem;
      })
    )
    .sort((left, right) => {
      const rightGoals = Number.parseFloat(right.goals) || 0;
      const leftGoals = Number.parseFloat(left.goals) || 0;

      if (rightGoals !== leftGoals) {
        return rightGoals - leftGoals;
      }

      return (Number.parseFloat(right.rating) || 0) - (Number.parseFloat(left.rating) || 0);
    });
}

async function fetchFixtureLiveCachePayload(
  fixtureId: number
): Promise<FixtureLiveCachePayload | null> {
  const [eventsResult, statisticsResult, lineupsResult, playersResult] = await Promise.allSettled([
    fetchFixtureEvents(fixtureId),
    fetchFixtureStatistics(fixtureId),
    fetchFixtureLineups(fixtureId),
    fetchFixturePlayers(fixtureId),
  ]);

  const events =
    eventsResult.status === "fulfilled"
      ? mapFixtureEventsToCache(eventsResult.value)
      : [];
  const statistics =
    statisticsResult.status === "fulfilled"
      ? mapFixtureStatisticsToCache(statisticsResult.value)
      : [];
  const lineups =
    lineupsResult.status === "fulfilled"
      ? mapFixtureLineupsToCache(lineupsResult.value)
      : [];
  const playerStats =
    playersResult.status === "fulfilled"
      ? mapFixturePlayersToCache(playersResult.value)
      : [];

  if (!events.length && !statistics.length && !lineups.length && !playerStats.length) {
    return null;
  }

  return {
    live_events: events,
    live_statistics: statistics,
    live_lineups: lineups,
    live_player_stats: playerStats,
  };
}

function shouldHydrateFixtureDetails(fixture: ApiFootballFixtureItem) {
  return isLiveStatus(fixture.fixture.status.short) || isKickoffWindow(fixture.fixture.date);
}

function getSeasonAccessReason(error: unknown) {
  if (!(error instanceof Error)) {
    return null;
  }

  const match = error.message.match(/try from (\d{4}) to (\d{4})/i);

  if (!match) {
    return null;
  }

  return `Plan API-Football saat ini belum punya akses ke musim aktif. Rentang yang tersedia menurut API adalah ${match[1]}-${match[2]}. Isi API_FOOTBALL_SEASON_OVERRIDE bila ingin demo dengan data historis, atau upgrade plan untuk musim terbaru.`;
}

async function syncSeedTeams() {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return {
      ok: false,
      reason: "Supabase service role key is missing.",
      source: "seed" as const,
      syncedTeams: 0,
      interApiTeamId: null,
      teamIdByApiId: new Map<number, string>(),
    };
  }

  const { error } = await supabase.from("teams").upsert(
    officialInterSeedTeams.map((team) => ({
      id: team.id,
      api_football_id: team.apiFootballId,
      name: team.name,
      logo_url: team.logoUrl,
      country: team.country,
      league_id: team.leagueId,
      updated_at: new Date().toISOString(),
    })),
    {
      onConflict: "api_football_id",
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  return {
    ok: true,
    source: "seed" as const,
    syncedTeams: officialInterSeedTeams.length,
    interApiTeamId: officialInterSeedTeams.find((team) => team.name === "Inter")?.apiFootballId ?? null,
    teamIdByApiId: new Map(officialInterSeedTeams.map((team) => [team.apiFootballId, team.id])),
  };
}

async function syncSeedArticles() {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return {
      ok: false,
      reason: "Supabase service role key is missing.",
      syncedArticles: 0,
    };
  }

  const articlesPayload = officialInterSeedArticles.map((article) => ({
    id: article.id,
    author_id: null,
    team_id: article.teamId,
    title: article.title,
    slug: article.slug,
    body: article.body.join("\n\n"),
    cover_url: article.coverUrl,
    published: article.published,
    created_at: article.createdAt,
  }));

  const { error } = await supabase.from("articles").upsert(articlesPayload, {
    onConflict: "id",
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    ok: true,
    syncedArticles: articlesPayload.length,
  };
}

async function syncTeams(season: number): Promise<TeamSyncResult> {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return {
      ok: false,
      reason: "Supabase service role key is missing.",
      source: "seed",
      syncedTeams: 0,
      interApiTeamId: null,
      teamIdByApiId: new Map<number, string>(),
    };
  }

  if (!hasApiFootballEnv) {
    return syncSeedTeams();
  }

  const existingResult = await supabase
    .from("teams")
    .select("id, name, api_football_id, league_id, updated_at")
    .eq("league_id", SERIE_A_LEAGUE_ID);

  if (existingResult.error) {
    throw new Error(existingResult.error.message);
  }

  const existingTeams = (existingResult.data ?? []) as TeamCacheRow[];
  const existingInterTeam = existingTeams.find((team) => team.name.toLowerCase() === "inter");
  const teamsAreFresh =
    existingTeams.length >= 18 &&
    existingInterTeam &&
    !isPlaceholderApiId(existingInterTeam.api_football_id, PLACEHOLDER_TEAM_API_ID) &&
    !isTimestampStale(getNewestTimestamp(existingTeams), TEAM_CACHE_TTL_MS);

  if (teamsAreFresh) {
    return {
      ok: true,
      source: "cache",
      syncedTeams: 0,
      interApiTeamId: existingInterTeam.api_football_id,
      teamIdByApiId: new Map(existingTeams.map((team) => [team.api_football_id, team.id])),
    };
  }

  const remoteTeams = await fetchLeagueTeams(SERIE_A_LEAGUE_ID, season);

  if (!remoteTeams.length) {
    throw new Error("API-Football tidak mengembalikan data tim Serie A.");
  }

  const existingByApiId = new Map(existingTeams.map((team) => [team.api_football_id, team]));
  const existingByName = new Map(existingTeams.map((team) => [team.name.trim().toLowerCase(), team]));
  const now = new Date().toISOString();
  const updates: Array<{
    id: string;
    api_football_id: number;
    name: string;
    logo_url: string | null;
    country: string | null;
    league_id: number;
    updated_at: string;
  }> = [];
  const inserts: Array<{
    api_football_id: number;
    name: string;
    logo_url: string | null;
    country: string | null;
    league_id: number;
    updated_at: string;
  }> = [];

  remoteTeams.forEach((item) => {
    const payload = {
      api_football_id: item.team.id,
      name: item.team.name,
      logo_url: item.team.logo,
      country: item.team.country,
      league_id: SERIE_A_LEAGUE_ID,
      updated_at: now,
    };
    const exact = existingByApiId.get(item.team.id);
    const placeholder = existingByName.get(item.team.name.trim().toLowerCase());
    const reusablePlaceholder =
      !exact && placeholder && isPlaceholderApiId(placeholder.api_football_id, PLACEHOLDER_TEAM_API_ID)
        ? placeholder
        : null;

    if (exact) {
      updates.push({
        id: exact.id,
        ...payload,
      });
      return;
    }

    if (reusablePlaceholder) {
      updates.push({
        id: reusablePlaceholder.id,
        ...payload,
      });
      return;
    }

    inserts.push(payload);
  });

  const updateResults = await Promise.all(
    updates.map((team) =>
      supabase
        .from("teams")
        .update({
          api_football_id: team.api_football_id,
          name: team.name,
          logo_url: team.logo_url,
          country: team.country,
          league_id: team.league_id,
          updated_at: team.updated_at,
        })
        .eq("id", team.id)
    )
  );
  const firstUpdateError = updateResults.find((result) => result.error)?.error;

  if (firstUpdateError) {
    throw new Error(firstUpdateError.message);
  }

  if (inserts.length) {
    const insertResult = await supabase.from("teams").upsert(inserts, {
      onConflict: "api_football_id",
    });

    if (insertResult.error) {
      throw new Error(insertResult.error.message);
    }
  }

  const refreshedResult = await supabase
    .from("teams")
    .select("id, name, api_football_id")
    .in(
      "api_football_id",
      remoteTeams.map((item) => item.team.id)
    );

  if (refreshedResult.error) {
    throw new Error(refreshedResult.error.message);
  }

  const refreshedTeams = refreshedResult.data ?? [];
  const interApiTeamId = remoteTeams.find((item) => item.team.name.toLowerCase() === "inter")?.team.id ?? null;

  return {
    ok: true,
    source: "api",
    syncedTeams: refreshedTeams.length,
    interApiTeamId,
    teamIdByApiId: new Map(refreshedTeams.map((team) => [team.api_football_id, team.id])),
  };
}

function getSeedStatusLong(status: string) {
  if (status === "FT") {
    return "Match Finished";
  }

  if (status === "NS") {
    return "Not Started";
  }

  return status;
}

function buildSeedEventPayload(match: (typeof officialInterSeedMatches)[number]): MatchTimelineCacheItem[] {
  return (match.goals ?? []).map((goal) => ({
    id: goal.id,
    minute: goal.minute,
    team: goal.team,
    player: goal.scorer,
    detail: goal.detail,
    kind: "goal",
    assist: goal.assist ?? null,
  }));
}

function buildSeedStatisticPayload(match: (typeof officialInterSeedMatches)[number]): MatchStatisticCacheItem[] {
  if (match.id !== officialInterSeedMatches[0]?.id) {
    return [];
  }

  return [
    {
      id: "stat-possession",
      label: "Ball Possession",
      home: "57%",
      away: "43%",
    },
    {
      id: "stat-total-shots",
      label: "Total Shots",
      home: "14",
      away: "10",
    },
    {
      id: "stat-shots-on-goal",
      label: "Shots on Goal",
      home: "7",
      away: "4",
    },
    {
      id: "stat-corner-kicks",
      label: "Corner Kicks",
      home: "6",
      away: "3",
    },
    {
      id: "stat-yellow-cards",
      label: "Yellow Cards",
      home: "0",
      away: "1",
    },
  ];
}

function buildSeedLineupPayload(match: (typeof officialInterSeedMatches)[number]): MatchLineupCacheItem[] {
  return officialInterSeedLineupsByMatchId[match.id] ?? [];
}

function buildSeedPlayerStatPayload(match: (typeof officialInterSeedMatches)[number]): MatchPlayerStatCacheItem[] {
  return officialInterSeedPlayerStatsByMatchId[match.id] ?? [];
}

function buildFixturePayload(
  fixture: ApiFootballFixtureItem,
  teamIdByApiId: Map<number, string>,
  livePayload?: FixtureLiveCachePayload | null
) {
  const homeTeamId = teamIdByApiId.get(fixture.teams.home.id);
  const awayTeamId = teamIdByApiId.get(fixture.teams.away.id);

  if (!homeTeamId || !awayTeamId) {
    return null;
  }

  return {
    api_fixture_id: fixture.fixture.id,
    home_team_id: homeTeamId,
    away_team_id: awayTeamId,
    competition_name: fixture.league.name,
    home_score: fixture.goals.home,
    away_score: fixture.goals.away,
    status: fixture.fixture.status.short,
    status_long: fixture.fixture.status.long,
    elapsed: fixture.fixture.status.elapsed,
    match_date: fixture.fixture.date,
    league_id: fixture.league.id,
    season: fixture.league.season,
    venue: fixture.fixture.venue.name ?? fixture.fixture.venue.city,
    ...(livePayload ?? {}),
    updated_at: new Date().toISOString(),
  };
}

function findReusablePlaceholderMatch(
  matches: MatchCacheRow[],
  fixturePayload: ReturnType<typeof buildFixturePayload>,
  usedMatchIds: Set<string>
) {
  if (!fixturePayload) {
    return null;
  }

  return (
    matches.find(
      (match) =>
        !usedMatchIds.has(match.id) &&
        isPlaceholderApiId(match.api_fixture_id, PLACEHOLDER_FIXTURE_API_ID) &&
        match.home_team_id === fixturePayload.home_team_id &&
        match.away_team_id === fixturePayload.away_team_id &&
        isSameDayWindow(match.match_date, fixturePayload.match_date)
    ) ?? null
  );
}

async function syncSeedFixtures() {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return {
      ok: false,
      reason: "Supabase service role key is missing.",
      syncedMatches: 0,
      source: "seed",
    };
  }

  const matchesPayload = officialInterSeedMatches.map((match) => ({
    id: match.id,
    api_fixture_id: match.apiFixtureId,
    home_team_id: match.homeTeamId,
    away_team_id: match.awayTeamId,
    competition_name: match.competition,
    home_score: match.homeScore,
    away_score: match.awayScore,
    status: match.statusCode,
    status_long: getSeedStatusLong(match.statusCode),
    elapsed: match.statusCode === "FT" ? 90 : null,
    match_date: match.matchDate,
    league_id: match.leagueId,
    season: match.season,
    venue: match.venue,
    live_events: buildSeedEventPayload(match),
    live_statistics: buildSeedStatisticPayload(match),
    live_lineups: buildSeedLineupPayload(match),
    live_player_stats: buildSeedPlayerStatPayload(match),
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase.from("matches").upsert(matchesPayload, {
    onConflict: "api_fixture_id",
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    ok: true,
    syncedMatches: matchesPayload.length,
    source: "seed" as const,
  };
}

export async function syncFixturesCache() {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return {
      ok: false,
      reason: "Supabase service role key is missing.",
    };
  }

  const articleResult = await syncSeedArticles();
  if (!articleResult.ok) {
    return articleResult;
  }

  const seasonResolution = await resolveSerieASeason();
  const requestedSeason = seasonResolution.season;
  let teamResult: TeamSyncResult;

  try {
    teamResult = await syncTeams(requestedSeason);
  } catch (error) {
    const seasonAccessReason = getSeasonAccessReason(error);

    if (!seasonAccessReason) {
      throw error;
    }

    const [seedTeamResult, seedFixtureResult] = await Promise.all([syncSeedTeams(), syncSeedFixtures()]);

    revalidateFanHubPaths();

    return {
      ok: true,
      source: "seed",
      reason: seasonAccessReason,
      season: requestedSeason,
      seasonSource: seasonResolution.source,
      syncedTeams: seedTeamResult.syncedTeams,
      syncedMatches: seedFixtureResult.syncedMatches,
      syncedArticles: articleResult.syncedArticles,
    };
  }

  if (!teamResult.ok) {
    return {
      ok: false,
      reason: teamResult.reason,
    };
  }

  if (!hasApiFootballEnv || !teamResult.interApiTeamId) {
    const seedResult = await syncSeedFixtures();
    revalidateFanHubPaths();

    return {
      ok: seedResult.ok,
      source: seedResult.source,
      season: requestedSeason,
      seasonSource: seasonResolution.source,
      syncedTeams: teamResult.syncedTeams,
      syncedMatches: seedResult.syncedMatches,
      syncedArticles: articleResult.syncedArticles,
    };
  }

  const interTeamDbId = teamResult.teamIdByApiId.get(teamResult.interApiTeamId);

  if (!interTeamDbId) {
    throw new Error("Tim Inter belum punya relasi ID database setelah sinkronisasi tim.");
  }

  const windowStart = new Date();
  windowStart.setDate(windowStart.getDate() - 45);

  const windowEnd = new Date();
  windowEnd.setDate(windowEnd.getDate() + 120);

  const existingMatchesResult = await supabase
    .from("matches")
    .select("id, api_fixture_id, home_team_id, away_team_id, competition_name, status, match_date, season, updated_at")
    .gte("match_date", windowStart.toISOString())
    .lte("match_date", windowEnd.toISOString())
    .order("match_date", { ascending: true });

  if (existingMatchesResult.error) {
    throw new Error(existingMatchesResult.error.message);
  }

  const existingMatches = (existingMatchesResult.data ?? []) as MatchCacheRow[];
  const relevantMatches = existingMatches.filter(
    (match) => match.home_team_id === interTeamDbId || match.away_team_id === interTeamDbId
  );
  const fixturesAreFresh =
    relevantMatches.length > 0 &&
    !isTimestampStale(getNewestTimestamp(relevantMatches), getFixtureCacheTtl(relevantMatches));

  if (fixturesAreFresh) {
    revalidateFanHubPaths();

    return {
      ok: true,
      source: "cache",
      season: requestedSeason,
      seasonSource: seasonResolution.source,
      syncedTeams: teamResult.syncedTeams,
      syncedMatches: 0,
      syncedArticles: articleResult.syncedArticles,
    };
  }

  let remoteFixtures: ApiFootballFixtureItem[];

  try {
    remoteFixtures = await fetchLeagueFixtures(SERIE_A_LEAGUE_ID, requestedSeason, "Asia/Jakarta");
  } catch (error) {
    const seasonAccessReason = getSeasonAccessReason(error);

    if (!seasonAccessReason) {
      throw error;
    }

    const seedResult = await syncSeedFixtures();
    revalidateFanHubPaths();

    return {
      ok: true,
      source: "seed",
      reason: seasonAccessReason,
      season: requestedSeason,
      seasonSource: seasonResolution.source,
      syncedTeams: teamResult.syncedTeams,
      syncedMatches: seedResult.syncedMatches,
      syncedArticles: articleResult.syncedArticles,
    };
  }

  const interFixtures = remoteFixtures.filter(
    (fixture) =>
      fixture.teams.home.id === teamResult.interApiTeamId || fixture.teams.away.id === teamResult.interApiTeamId
  );
  const fixturesNeedingLiveDetails = interFixtures.filter(shouldHydrateFixtureDetails);
  const livePayloadEntries = await Promise.all(
    fixturesNeedingLiveDetails.map(async (fixture) => [
      fixture.fixture.id,
      await fetchFixtureLiveCachePayload(fixture.fixture.id),
    ] as const)
  );
  const livePayloadByFixtureId = new Map(livePayloadEntries);

  const matchesByApiId = new Map(existingMatches.map((match) => [match.api_fixture_id, match]));
  const reusedPlaceholderIds = new Set<string>();
  const placeholderUpdates: Array<{
    id: string;
    payload: NonNullable<ReturnType<typeof buildFixturePayload>>;
  }> = [];
  const upserts: Array<NonNullable<ReturnType<typeof buildFixturePayload>>> = [];

  interFixtures.forEach((fixture) => {
    const payload = buildFixturePayload(
      fixture,
      teamResult.teamIdByApiId,
      livePayloadByFixtureId.get(fixture.fixture.id) ?? null
    );

    if (!payload) {
      return;
    }

    if (matchesByApiId.has(payload.api_fixture_id)) {
      upserts.push(payload);
      return;
    }

    const placeholder = findReusablePlaceholderMatch(existingMatches, payload, reusedPlaceholderIds);

    if (placeholder) {
      reusedPlaceholderIds.add(placeholder.id);
      placeholderUpdates.push({
        id: placeholder.id,
        payload,
      });
      return;
    }

    upserts.push(payload);
  });

  const placeholderUpdateResults = await Promise.all(
    placeholderUpdates.map((match) =>
      supabase
        .from("matches")
        .update(match.payload)
        .eq("id", match.id)
    )
  );
  const firstPlaceholderError = placeholderUpdateResults.find((result) => result.error)?.error;

  if (firstPlaceholderError) {
    throw new Error(firstPlaceholderError.message);
  }

  if (upserts.length) {
    const upsertResult = await supabase.from("matches").upsert(upserts, {
      onConflict: "api_fixture_id",
    });

    if (upsertResult.error) {
      throw new Error(upsertResult.error.message);
    }
  }

  revalidateFanHubPaths();

  return {
    ok: true,
    source: "api",
    season: requestedSeason,
    seasonSource: seasonResolution.source,
    syncedTeams: teamResult.syncedTeams,
    syncedMatches: placeholderUpdates.length + upserts.length,
    syncedArticles: articleResult.syncedArticles,
  };
}

export async function scorePredictionMatches() {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return {
      ok: false,
      reason: "Supabase service role key is missing.",
    };
  }

  const matchesResult = await supabase
    .from("matches")
    .select("id, home_score, away_score, status")
    .eq("status", "FT");

  if (matchesResult.error) {
    throw new Error(matchesResult.error.message);
  }

  const finishedMatches = matchesResult.data ?? [];

  if (!finishedMatches.length) {
    return {
      ok: true,
      updated: 0,
      reason: "Belum ada pertandingan selesai untuk dihitung poinnya.",
    };
  }

  const matchMap = new Map(
    finishedMatches.map((match) => [
      match.id,
      {
        home: match.home_score ?? 0,
        away: match.away_score ?? 0,
      },
    ])
  );

  const predictionsResult = await supabase
    .from("predictions")
    .select("id, match_id, home_score, away_score")
    .in("match_id", finishedMatches.map((match) => match.id));

  if (predictionsResult.error) {
    throw new Error(predictionsResult.error.message);
  }

  const predictions = predictionsResult.data ?? [];
  const updates = predictions
    .map((prediction) => {
      const actual = prediction.match_id ? matchMap.get(prediction.match_id) : null;

      if (!actual) {
        return null;
      }

      return {
        id: prediction.id,
        points: calculatePredictionPoints(actual, {
          home: prediction.home_score,
          away: prediction.away_score,
        }),
      };
    })
    .filter((prediction): prediction is NonNullable<typeof prediction> => Boolean(prediction));

  if (!updates.length) {
    return {
      ok: true,
      updated: 0,
    };
  }

  const updateResults = await Promise.all(
    updates.map((prediction) =>
      supabase.from("predictions").update({ points: prediction.points }).eq("id", prediction.id)
    )
  );

  const firstError = updateResults.find((result) => result.error)?.error;

  if (firstError) {
    throw new Error(firstError.message);
  }

  revalidatePath("/competitions");

  return {
    ok: true,
    updated: updates.length,
  };
}
