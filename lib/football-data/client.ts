import "server-only";

import { hasFootballDataEnv, readEnv } from "@/lib/env";

type FootballDataArea = {
  id: number;
  name: string;
  code: string | null;
  flag: string | null;
};

type FootballDataCompetition = {
  id: number;
  name: string;
  code: string;
  type: "LEAGUE" | "CUP";
  emblem: string | null;
};

type FootballDataSeason = {
  id: number;
  startDate: string;
  endDate: string;
  currentMatchday: number | null;
};

type FootballDataTeam = {
  id: number;
  name: string;
  shortName: string | null;
  tla: string | null;
  crest: string | null;
};

type FootballDataStandingEntry = {
  position: number;
  team: FootballDataTeam;
  playedGames: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  form: string | null;
};

type FootballDataStandingGroup = {
  stage: string;
  type: string;
  group: string | null;
  table: FootballDataStandingEntry[];
};

export type FootballDataCompetitionStandings = {
  area: FootballDataArea;
  competition: FootballDataCompetition;
  season: FootballDataSeason;
  standings: FootballDataStandingGroup[];
};

export type FootballDataCompetitionScorer = {
  player: {
    id: number;
    name: string;
  };
  team: FootballDataTeam;
  playedMatches: number;
  goals: number;
  assists: number | null;
  penalties: number | null;
};

export type FootballDataCompetitionScorers = {
  competition: FootballDataCompetition;
  season: FootballDataSeason;
  scorers: FootballDataCompetitionScorer[];
};

async function fetchFootballData<T>(path: string): Promise<T> {
  if (!hasFootballDataEnv) {
    throw new Error("FOOTBALL_DATA_API_KEY is not configured.");
  }

  const response = await fetch(`https://api.football-data.org/v4${path}`, {
    headers: {
      "X-Auth-Token": readEnv("FOOTBALL_DATA_API_KEY"),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`football-data.org request failed with ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function fetchCompetitionStandings(competitionCode: string) {
  return fetchFootballData<FootballDataCompetitionStandings>(
    `/competitions/${competitionCode}/standings`
  );
}

export async function fetchCompetitionScorers(competitionCode: string) {
  return fetchFootballData<FootballDataCompetitionScorers>(
    `/competitions/${competitionCode}/scorers`
  );
}
