import "server-only";

import { revalidatePath } from "next/cache";

import { fetchCompetitionScorers, fetchCompetitionStandings } from "@/lib/football-data/client";
import { hasFootballDataEnv } from "@/lib/env";
import { officialInterSeedMatches } from "@/lib/bootstrap/inter-data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatMatchDateWib } from "@/lib/utils/date";

type MatchCacheRow = {
  id: string;
  api_fixture_id: number;
  home_team_id: string | null;
  away_team_id: string | null;
  competition_name: string | null;
  home_score: number | null;
  away_score: number | null;
  status: string | null;
  match_date: string | null;
  league_id: number | null;
  updated_at: string | null;
};

type TeamRow = {
  id: string;
  name: string;
};

type CompetitionDescriptor = {
  code: string;
  name: string;
  type: "LEAGUE" | "CUP";
  areaName: string;
};

type CompetitionStandingCacheRow = {
  position: number;
  teamName: string;
  crestUrl: string | null;
  played: number;
  won: number;
  draw: number;
  lost: number;
  goalDifference: number;
  points: number;
  form: string | null;
  highlight: "club" | "neutral";
};

type CompetitionScorerCacheRow = {
  playerName: string;
  teamName: string;
  goals: number;
  assists: number | null;
  penalties: number | null;
};

const INTER_TEAM_NAME = "Inter";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatSeasonLabel(startDate: string, endDate: string) {
  const startYear = new Date(startDate).getFullYear();
  const endYear = new Date(endDate).getFullYear();

  if (!Number.isFinite(startYear) || !Number.isFinite(endYear)) {
    return "-";
  }

  return `${startYear}/${String(endYear).slice(-2)}`;
}

function resolveCompetitionDescriptor(match: MatchCacheRow): CompetitionDescriptor | null {
  const seedMatch = officialInterSeedMatches.find((item) => item.id === match.id);
  const competitionName = match.competition_name ?? seedMatch?.competition ?? null;
  const normalizedName = competitionName?.toLowerCase() ?? "";

  if (match.league_id === 135) {
    return {
      code: "SA",
      name: "Serie A",
      type: "LEAGUE",
      areaName: "Italia",
    };
  }

  if (normalizedName.includes("serie a")) {
    return {
      code: "SA",
      name: competitionName ?? "Serie A",
      type: "LEAGUE",
      areaName: "Italia",
    };
  }

  if (normalizedName.includes("coppa italia")) {
    return {
      code: "CI",
      name: competitionName ?? "Coppa Italia",
      type: "CUP",
      areaName: "Italia",
    };
  }

  if (normalizedName.includes("champions league")) {
    return {
      code: "CL",
      name: competitionName ?? "UEFA Champions League",
      type: "CUP",
      areaName: "Eropa",
    };
  }

  if (normalizedName.includes("supercoppa")) {
    return {
      code: "SC",
      name: competitionName ?? "Supercoppa Italiana",
      type: "CUP",
      areaName: "Italia",
    };
  }

  if (normalizedName.includes("club world cup")) {
    return {
      code: "CWC",
      name: competitionName ?? "FIFA Club World Cup",
      type: "CUP",
      areaName: "Dunia",
    };
  }

  if (competitionName) {
    return {
      code: `GEN-${(match.league_id ?? slugify(competitionName)).toString().toUpperCase()}`,
      name: competitionName,
      type: "CUP",
      areaName: "Kompetisi resmi",
    };
  }

  return null;
}

function buildCupSummary(descriptor: CompetitionDescriptor, match: MatchCacheRow, teamMap: Map<string, string>) {
  const homeTeam = teamMap.get(match.home_team_id ?? "") ?? "Tuan rumah";
  const awayTeam = teamMap.get(match.away_team_id ?? "") ?? "Tamu";
  const seedMatch = officialInterSeedMatches.find((item) => item.id === match.id);
  const stageLabel = seedMatch?.gameLabel ?? "Babak gugur";

  if (match.status === "FT") {
    return {
      stageLabel,
      currentMatchday: "Knockout",
      summary: `${homeTeam} ${match.home_score ?? 0}-${match.away_score ?? 0} ${awayTeam}`,
      note: `${descriptor.name} memakai format gugur, jadi tidak punya klasemen liga. Yang ditampilkan adalah status babak terakhir dari cache pertandingan.`,
    };
  }

  return {
    stageLabel,
    currentMatchday: "Knockout",
    summary: `${homeTeam} vs ${awayTeam} • ${match.match_date ? formatMatchDateWib(match.match_date) : "jadwal menyusul"}`,
    note: `${descriptor.name} memakai format gugur, jadi modul ini menampilkan ringkasan babak, bukan tabel poin.`,
  };
}

function revalidateCompetitionPaths() {
  revalidatePath("/competitions");
}

export async function syncCompetitionSnapshots(clubSlug = "inter") {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return {
      ok: false,
      reason: "Supabase service role key is missing.",
      syncedCompetitions: 0,
    };
  }

  const teamResult = await supabase.from("teams").select("id, name");

  if (teamResult.error) {
    throw new Error(teamResult.error.message);
  }

  const teams = (teamResult.data ?? []) as TeamRow[];
  const clubTeam = teams.find((team) => team.name.toLowerCase() === INTER_TEAM_NAME.toLowerCase());

  if (!clubTeam) {
    return {
      ok: false,
      reason: "Tim Inter belum tersedia di cache tim.",
      syncedCompetitions: 0,
    };
  }

  const matchesResult = await supabase
    .from("matches")
    .select("id, api_fixture_id, home_team_id, away_team_id, competition_name, home_score, away_score, status, match_date, league_id, updated_at")
    .or(`home_team_id.eq.${clubTeam.id},away_team_id.eq.${clubTeam.id}`)
    .order("match_date", { ascending: true });

  if (matchesResult.error) {
    throw new Error(matchesResult.error.message);
  }

  const matches = (matchesResult.data ?? []) as MatchCacheRow[];
  const teamMap = new Map(teams.map((team) => [team.id, team.name]));
  const latestMatchByCompetition = new Map<string, { descriptor: CompetitionDescriptor; match: MatchCacheRow }>();

  matches.forEach((match) => {
    const descriptor = resolveCompetitionDescriptor(match);

    if (!descriptor) {
      return;
    }

    const current = latestMatchByCompetition.get(descriptor.code);

    if (!current) {
      latestMatchByCompetition.set(descriptor.code, { descriptor, match });
      return;
    }

    const currentDate = current.match.match_date ? new Date(current.match.match_date).getTime() : 0;
    const nextDate = match.match_date ? new Date(match.match_date).getTime() : 0;

    if (nextDate >= currentDate) {
      latestMatchByCompetition.set(descriptor.code, { descriptor, match });
    }
  });

  const payloads = await Promise.all(
    Array.from(latestMatchByCompetition.values()).map(async ({ descriptor, match }) => {
      if (descriptor.type === "LEAGUE" && hasFootballDataEnv) {
        try {
          const [standingsResponse, scorersResponse] = await Promise.all([
            fetchCompetitionStandings(descriptor.code),
            fetchCompetitionScorers(descriptor.code),
          ]);
          const totalStanding =
            standingsResponse.standings.find((standing) => standing.type === "TOTAL") ??
            standingsResponse.standings[0];

          const standings = (totalStanding?.table ?? []).map((entry) => ({
            position: entry.position,
            teamName: entry.team.shortName || entry.team.name,
            crestUrl: entry.team.crest,
            played: entry.playedGames,
            won: entry.won,
            draw: entry.draw,
            lost: entry.lost,
            goalDifference: entry.goalDifference,
            points: entry.points,
            form: entry.form,
            highlight: entry.team.name.toLowerCase() === INTER_TEAM_NAME.toLowerCase() ? "club" : "neutral",
          })) satisfies CompetitionStandingCacheRow[];
          const scorers = (scorersResponse.scorers ?? []).slice(0, 5).map((entry) => ({
            playerName: entry.player.name,
            teamName: entry.team.shortName || entry.team.name,
            goals: entry.goals,
            assists: entry.assists,
            penalties: entry.penalties,
          })) satisfies CompetitionScorerCacheRow[];

          return {
            club_slug: clubSlug,
            team_name: clubTeam.name,
            competition_code: descriptor.code,
            competition_name: standingsResponse.competition.name,
            competition_type: descriptor.type,
            area_name: standingsResponse.area.name,
            season_label: formatSeasonLabel(
              standingsResponse.season.startDate,
              standingsResponse.season.endDate
            ),
            current_matchday: standingsResponse.season.currentMatchday
              ? `Matchday ${standingsResponse.season.currentMatchday}`
              : "Klasemen terkini",
            stage_label: totalStanding?.stage ?? "Regular season",
            summary: `${standingsResponse.competition.name} • ${standings.length} tim`,
            note: "Klasemen resmi disinkron otomatis dari football-data.org.",
            source_name: "football-data.org",
            source_url: "https://www.football-data.org/",
            standings,
            scorers,
            updated_at: new Date().toISOString(),
          };
        } catch (error) {
          return {
            club_slug: clubSlug,
            team_name: clubTeam.name,
            competition_code: descriptor.code,
            competition_name: descriptor.name,
            competition_type: descriptor.type,
            area_name: descriptor.areaName,
            season_label: "-",
            current_matchday: "Sinkronisasi gagal",
            stage_label: "Regular season",
            summary: `${descriptor.name} • menunggu data`,
            note:
              error instanceof Error
                ? `football-data.org belum bisa mengembalikan klasemen: ${error.message}`
                : "football-data.org belum bisa mengembalikan klasemen.",
            source_name: "football-data.org",
            source_url: "https://www.football-data.org/",
            standings: [],
            scorers: [],
            updated_at: new Date().toISOString(),
          };
        }
      }

      if (descriptor.type === "LEAGUE") {
        return {
          club_slug: clubSlug,
          team_name: clubTeam.name,
          competition_code: descriptor.code,
          competition_name: descriptor.name,
          competition_type: descriptor.type,
          area_name: descriptor.areaName,
          season_label: `${new Date().getFullYear() - 1}/${String(new Date().getFullYear()).slice(-2)}`,
          current_matchday: "Menunggu sinkronisasi",
          stage_label: "Regular season",
          summary: `${descriptor.name} • tambahkan API key`,
          note: "Tambahkan FOOTBALL_DATA_API_KEY agar klasemen resmi bisa disinkron otomatis ke cache Supabase.",
          source_name: "football-data.org",
          source_url: "https://www.football-data.org/",
          standings: [],
          scorers: [],
          updated_at: new Date().toISOString(),
        };
      }

      const cupSummary = buildCupSummary(descriptor, match, teamMap);

      return {
        club_slug: clubSlug,
        team_name: clubTeam.name,
        competition_code: descriptor.code,
        competition_name: descriptor.name,
        competition_type: descriptor.type,
        area_name: descriptor.areaName,
        season_label: `${new Date().getFullYear() - 1}/${String(new Date().getFullYear()).slice(-2)}`,
        current_matchday: cupSummary.currentMatchday,
        stage_label: cupSummary.stageLabel,
        summary: cupSummary.summary,
        note: cupSummary.note,
        source_name: "Cache pertandingan",
        source_url: null,
        standings: [],
        scorers: [],
        updated_at: new Date().toISOString(),
      };
    })
  );

  const upsertResult = await supabase.from("competition_snapshots").upsert(payloads, {
    onConflict: "club_slug,competition_code",
  });

  if (upsertResult.error) {
    throw new Error(upsertResult.error.message);
  }

  revalidateCompetitionPaths();

  return {
    ok: true,
    syncedCompetitions: payloads.length,
    source: hasFootballDataEnv ? "cache+api" : "cache",
  };
}
