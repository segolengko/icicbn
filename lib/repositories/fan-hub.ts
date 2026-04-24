import "server-only";

import {
  officialInterSeedLineupsByMatchId,
  officialInterSeedMatches,
  officialInterSeedPlayerStatsByMatchId,
} from "@/lib/bootstrap/inter-data";
import {
  demoArticles,
  demoDashboard,
  demoFixtures,
} from "@/lib/mock-data";
import { getInterOfficialIngestQueue } from "@/lib/news/inter-official";
import { defaultNewsSources, resolveNewsAdminAccess } from "@/lib/news/source-registry";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { ensureProfileForUser } from "@/lib/supabase/ensure-profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Article,
  CommentNode,
  CompetitionScorerRow,
  CompetitionSnapshot,
  CompetitionStandingRow,
  DashboardSnapshot,
  FixtureSummary,
  ForumThread,
  GoalEvent,
  LeaderboardEntry,
  LiveMatchMeta,
  MatchLineup,
  MatchPlayerStat,
  MatchStatistic,
  MatchSnapshot,
  MatchTimelineEvent,
  NewsAdminSnapshot,
  NewsSource,
  TeamSummary,
  UserProfile,
} from "@/lib/types";
import { formatDisplayDate, formatMatchDateWib, normalizeDateKey } from "@/lib/utils/date";

type MatchRow = {
  api_fixture_id: number | null;
  elapsed: number | null;
  id: string;
  home_team_id: string | null;
  away_team_id: string | null;
  competition_name?: string | null;
  home_score: number | null;
  away_score: number | null;
  status: string | null;
  status_long: string | null;
  match_date: string | null;
  league_id: number | null;
  live_events?: unknown;
  live_lineups?: unknown;
  live_player_stats?: unknown;
  live_statistics?: unknown;
  updated_at: string | null;
  venue: string | null;
};

type TeamRow = {
  id: string;
  name: string;
  country: string | null;
};

type CommentRow = {
  id: string;
  user_id: string | null;
  match_id: string | null;
  article_id: string | null;
  parent_id: string | null;
  body: string;
  created_at: string | null;
};

type ProfileRow = {
  id: string;
  username: string;
};

type ArticleRow = {
  id: string;
  slug: string;
  title: string;
  cover_url: string | null;
  source_name: string | null;
  source_url: string | null;
  source_label: string | null;
  source_region: Article["sourceRegion"] | null;
  editorial_status: Article["editorialStatus"] | null;
  featured: boolean | null;
  managed_by: string | null;
  image_alt: string | null;
  created_at: string | null;
  body: string | null;
};

type NewsSourceRow = {
  slug: string;
  name: string;
  base_url: string;
  source_label: string;
  source_region: NewsSource["region"];
  language: string | null;
  description: string | null;
  trust_note: string | null;
  enabled: boolean | null;
  priority: number | null;
};

type MatchMetaRow = {
  api_fixture_id: number;
  season: number | null;
};

type FavoriteRow = {
  user_id: string;
  team_id: string;
};

type PredictionRow = {
  user_id: string | null;
  points: number | null;
};

type CompetitionSnapshotRow = {
  id: string;
  club_slug: string;
  team_name: string;
  competition_code: string;
  competition_name: string;
  competition_type: "LEAGUE" | "CUP";
  area_name: string;
  season_label: string;
  current_matchday: string;
  stage_label: string;
  summary: string;
  note: string;
  source_name: string;
  source_url: string | null;
  standings: unknown;
  scorers?: unknown;
  updated_at: string;
};

const PLACEHOLDER_FIXTURE_API_ID = 960000;

function slugify(value: string) {
  return value.toLowerCase().replace(/\s+/g, "-");
}

function buildMatchRouteId(apiFixtureId: number | null | undefined, fallbackId: string) {
  if (typeof apiFixtureId === "number" && Number.isFinite(apiFixtureId)) {
    return String(apiFixtureId);
  }

  return fallbackId;
}

function inferVariant(name: string, fallback: TeamSummary["variant"]) {
  if (slugify(name) === "inter") {
    return "inter" as const;
  }

  if (fallback === "italy" || fallback === "rival") {
    return "neutral";
  }

  return fallback === "inter" ? "neutral" : fallback;
}

function buildShortName(name: string) {
  const words = name.split(" ").filter(Boolean);

  if (words.length === 1) {
    return name.slice(0, 3).toUpperCase();
  }

  return words
    .slice(0, 3)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function buildInitials(name: string) {
  const words = name.split(" ").filter(Boolean);

  if (words.length === 1) {
    return name.slice(0, 2).toUpperCase();
  }

  return words
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function mapStatus(status: string | null | undefined): "LIVE" | "UPCOMING" | "FT" {
  if (!status || ["NS", "TBD", "PST"].includes(status)) {
    return "UPCOMING";
  }

  if (["FT", "AET", "PEN"].includes(status)) {
    return "FT";
  }

  return "LIVE";
}

function toTeamSummary(team: TeamRow | undefined, fallback: TeamSummary): TeamSummary {
  if (!team) {
    return fallback;
  }

  if (team.name.toLowerCase() === fallback.name.toLowerCase()) {
    return {
      ...fallback,
      slug: slugify(team.name),
      name: team.name,
    };
  }

  return {
    slug: slugify(team.name),
    name: team.name,
    shortName: buildShortName(team.name),
    initials: buildInitials(team.name),
    variant: inferVariant(team.name, fallback.variant),
  };
}

function getCompetitionLabel(
  leagueId: number | null,
  fallback: FixtureSummary["competition"],
  cachedCompetitionName?: string | null
) {
  if (cachedCompetitionName) {
    return cachedCompetitionName;
  }

  if (leagueId === 135) {
    return "Serie A";
  }

  return fallback || "Kompetisi resmi";
}

function getVenueLabel(
  matchId: string,
  fallbackById: Map<string, FixtureSummary>,
  venue?: string | null
) {
  return venue ?? fallbackById.get(matchId)?.venue ?? "Venue resmi menyusul";
}

function buildNeutralPrediction() {
  return {
    home: 33,
    draw: 34,
    away: 33,
    votes: 0,
    sourceLabel: "Voting komunitas ICI Cirebon",
    sourceNote: "Persentase prediksi berasal dari voting komunitas internal ICI Cirebon dan disimpan lewat cache aplikasi.",
    sourceUrl: null,
  };
}

function buildTimelineFromGoals(goals: GoalEvent[]): MatchTimelineEvent[] {
  return goals.map((goal) => ({
    id: goal.id,
    minute: goal.minute,
    team: goal.team,
    player: goal.scorer,
    detail: goal.detail,
    kind: "goal",
    assist: goal.assist ?? null,
  }));
}

function buildStatsFromPossession(possessionHome: number): MatchStatistic[] {
  if (!Number.isFinite(possessionHome)) {
    return [];
  }

  const awayValue = Math.max(0, 100 - Math.round(possessionHome));

  return [
    {
      id: "stat-possession",
      label: "Ball Possession",
      home: `${Math.round(possessionHome)}%`,
      away: `${awayValue}%`,
    },
  ];
}

function parseTimelineEvents(value: unknown): MatchTimelineEvent[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.reduce<MatchTimelineEvent[]>((events, item, index) => {
    if (!item || typeof item !== "object") {
      return events;
    }

    const record = item as Record<string, unknown>;

    events.push({
      id: typeof record.id === "string" ? record.id : `event-${index}`,
      minute: typeof record.minute === "string" ? record.minute : "LIVE",
      team: typeof record.team === "string" ? record.team : "Tim",
      player: typeof record.player === "string" ? record.player : "Pemain",
      detail: typeof record.detail === "string" ? record.detail : "Insiden pertandingan",
      kind:
        record.kind === "goal" ||
        record.kind === "card" ||
        record.kind === "substitution" ||
        record.kind === "var"
          ? record.kind
          : "incident",
      assist: typeof record.assist === "string" ? record.assist : null,
    });

    return events;
  }, []);
}

function parseMatchStatistics(value: unknown): MatchStatistic[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.reduce<MatchStatistic[]>((stats, item, index) => {
    if (!item || typeof item !== "object") {
      return stats;
    }

    const record = item as Record<string, unknown>;

    stats.push({
      id: typeof record.id === "string" ? record.id : `stat-${index}`,
      label: typeof record.label === "string" ? record.label : "Statistik",
      home: typeof record.home === "string" ? record.home : "-",
      away: typeof record.away === "string" ? record.away : "-",
    });

    return stats;
  }, []);
}

function parseMatchLineups(value: unknown): MatchLineup[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.reduce<MatchLineup[]>((lineups, item, index) => {
    if (!item || typeof item !== "object") {
      return lineups;
    }

    const record = item as Record<string, unknown>;
    const parsePlayers = (players: unknown) =>
      Array.isArray(players)
        ? players.reduce<MatchLineup["startXI"]>((acc, player, playerIndex) => {
            if (!player || typeof player !== "object") {
              return acc;
            }

            const playerRecord = player as Record<string, unknown>;

            acc.push({
              id: typeof playerRecord.id === "string" ? playerRecord.id : `lineup-player-${index}-${playerIndex}`,
              name: typeof playerRecord.name === "string" ? playerRecord.name : "Pemain",
              number: typeof playerRecord.number === "string" ? playerRecord.number : "-",
              position: typeof playerRecord.position === "string" ? playerRecord.position : "-",
              grid: typeof playerRecord.grid === "string" ? playerRecord.grid : null,
              captain: Boolean(playerRecord.captain),
            });

            return acc;
          }, [])
        : [];

    lineups.push({
      id: typeof record.id === "string" ? record.id : `lineup-${index}`,
      team: typeof record.team === "string" ? record.team : "Tim",
      coach: typeof record.coach === "string" ? record.coach : "Staf pelatih",
      formation: typeof record.formation === "string" ? record.formation : "-",
      startXI: parsePlayers(record.startXI),
      substitutes: parsePlayers(record.substitutes),
    });

    return lineups;
  }, []);
}

function parseMatchPlayerStats(value: unknown): MatchPlayerStat[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.reduce<MatchPlayerStat[]>((players, item, index) => {
    if (!item || typeof item !== "object") {
      return players;
    }

    const record = item as Record<string, unknown>;

    players.push({
      id: typeof record.id === "string" ? record.id : `player-stat-${index}`,
      team: typeof record.team === "string" ? record.team : "Tim",
      name: typeof record.name === "string" ? record.name : "Pemain",
      number: typeof record.number === "string" ? record.number : "-",
      position: typeof record.position === "string" ? record.position : "-",
      rating: typeof record.rating === "string" ? record.rating : "-",
      minutes: typeof record.minutes === "string" ? record.minutes : "-",
      goals: typeof record.goals === "string" ? record.goals : "0",
      assists: typeof record.assists === "string" ? record.assists : "0",
      passes: typeof record.passes === "string" ? record.passes : "-",
      shots: typeof record.shots === "string" ? record.shots : "-",
      cards: typeof record.cards === "string" ? record.cards : "-",
    });

    return players;
  }, []);
}

function buildSeedLineups(matchId: string): MatchLineup[] {
  return officialInterSeedLineupsByMatchId[matchId] ?? [];
}

function buildSeedPlayerStats(matchId: string): MatchPlayerStat[] {
  return officialInterSeedPlayerStatsByMatchId[matchId] ?? [];
}

function buildGoalsFromTimeline(timeline: MatchTimelineEvent[]): GoalEvent[] {
  return timeline
    .filter((event) => event.kind === "goal")
    .map((event) => ({
      id: event.id,
      minute: event.minute,
      team: event.team,
      scorer: event.player,
      detail: event.detail,
      assist: event.assist ?? null,
    }));
}

function buildGameLabel(competition: string, status: MatchSnapshot["status"]) {
  if (status === "LIVE") {
    return `${competition} berlangsung`;
  }

  if (status === "FT") {
    return `${competition} selesai`;
  }

  return `Jadwal ${competition}`;
}

function formatSeasonLabel(season: number) {
  return `${season}/${String(season + 1).slice(-2)}`;
}

function getLiveSourceLabel(source: LiveMatchMeta["source"]) {
  return source === "seed" ? "Seed resmi Inter" : "Cache Supabase";
}

function buildLiveMatchMeta(
  season = officialInterSeedMatches[0]?.season ?? new Date().getFullYear(),
  source: LiveMatchMeta["source"] = "seed"
): LiveMatchMeta {
  return {
    season,
    seasonLabel: formatSeasonLabel(season),
    source,
    sourceLabel: getLiveSourceLabel(source),
  };
}

function buildGuestProfile(): UserProfile {
  return {
    id: "guest",
    name: "Suporter Inter",
    username: "guest",
    handle: "@guest",
    email: "",
    favoriteTeam: "",
    points: 0,
    loggedIn: false,
  };
}

function buildUserProfile(
  profile: ProfileRow,
  options?: {
    email?: string;
    favoriteTeam?: string;
    points?: number;
    loggedIn?: boolean;
  }
): UserProfile {
  return {
    id: profile.id,
    name: profile.username,
    username: profile.username,
    handle: `@${profile.username}`,
    email: options?.email ?? "",
    favoriteTeam: options?.favoriteTeam ?? "",
    points: options?.points ?? 0,
    loggedIn: options?.loggedIn ?? false,
  };
}

function parseCompetitionStandings(value: unknown): CompetitionStandingRow[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.reduce<CompetitionStandingRow[]>((rows, item) => {
    if (!item || typeof item !== "object") {
      return rows;
    }

    const record = item as Record<string, unknown>;

    rows.push({
      position: typeof record.position === "number" ? record.position : 0,
      teamName: typeof record.teamName === "string" ? record.teamName : "Tim",
      crestUrl: typeof record.crestUrl === "string" ? record.crestUrl : null,
      played: typeof record.played === "number" ? record.played : 0,
      won: typeof record.won === "number" ? record.won : 0,
      draw: typeof record.draw === "number" ? record.draw : 0,
      lost: typeof record.lost === "number" ? record.lost : 0,
      goalDifference: typeof record.goalDifference === "number" ? record.goalDifference : 0,
      points: typeof record.points === "number" ? record.points : 0,
      form: typeof record.form === "string" ? record.form : null,
      highlight: record.highlight === "club" ? "club" : "neutral",
    });

    return rows;
  }, []);
}

function parseCompetitionScorers(value: unknown): CompetitionScorerRow[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.reduce<CompetitionScorerRow[]>((rows, item) => {
    if (!item || typeof item !== "object") {
      return rows;
    }

    const record = item as Record<string, unknown>;

    rows.push({
      playerName: typeof record.playerName === "string" ? record.playerName : "Pemain",
      teamName: typeof record.teamName === "string" ? record.teamName : "Tim",
      goals: typeof record.goals === "number" ? record.goals : 0,
      assists: typeof record.assists === "number" ? record.assists : null,
      penalties: typeof record.penalties === "number" ? record.penalties : null,
    });

    return rows;
  }, []);
}

function buildFallbackCompetitionSnapshots(): CompetitionSnapshot[] {
  const serieAFixtures = officialInterSeedMatches.filter((match) => match.competition === "Serie A");
  const coppaFixture = officialInterSeedMatches.find((match) => match.competition === "Coppa Italia");

  return [
    {
      id: "fallback-sa",
      clubSlug: "inter",
      competitionCode: "SA",
      competitionName: "Serie A",
      competitionType: "LEAGUE",
      areaName: "Italia",
      seasonLabel: "2025/26",
      currentMatchday: "Menunggu sinkronisasi",
      stageLabel: "Regular season",
      summary: `${serieAFixtures.length} laga liga tersedia di cache`,
      note: "Tambahkan FOOTBALL_DATA_API_KEY agar klasemen Serie A bisa disinkron resmi ke Supabase.",
      sourceName: "Cache pertandingan",
      sourceUrl: "https://www.football-data.org/",
      updatedAt: null,
      standings: [],
      scorers: [],
    },
    {
      id: "fallback-ci",
      clubSlug: "inter",
      competitionCode: "CI",
      competitionName: "Coppa Italia",
      competitionType: "CUP",
      areaName: "Italia",
      seasonLabel: "2025/26",
      currentMatchday: "Knockout",
      stageLabel: coppaFixture?.gameLabel ?? "Babak gugur",
      summary: coppaFixture
        ? `Inter ${coppaFixture.homeScore}-${coppaFixture.awayScore} Como`
        : "Status pertandingan cup belum tersedia",
      note: "Kompetisi format gugur tidak punya klasemen liga. Modul ini menampilkan status babak dari cache laga.",
      sourceName: "Cache pertandingan",
      sourceUrl: null,
      updatedAt: null,
      standings: [],
      scorers: [],
    },
  ];
}

async function getAuthenticatedViewer() {
  const serverClient = await createSupabaseServerClient();

  if (!serverClient) {
    return null;
  }

  const userResult = await serverClient.auth.getUser();
  const user = userResult.data.user;

  if (!user) {
    return null;
  }

  const profileResult = await ensureProfileForUser(serverClient, user);
  const username =
    profileResult.profile?.username ??
    (typeof user.user_metadata.username === "string"
      ? user.user_metadata.username
      : user.email?.split("@")[0] ?? "inter");

  return {
    id: user.id,
    email: user.email ?? "",
    username,
  };
}

async function getTeamsMap(teamIds: string[]) {
  const supabase = createSupabaseAdminClient();

  if (!supabase || !teamIds.length) {
    return new Map<string, TeamRow>();
  }

  const { data, error } = await supabase.from("teams").select("id, name, country").in("id", teamIds);

  if (error || !data) {
    return new Map<string, TeamRow>();
  }

  return new Map(data.map((team) => [team.id, team as TeamRow]));
}

async function getCommentsByMatchIds(matchIds: string[]) {
  const supabase = createSupabaseAdminClient();

  if (!supabase || !matchIds.length) {
    return [] as CommentRow[];
  }

  const { data, error } = await supabase
    .from("comments")
    .select("id, user_id, match_id, article_id, parent_id, body, created_at")
    .in("match_id", matchIds)
    .order("created_at", { ascending: true });

  if (error || !data) {
    return [] as CommentRow[];
  }

  return data as CommentRow[];
}

async function getCommentsByArticleIds(articleIds: string[]) {
  const supabase = createSupabaseAdminClient();

  if (!supabase || !articleIds.length) {
    return [] as CommentRow[];
  }

  const { data, error } = await supabase
    .from("comments")
    .select("id, user_id, match_id, article_id, parent_id, body, created_at")
    .in("article_id", articleIds)
    .order("created_at", { ascending: true });

  if (error || !data) {
    return [] as CommentRow[];
  }

  return data as CommentRow[];
}

async function getProfilesMap(userIds: string[]) {
  const supabase = createSupabaseAdminClient();

  if (!supabase || !userIds.length) {
    return new Map<string, ProfileRow>();
  }

  const { data, error } = await supabase.from("profiles").select("id, username").in("id", userIds);

  if (error || !data) {
    return new Map<string, ProfileRow>();
  }

  return new Map(data.map((profile) => [profile.id, profile as ProfileRow]));
}

async function getPredictionStatsByUserIds(userIds: string[]) {
  const supabase = createSupabaseAdminClient();
  const stats = new Map<string, { points: number; predictions: number }>();

  if (!supabase || !userIds.length) {
    return stats;
  }

  const { data, error } = await supabase
    .from("predictions")
    .select("user_id, points")
    .in("user_id", userIds);

  if (error || !data) {
    return stats;
  }

  (data as PredictionRow[]).forEach((prediction) => {
    if (!prediction.user_id) {
      return;
    }

    const current = stats.get(prediction.user_id) ?? {
      points: 0,
      predictions: 0,
    };

    current.points += prediction.points ?? 0;
    current.predictions += 1;
    stats.set(prediction.user_id, current);
  });

  return stats;
}

async function getFavoriteTeamNamesByUserIds(userIds: string[]) {
  const supabase = createSupabaseAdminClient();
  const favorites = new Map<string, string>();

  if (!supabase || !userIds.length) {
    return favorites;
  }

  const { data, error } = await supabase
    .from("user_favorite_teams")
    .select("user_id, team_id")
    .in("user_id", userIds);

  if (error || !data?.length) {
    return favorites;
  }

  const favoriteRows = data as FavoriteRow[];
  const teamIds = Array.from(new Set(favoriteRows.map((row) => row.team_id)));
  const teamMap = await getTeamsMap(teamIds);

  favoriteRows.forEach((row) => {
    if (favorites.has(row.user_id)) {
      return;
    }

    const team = teamMap.get(row.team_id);

    if (team) {
      favorites.set(row.user_id, team.name);
    }
  });

  return favorites;
}

function buildCommentTree(comments: CommentRow[], profilesMap: Map<string, ProfileRow>) {
  const nodes = new Map<string, CommentNode>();

  comments.forEach((comment) => {
    const profile = comment.user_id ? profilesMap.get(comment.user_id) : null;
    const username = profile?.username ?? "suporter";

    nodes.set(comment.id, {
      id: comment.id,
      author: username,
      handle: `@${username}`,
      body: comment.body,
      postedAt: comment.created_at ? formatDisplayDate(comment.created_at) : "baru saja",
      replies: [],
    });
  });

  const roots: CommentNode[] = [];

  comments.forEach((comment) => {
    const node = nodes.get(comment.id);

    if (!node) {
      return;
    }

    if (comment.parent_id) {
      const parent = nodes.get(comment.parent_id);

      if (parent) {
        parent.replies.push(node);
        return;
      }
    }

    roots.push(node);
  });

  return roots;
}

export async function getFixtures(): Promise<FixtureSummary[]> {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return demoFixtures;
  }

  const { data, error } = await supabase
    .from("matches")
    .select("id, api_fixture_id, home_team_id, away_team_id, competition_name, home_score, away_score, status, status_long, elapsed, match_date, league_id, venue")
    .order("match_date", { ascending: true });

  if (error || !data?.length) {
    return demoFixtures;
  }

  const matches = data as MatchRow[];
  const fallbackById = new Map(demoFixtures.map((fixture) => [fixture.id, fixture]));
  const teamIds = Array.from(
    new Set(matches.flatMap((match) => [match.home_team_id, match.away_team_id]).filter(Boolean) as string[])
  );
  const teamMap = await getTeamsMap(teamIds);

  return matches.map((match, index) => {
    const fallback = fallbackById.get(match.id) ?? demoFixtures[index] ?? demoFixtures[0];
    const homeTeam = toTeamSummary(teamMap.get(match.home_team_id ?? ""), fallback.homeTeam);
    const awayTeam = toTeamSummary(teamMap.get(match.away_team_id ?? ""), fallback.awayTeam);
    const kickoffAt = match.match_date ?? fallback.kickoffAt;

    return {
      id: match.id,
      routeId: buildMatchRouteId(match.api_fixture_id, match.id),
      dateKey: normalizeDateKey(kickoffAt),
      dateLabel: formatMatchDateWib(kickoffAt),
      competition: getCompetitionLabel(match.league_id, fallback.competition, match.competition_name),
      venue: getVenueLabel(match.id, fallbackById, match.venue),
      status: mapStatus(match.status),
      kickoffAt,
      homeTeam,
      awayTeam,
      homeScore: match.home_score ?? 0,
      awayScore: match.away_score ?? 0,
    };
  });
}

export async function getFixturesByDate(dateKey?: string): Promise<FixtureSummary[]> {
  const fixtures = await getFixtures();

  if (!dateKey) {
    return fixtures;
  }

  return fixtures.filter((fixture) => fixture.dateKey === dateKey);
}

export async function getArticles(): Promise<Article[]> {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return demoArticles;
  }

  const { data, error } = await supabase
    .from("articles")
    .select("slug, title, body, created_at, cover_url, source_name, source_url, source_label, source_region, editorial_status, featured, managed_by, image_alt")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error || !data?.length) {
    return demoArticles;
  }

  const articleRows = data as ArticleRow[];

  return articleRows.map((article, index) => {
    const fallback = demoArticles.find((item) => item.slug === article.slug) ?? demoArticles[index] ?? demoArticles[0];

    return {
      slug: article.slug,
      category: fallback.category,
      title: article.title,
      excerpt: fallback.excerpt,
      body: article.body ? article.body.split(/\n{2,}/).filter(Boolean) : fallback.body,
      readTime: fallback.readTime,
      publishedAt: article.created_at ? formatDisplayDate(article.created_at) : fallback.publishedAt,
      relatedSlugs: fallback.relatedSlugs,
      coverUrl: article.cover_url ?? fallback.coverUrl,
      imageAlt: article.image_alt ?? fallback.imageAlt,
      sourceName: article.source_name ?? fallback.sourceName,
      sourceUrl: article.source_url ?? fallback.sourceUrl,
      sourceLabel: article.source_label ?? fallback.sourceLabel,
      sourceRegion: article.source_region ?? fallback.sourceRegion,
      editorialStatus: article.editorial_status ?? fallback.editorialStatus,
      featured: article.featured ?? fallback.featured,
      managedBy: article.managed_by ?? fallback.managedBy,
    };
  });
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const articles = await getArticles();
  return articles.find((article) => article.slug === slug) ?? null;
}

export async function getRelatedArticles(slugs: string[]): Promise<Article[]> {
  const articles = await getArticles();
  return articles.filter((article) => slugs.includes(article.slug));
}

export async function getNewsSources(): Promise<NewsSource[]> {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return defaultNewsSources;
  }

  const { data, error } = await supabase
    .from("news_sources")
    .select("slug, name, base_url, source_label, source_region, language, description, trust_note, enabled, priority")
    .order("priority", { ascending: true });

  if (error || !data?.length) {
    return defaultNewsSources;
  }

  const sourceRows = data as NewsSourceRow[];

  return sourceRows.map((source) => ({
    slug: source.slug,
    name: source.name,
    baseUrl: source.base_url,
    sourceLabel: source.source_label,
    region: source.source_region,
    language: source.language ?? "ID",
    description: source.description ?? "Sumber editorial untuk modul berita Inter.",
    trustNote: source.trust_note ?? "Dipakai admin sebagai feed referensi berita.",
    enabled: source.enabled ?? true,
    priority: source.priority ?? 100,
  }));
}

export async function getNewsAdminSnapshot(): Promise<NewsAdminSnapshot> {
  const viewer = await getAuthenticatedViewer();
  const [articles, sources, ingestQueue] = await Promise.all([
    getArticles(),
    getNewsSources(),
    getInterOfficialIngestQueue(),
  ]);

  return {
    access: resolveNewsAdminAccess(viewer?.username),
    sources,
    articles,
    ingestQueue,
  };
}

export async function getMatchById(id: string): Promise<MatchSnapshot | null> {
  const liveFallback = demoDashboard.liveMatch;
  const fallbackFixture =
    demoFixtures.find((item) => item.id === id || item.routeId === id) ?? null;
  const isFeaturedSeedMatch = id === liveFallback.id || id === liveFallback.routeId;
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    const fixture = fallbackFixture;

    if (!fixture) {
      return null;
    }

    return {
      id: fixture.id,
      routeId: buildMatchRouteId(
        officialInterSeedMatches.find((match) => match.id === fixture.id)?.apiFixtureId ?? null,
        fixture.id
      ),
      league: fixture.competition,
      gameweek: isFeaturedSeedMatch ? liveFallback.gameweek : buildGameLabel(fixture.competition, fixture.status),
      status: fixture.status,
      elapsed: isFeaturedSeedMatch && liveFallback.status === "LIVE" ? liveFallback.elapsed : null,
      updatedAt: isFeaturedSeedMatch ? liveFallback.updatedAt : null,
      startedAt: fixture.kickoffAt,
      kickoffAt: fixture.kickoffAt,
      kickoffLabel: fixture.dateLabel,
      homeTeam: fixture.homeTeam,
      awayTeam: fixture.awayTeam,
      homeScore: fixture.homeScore,
      awayScore: fixture.awayScore,
      venue: fixture.venue,
      aggregate: isFeaturedSeedMatch ? liveFallback.aggregate : "",
      possessionHome: isFeaturedSeedMatch ? liveFallback.possessionHome : 50,
      prediction: isFeaturedSeedMatch ? liveFallback.prediction : buildNeutralPrediction(),
      goals: isFeaturedSeedMatch ? liveFallback.goals : [],
      timeline: isFeaturedSeedMatch ? buildTimelineFromGoals(liveFallback.goals) : [],
      stats: isFeaturedSeedMatch ? buildStatsFromPossession(liveFallback.possessionHome) : [],
      lineups: isFeaturedSeedMatch ? liveFallback.lineups : buildSeedLineups(fixture.id),
      playerStats: isFeaturedSeedMatch ? liveFallback.playerStats : buildSeedPlayerStats(fixture.id),
    };
  }

  const { data, error } = await supabase
    .from("matches")
    .select(
      "id, api_fixture_id, home_team_id, away_team_id, competition_name, home_score, away_score, status, status_long, elapsed, match_date, league_id, venue, live_events, live_statistics, live_lineups, live_player_stats, updated_at"
    )
    .or(
      /^\d+$/.test(id)
        ? `api_fixture_id.eq.${Number(id)}`
        : `id.eq.${id}`
    )
    .maybeSingle();

  if (error || !data) {
    if (!fallbackFixture) {
      return null;
    }

    return {
      id: fallbackFixture.id,
      routeId: buildMatchRouteId(
        officialInterSeedMatches.find((item) => item.id === fallbackFixture.id)?.apiFixtureId ?? null,
        fallbackFixture.id
      ),
      league: fallbackFixture.competition,
      gameweek: isFeaturedSeedMatch
        ? liveFallback.gameweek
        : buildGameLabel(fallbackFixture.competition, fallbackFixture.status),
      status: fallbackFixture.status,
      elapsed: isFeaturedSeedMatch && liveFallback.status === "LIVE" ? liveFallback.elapsed : null,
      updatedAt: isFeaturedSeedMatch ? liveFallback.updatedAt : null,
      startedAt: fallbackFixture.kickoffAt,
      kickoffAt: fallbackFixture.kickoffAt,
      kickoffLabel: fallbackFixture.dateLabel,
      homeTeam: fallbackFixture.homeTeam,
      awayTeam: fallbackFixture.awayTeam,
      homeScore: fallbackFixture.homeScore,
      awayScore: fallbackFixture.awayScore,
      venue: fallbackFixture.venue,
      aggregate: isFeaturedSeedMatch ? liveFallback.aggregate : "",
      possessionHome: isFeaturedSeedMatch ? liveFallback.possessionHome : 50,
      prediction: isFeaturedSeedMatch ? liveFallback.prediction : buildNeutralPrediction(),
      goals: isFeaturedSeedMatch ? liveFallback.goals : [],
      timeline: isFeaturedSeedMatch ? buildTimelineFromGoals(liveFallback.goals) : [],
      stats: isFeaturedSeedMatch ? buildStatsFromPossession(liveFallback.possessionHome) : [],
      lineups: isFeaturedSeedMatch ? liveFallback.lineups : buildSeedLineups(fallbackFixture.id),
      playerStats: isFeaturedSeedMatch ? liveFallback.playerStats : buildSeedPlayerStats(fallbackFixture.id),
    };
  }

  const match = data as MatchRow;
  const fallback = fallbackFixture ?? demoFixtures[0]!;
  const teamIds = [match.home_team_id, match.away_team_id].filter(Boolean) as string[];
  const teamMap = await getTeamsMap(teamIds);
  const homeTeam = toTeamSummary(teamMap.get(match.home_team_id ?? ""), fallback.homeTeam);
  const awayTeam = toTeamSummary(teamMap.get(match.away_team_id ?? ""), fallback.awayTeam);
  const status = mapStatus(match.status);
  const kickoffAt = match.match_date ?? fallback.kickoffAt;
  const timeline = parseTimelineEvents(match.live_events);
  const stats = parseMatchStatistics(match.live_statistics);
  const lineups = parseMatchLineups(match.live_lineups);
  const playerStats = parseMatchPlayerStats(match.live_player_stats);
  const goals =
    timeline.length > 0 ? buildGoalsFromTimeline(timeline) : isFeaturedSeedMatch ? liveFallback.goals : [];
  const possessionStat = stats.find((item) => item.label === "Ball Possession");
  const possessionHome =
    possessionStat && possessionStat.home.endsWith("%")
      ? Number.parseInt(possessionStat.home, 10)
      : isFeaturedSeedMatch
        ? liveFallback.possessionHome
        : 50;

  return {
    id: match.id,
    routeId: buildMatchRouteId(match.api_fixture_id, match.id),
    league: getCompetitionLabel(match.league_id, fallback.competition, match.competition_name),
    gameweek: isFeaturedSeedMatch ? liveFallback.gameweek : buildGameLabel(fallback.competition, status),
    status,
    elapsed: match.elapsed,
    updatedAt: match.updated_at,
    startedAt: kickoffAt,
    kickoffAt,
    kickoffLabel: formatMatchDateWib(kickoffAt),
    homeTeam,
    awayTeam,
    homeScore: match.home_score ?? fallback.homeScore,
    awayScore: match.away_score ?? fallback.awayScore,
    venue: getVenueLabel(match.id, new Map([[fallback.id, fallback]]), match.venue),
    aggregate: isFeaturedSeedMatch ? liveFallback.aggregate : "",
    possessionHome,
    prediction: isFeaturedSeedMatch ? liveFallback.prediction : buildNeutralPrediction(),
    goals,
    timeline: timeline.length > 0 ? timeline : isFeaturedSeedMatch ? buildTimelineFromGoals(liveFallback.goals) : [],
    stats: stats.length > 0 ? stats : isFeaturedSeedMatch ? buildStatsFromPossession(liveFallback.possessionHome) : [],
    lineups: lineups.length > 0 ? lineups : isFeaturedSeedMatch ? liveFallback.lineups : buildSeedLineups(match.id),
    playerStats:
      playerStats.length > 0
        ? playerStats
        : isFeaturedSeedMatch
          ? liveFallback.playerStats
          : buildSeedPlayerStats(match.id),
  };
}

export async function getLiveMatchMeta(matchId?: string): Promise<LiveMatchMeta> {
  const fallback = buildLiveMatchMeta();
  const supabase = createSupabaseAdminClient();

  if (!supabase || !matchId) {
    return fallback;
  }

  const { data, error } = await supabase
    .from("matches")
    .select("api_fixture_id, season")
    .eq("id", matchId)
    .maybeSingle();

  if (error || !data) {
    return fallback;
  }

  const row = data as MatchMetaRow;
  const season = row.season ?? fallback.season;
  const source = row.api_fixture_id >= PLACEHOLDER_FIXTURE_API_ID ? "seed" : "cache";

  return buildLiveMatchMeta(season, source);
}

export async function getForumThreads(teamId?: string): Promise<ForumThread[]> {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from("matches")
    .select("id, home_team_id, away_team_id, home_score, away_score, status, match_date, league_id")
    .order("match_date", { ascending: true });

  if (error || !data?.length) {
    return [];
  }

  const matches = data as MatchRow[];
  const teamIds = Array.from(
    new Set(matches.flatMap((match) => [match.home_team_id, match.away_team_id]).filter(Boolean) as string[])
  );
  const teamMap = await getTeamsMap(teamIds);
  const comments = await getCommentsByMatchIds(matches.map((match) => match.id));
  const commentsByMatch = new Map<string, CommentRow[]>();

  comments.forEach((comment) => {
    if (!comment.match_id) {
      return;
    }

    const bucket = commentsByMatch.get(comment.match_id) ?? [];
    bucket.push(comment);
    commentsByMatch.set(comment.match_id, bucket);
  });

  const teamThreads = new Map<string, ForumThread>();

  matches.forEach((match) => {
    const relevantTeams = [match.home_team_id, match.away_team_id].filter(Boolean) as string[];

    relevantTeams.forEach((teamKey) => {
      const team = teamMap.get(teamKey);

      if (!team) {
        return;
      }

      const slug = slugify(team.name);

      if (teamId && slug !== teamId) {
        return;
      }

      const existing = teamThreads.get(slug);

      if (existing) {
        return;
      }

      const homeTeam = toTeamSummary(teamMap.get(match.home_team_id ?? ""), demoFixtures[0]?.homeTeam ?? demoDashboard.liveMatch.homeTeam);
      const awayTeam = toTeamSummary(teamMap.get(match.away_team_id ?? ""), demoFixtures[0]?.awayTeam ?? demoDashboard.liveMatch.awayTeam);
      const matchComments = commentsByMatch.get(match.id) ?? [];

      teamThreads.set(slug, {
        id: `${slug}-${match.id}`,
        teamId: slug,
        matchId: match.id,
        title: `Forum ${team.name}`,
        excerpt: `Diskusi relasional untuk ${homeTeam.name} vs ${awayTeam.name} pada ${match.match_date ? formatMatchDateWib(match.match_date) : "jadwal terdekat"}.`,
        author: "Pusat Laga Inter",
        handle: "@matchhub",
        postedAt: match.match_date ? formatMatchDateWib(match.match_date) : "jadwal belum ada",
        viewers: matchComments.length,
        repliesCount: matchComments.length,
        likes: 0,
        accent: team.name === "Inter" ? "blue" : "red",
        comments: [],
      });
    });
  });

  return Array.from(teamThreads.values());
}

export async function getForumThreadByTeamId(teamId: string): Promise<ForumThread | null> {
  const thread = (await getForumThreads(teamId))[0];

  if (!thread?.matchId) {
    return thread ?? null;
  }

  return getForumThreadByMatchId(thread.matchId, teamId);
}

export async function getForumThreadByMatchId(matchId: string, forcedTeamId?: string): Promise<ForumThread | null> {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("matches")
    .select("id, home_team_id, away_team_id, home_score, away_score, status, match_date, league_id")
    .eq("id", matchId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const match = data as MatchRow;
  const teamIds = [match.home_team_id, match.away_team_id].filter(Boolean) as string[];
  const teamMap = await getTeamsMap(teamIds);
  const comments = await getCommentsByMatchIds([match.id]);
  const profilesMap = await getProfilesMap(
    Array.from(new Set(comments.map((comment) => comment.user_id).filter(Boolean) as string[]))
  );

  const homeTeam = toTeamSummary(teamMap.get(match.home_team_id ?? ""), demoDashboard.liveMatch.homeTeam);
  const awayTeam = toTeamSummary(teamMap.get(match.away_team_id ?? ""), demoDashboard.liveMatch.awayTeam);
  const primaryTeamName =
    teamIds
      .map((teamKey) => teamMap.get(teamKey))
      .find((team) => slugify(team?.name ?? "") === forcedTeamId)?.name ?? homeTeam.name;

  return {
    id: `${forcedTeamId ?? slugify(primaryTeamName)}-${match.id}`,
    teamId: forcedTeamId ?? slugify(primaryTeamName),
    matchId: match.id,
    title: `Forum ${primaryTeamName}`,
    excerpt: `Ruang diskusi untuk ${homeTeam.name} vs ${awayTeam.name}.`,
    author: "Pusat Laga Inter",
    handle: "@matchhub",
    postedAt: match.match_date ? formatMatchDateWib(match.match_date) : "jadwal belum ada",
    viewers: comments.length,
    repliesCount: comments.length,
    likes: 0,
    accent: primaryTeamName === "Inter" ? "blue" : "red",
    comments: buildCommentTree(comments, profilesMap),
  };
}

export async function getForumThreadByArticleId(articleId: string): Promise<ForumThread | null> {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("articles")
    .select("id, slug, title, created_at")
    .eq("id", articleId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const article = data as ArticleRow;
  const comments = await getCommentsByArticleIds([article.id]);
  const profilesMap = await getProfilesMap(
    Array.from(new Set(comments.map((comment) => comment.user_id).filter(Boolean) as string[]))
  );

  return {
    id: `article-${article.slug}`,
    teamId: "inter",
    articleId: article.id,
    title: `Forum artikel: ${article.title}`,
    excerpt: "Diskusi relasional untuk artikel resmi yang sudah masuk ke cache Supabase.",
    author: "Redaksi Inter",
    handle: "@redaksiinter",
    postedAt: article.created_at ? formatDisplayDate(article.created_at) : "baru saja",
    viewers: comments.length,
    repliesCount: comments.length,
    likes: 0,
    accent: "blue",
    comments: buildCommentTree(comments, profilesMap),
  };
}

export async function getCompetitionSnapshots(clubSlug = "inter"): Promise<CompetitionSnapshot[]> {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return buildFallbackCompetitionSnapshots();
  }

  const { data, error } = await supabase
    .from("competition_snapshots")
    .select(
      "id, club_slug, team_name, competition_code, competition_name, competition_type, area_name, season_label, current_matchday, stage_label, summary, note, source_name, source_url, standings, scorers, updated_at"
    )
    .eq("club_slug", clubSlug)
    .order("competition_type", { ascending: true })
    .order("competition_name", { ascending: true });

  if (error || !data?.length) {
    return buildFallbackCompetitionSnapshots();
  }

  return (data as CompetitionSnapshotRow[]).map((competition) => ({
    id: competition.id,
    clubSlug: competition.club_slug,
    competitionCode: competition.competition_code,
    competitionName: competition.competition_name,
    competitionType: competition.competition_type,
    areaName: competition.area_name,
    seasonLabel: competition.season_label,
    currentMatchday: competition.current_matchday,
    stageLabel: competition.stage_label,
    summary: competition.summary,
    note: competition.note,
    sourceName: competition.source_name,
    sourceUrl: competition.source_url,
    updatedAt: competition.updated_at,
    standings: parseCompetitionStandings(competition.standings),
    scorers: parseCompetitionScorers(competition.scorers),
  }));
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase.from("predictions").select("user_id, points");

  if (error || !data?.length) {
    return [];
  }

  const stats = new Map<string, { points: number; predictions: number }>();

  (data as PredictionRow[]).forEach((prediction) => {
    if (!prediction.user_id) {
      return;
    }

    const current = stats.get(prediction.user_id) ?? {
      points: 0,
      predictions: 0,
    };

    current.points += prediction.points ?? 0;
    current.predictions += 1;
    stats.set(prediction.user_id, current);
  });

  const userIds = Array.from(stats.keys());

  if (!userIds.length) {
    return [];
  }

  const profilesMap = await getProfilesMap(userIds);

  return userIds
    .map((userId) => {
      const profile = profilesMap.get(userId);
      const summary = stats.get(userId);

      if (!profile || !summary) {
        return null;
      }

      return {
        id: profile.id,
        name: profile.username,
        handle: `@${profile.username}`,
        points: summary.points,
        streak: `${summary.predictions} prediksi`,
      };
    })
    .filter((entry): entry is LeaderboardEntry => Boolean(entry))
    .sort((left, right) => right.points - left.points || left.name.localeCompare(right.name))
    .slice(0, 10);
}

export async function getProfileSnapshot(): Promise<UserProfile> {
  const viewer = await getAuthenticatedViewer();

  if (!viewer) {
    return buildGuestProfile();
  }

  const profile = {
    id: viewer.id,
    username: viewer.username,
  } satisfies ProfileRow;
  const [favoriteTeams, predictionStats] = await Promise.all([
    getFavoriteTeamNamesByUserIds([viewer.id]),
    getPredictionStatsByUserIds([viewer.id]),
  ]);
  const summary = predictionStats.get(viewer.id);

  return buildUserProfile(profile, {
    email: viewer.email,
    favoriteTeam: favoriteTeams.get(viewer.id) ?? "",
    points: summary?.points ?? 0,
    loggedIn: true,
  });
}

export async function getProfileByUsername(username: string): Promise<UserProfile | null> {
  const viewer = await getAuthenticatedViewer();
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase.from("profiles").select("id, username, avatar_url, bio").eq("username", username).maybeSingle();

  if (error || !data) {
    return null;
  }

  const [favoriteTeams, predictionStats] = await Promise.all([
    getFavoriteTeamNamesByUserIds([data.id]),
    getPredictionStatsByUserIds([data.id]),
  ]);
  const summary = predictionStats.get(data.id);
  const isOwnProfile = viewer?.id === data.id;

  return buildUserProfile(data as ProfileRow, {
    email: isOwnProfile ? viewer?.email ?? "" : "",
    favoriteTeam: favoriteTeams.get(data.id) ?? "",
    points: summary?.points ?? 0,
    loggedIn: isOwnProfile,
  });
}

export async function getDashboardSnapshot(): Promise<DashboardSnapshot> {
  const [fixtures, articles, threads, leaderboard, profile] = await Promise.all([
    getFixtures(),
    getArticles(),
    getForumThreads(),
    getLeaderboard(),
    getProfileSnapshot(),
  ]);

  const liveFixture =
    fixtures.find((fixture) => fixture.status === "LIVE") ??
    fixtures.find((fixture) => fixture.status === "UPCOMING") ??
    fixtures[0] ??
    demoFixtures[0];
  const liveMatch = liveFixture
    ? await getMatchById(liveFixture.id)
    : demoDashboard.liveMatch;

  return {
    ...demoDashboard,
    liveMatch: liveMatch ?? demoDashboard.liveMatch,
    fixtures,
    articles,
    threads,
    leaderboard,
    profile,
  };
}
