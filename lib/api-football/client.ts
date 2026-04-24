import "server-only";

import { hasApiFootballEnv, readEnv } from "@/lib/env";

type ApiFootballEnvelope<T> = {
  errors?: string[] | Record<string, string>;
  response: T;
};

type SearchParams = Record<string, string | number | undefined>;

export type ApiFootballTeamItem = {
  team: {
    id: number;
    name: string;
    country: string | null;
    logo: string | null;
  };
};

export type ApiFootballLeagueItem = {
  league: {
    id: number;
    name: string;
    type: string;
    logo: string | null;
  };
  country?: {
    name: string | null;
    code: string | null;
    flag: string | null;
  } | null;
  seasons?: Array<{
    year: number;
    start: string | null;
    end: string | null;
    current: boolean;
  }>;
};

export type ApiFootballFixtureItem = {
  fixture: {
    id: number;
    date: string;
    timestamp: number;
    venue: {
      name: string | null;
      city: string | null;
    };
    status: {
      short: string;
      long: string;
      elapsed: number | null;
      extra: number | null;
    };
  };
  league: {
    id: number;
    name: string;
    country: string | null;
    season: number;
    round: string | null;
  };
  teams: {
    home: {
      id: number;
      name: string;
      logo: string | null;
    };
    away: {
      id: number;
      name: string;
      logo: string | null;
    };
  };
  goals: {
    home: number | null;
    away: number | null;
  };
  score?: {
    halftime?: {
      home: number | null;
      away: number | null;
    } | null;
    fulltime?: {
      home: number | null;
      away: number | null;
    } | null;
    extratime?: {
      home: number | null;
      away: number | null;
    } | null;
    penalty?: {
      home: number | null;
      away: number | null;
    } | null;
  } | null;
  events?: Array<{
    time: {
      elapsed: number | null;
      extra: number | null;
    };
    team: {
      id: number;
      name: string;
      logo: string | null;
    };
    player: {
      id: number | null;
      name: string | null;
    };
    assist: {
      id: number | null;
      name: string | null;
    };
    type: string;
    detail: string | null;
    comments: string | null;
  }>;
};

export type ApiFootballFixtureEventItem = NonNullable<ApiFootballFixtureItem["events"]>[number];

export type ApiFootballFixtureStatisticsItem = {
  team: {
    id: number;
    name: string;
    logo: string | null;
  };
  statistics: Array<{
    type: string;
    value: string | number | null;
  }>;
};

export type ApiFootballFixtureLineupItem = {
  team: {
    id: number;
    name: string;
    logo: string | null;
  };
  coach: {
    id: number | null;
    name: string | null;
    photo: string | null;
  };
  formation: string | null;
  startXI: Array<{
    player: {
      id: number | null;
      name: string | null;
      number: number | null;
      pos: string | null;
      grid: string | null;
    };
  }>;
  substitutes: Array<{
    player: {
      id: number | null;
      name: string | null;
      number: number | null;
      pos: string | null;
      grid: string | null;
    };
  }>;
};

export type ApiFootballFixturePlayersItem = {
  team: {
    id: number;
    name: string;
    logo: string | null;
    update?: string | null;
  };
  players: Array<{
    player: {
      id: number | null;
      name: string | null;
      number: number | null;
      pos: string | null;
      grid: string | null;
    };
    statistics: Array<{
      games?: {
        minutes?: number | null;
        number?: number | null;
        position?: string | null;
        rating?: string | null;
        captain?: boolean | null;
        substitute?: boolean | null;
      } | null;
      shots?: {
        total?: number | null;
        on?: number | null;
      } | null;
      goals?: {
        total?: number | null;
        assists?: number | null;
      } | null;
      passes?: {
        total?: number | null;
        accuracy?: number | string | null;
      } | null;
      cards?: {
        yellow?: number | null;
        red?: number | null;
      } | null;
    }>;
  }>;
};

async function sleep(delayMs: number) {
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}

export async function fetchApiFootball<T>(
  endpoint: string,
  searchParams: SearchParams,
  retries = 2
): Promise<T> {
  if (!hasApiFootballEnv) {
    throw new Error("API-Football credentials are not configured.");
  }

  const url = new URL(endpoint, readEnv("API_FOOTBALL_BASE_URL"));

  Object.entries(searchParams).forEach(([key, value]) => {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  });

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const response = await fetch(url, {
      headers: {
        "x-apisports-key": readEnv("API_FOOTBALL_KEY"),
      },
      cache: "no-store",
    });

    if (response.ok) {
      const payload = (await response.json()) as ApiFootballEnvelope<T>;

      if (payload.errors) {
        const message = Array.isArray(payload.errors)
          ? payload.errors.join(", ")
          : Object.values(payload.errors).join(", ");

        throw new Error(message || "API-Football returned an unknown error.");
      }

      return payload.response;
    }

    if (attempt === retries) {
      throw new Error(`API-Football request failed with ${response.status}`);
    }

    await sleep(400 * (attempt + 1));
  }

  throw new Error("API-Football request failed unexpectedly.");
}

export async function fetchLeagueTeams(leagueId: number, season: number) {
  return fetchApiFootball<ApiFootballTeamItem[]>("/teams", {
    league: leagueId,
    season,
  });
}

export async function fetchCurrentLeagueSeason(leagueId: number) {
  const leagues = await fetchApiFootball<ApiFootballLeagueItem[]>("/leagues", {
    id: leagueId,
    current: "true",
  });

  const currentSeason =
    leagues
      .flatMap((item) => item.seasons ?? [])
      .find((season) => season.current)?.year ?? null;

  if (currentSeason) {
    return currentSeason;
  }

  const newestSeason =
    leagues
      .flatMap((item) => item.seasons ?? [])
      .map((season) => season.year)
      .sort((left, right) => right - left)[0] ?? null;

  return newestSeason;
}

export async function fetchLeagueFixtures(leagueId: number, season: number, timezone = "Asia/Jakarta") {
  return fetchApiFootball<ApiFootballFixtureItem[]>("/fixtures", {
    league: leagueId,
    season,
    timezone,
  });
}

export async function fetchFixtureEvents(fixtureId: number) {
  return fetchApiFootball<ApiFootballFixtureEventItem[]>("/fixtures/events", {
    fixture: fixtureId,
  });
}

export async function fetchFixtureStatistics(fixtureId: number) {
  return fetchApiFootball<ApiFootballFixtureStatisticsItem[]>("/fixtures/statistics", {
    fixture: fixtureId,
  });
}

export async function fetchFixtureLineups(fixtureId: number) {
  return fetchApiFootball<ApiFootballFixtureLineupItem[]>("/fixtures/lineups", {
    fixture: fixtureId,
  });
}

export async function fetchFixturePlayers(fixtureId: number) {
  return fetchApiFootball<ApiFootballFixturePlayersItem[]>("/fixtures/players", {
    fixture: fixtureId,
  });
}
