export type MatchStatus = "LIVE" | "UPCOMING" | "FT";

export type TeamSummary = {
  slug: string;
  name: string;
  shortName: string;
  initials: string;
  variant: "inter" | "italy" | "rival" | "neutral";
};

export type MatchTickerItem = {
  id: string;
  label: string;
};

export type GoalEvent = {
  id: string;
  minute: string;
  team: string;
  scorer: string;
  detail: string;
  assist?: string | null;
};

export type MatchTimelineEvent = {
  id: string;
  minute: string;
  team: string;
  player: string;
  detail: string;
  kind: "goal" | "card" | "substitution" | "var" | "incident";
  assist?: string | null;
};

export type MatchStatistic = {
  id: string;
  label: string;
  home: string;
  away: string;
};

export type MatchLineupPlayer = {
  id: string;
  name: string;
  number: string;
  position: string;
  grid?: string | null;
  captain?: boolean;
};

export type MatchLineup = {
  id: string;
  team: string;
  coach: string;
  formation: string;
  startXI: MatchLineupPlayer[];
  substitutes: MatchLineupPlayer[];
};

export type MatchPlayerStat = {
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

export type MatchPrediction = {
  home: number;
  draw: number;
  away: number;
  votes: number;
  sourceLabel: string;
  sourceNote: string;
  sourceUrl: string | null;
};

export type LiveDataSource = "seed" | "cache";

export type LiveMatchMeta = {
  season: number;
  seasonLabel: string;
  source: LiveDataSource;
  sourceLabel: string;
};

export type MatchSnapshot = {
  id: string;
  routeId: string;
  league: string;
  gameweek: string;
  status: MatchStatus;
  elapsed: number | null;
  updatedAt: string | null;
  startedAt: string;
  kickoffAt: string;
  kickoffLabel: string;
  homeTeam: TeamSummary;
  awayTeam: TeamSummary;
  homeScore: number;
  awayScore: number;
  aggregate: string;
  possessionHome: number;
  venue: string;
  prediction: MatchPrediction;
  goals: GoalEvent[];
  timeline: MatchTimelineEvent[];
  stats: MatchStatistic[];
  lineups: MatchLineup[];
  playerStats: MatchPlayerStat[];
};

export type FixtureSummary = {
  id: string;
  routeId: string;
  dateKey: string;
  dateLabel: string;
  competition: string;
  venue: string;
  status: MatchStatus;
  kickoffAt: string;
  homeTeam: TeamSummary;
  awayTeam: TeamSummary;
  homeScore: number;
  awayScore: number;
};

export type ArticleSourceRegion = "official" | "italy" | "indonesia";

export type ArticleEditorialStatus = "draft" | "published" | "archived";

export type Article = {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  body: string[];
  readTime: string;
  publishedAt: string;
  relatedSlugs: string[];
  coverUrl: string | null;
  imageAlt: string;
  sourceName: string;
  sourceUrl: string | null;
  sourceLabel: string;
  sourceRegion: ArticleSourceRegion;
  editorialStatus: ArticleEditorialStatus;
  featured: boolean;
  managedBy: string;
};

export type NewsSource = {
  slug: string;
  name: string;
  baseUrl: string;
  sourceLabel: string;
  region: ArticleSourceRegion;
  language: string;
  description: string;
  trustNote: string;
  enabled: boolean;
  priority: number;
};

export type NewsIngestCandidate = {
  id: string;
  sourceSlug: string;
  sourceName: string;
  sourceRegion: ArticleSourceRegion;
  category: string;
  title: string;
  excerpt: string;
  sourceUrl: string;
  discoveredAt: string;
  reviewStatus: "ready" | "needs-review";
};

export type NewsAdminAccess = {
  allowed: boolean;
  mode: "preview" | "allowlist" | "denied";
  note: string;
};

export type NewsAdminSnapshot = {
  access: NewsAdminAccess;
  sources: NewsSource[];
  articles: Article[];
  ingestQueue: NewsIngestCandidate[];
};

export type CommentNode = {
  id: string;
  author: string;
  handle: string;
  body: string;
  postedAt: string;
  replies: CommentNode[];
};

export type ForumThread = {
  id: string;
  teamId: string;
  matchId?: string;
  articleId?: string;
  title: string;
  excerpt: string;
  author: string;
  handle: string;
  postedAt: string;
  viewers: number;
  repliesCount: number;
  likes: number;
  accent: "blue" | "red";
  comments: CommentNode[];
};

export type LeaderboardEntry = {
  id: string;
  name: string;
  handle: string;
  points: number;
  streak: string;
};

export type CompetitionStandingRow = {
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

export type CompetitionScorerRow = {
  playerName: string;
  teamName: string;
  goals: number;
  assists: number | null;
  penalties: number | null;
};

export type CompetitionSnapshot = {
  id: string;
  clubSlug: string;
  competitionCode: string;
  competitionName: string;
  competitionType: "LEAGUE" | "CUP";
  areaName: string;
  seasonLabel: string;
  currentMatchday: string;
  stageLabel: string;
  summary: string;
  note: string;
  sourceName: string;
  sourceUrl: string | null;
  updatedAt: string | null;
  standings: CompetitionStandingRow[];
  scorers: CompetitionScorerRow[];
};

export type TeamStat = {
  label: string;
  value: string;
};

export type UpcomingMatch = {
  id: string;
  opponent: string;
  dateLabel: string;
  competition: string;
};

export type SquadPlayer = {
  id: string;
  name: string;
  number: number;
  position: string;
  form: string;
};

export type TeamPageData = {
  team: TeamSummary;
  headline: string;
  record: string;
  stats: TeamStat[];
  upcomingMatches: UpcomingMatch[];
  squad: SquadPlayer[];
};

export type UserProfile = {
  id: string;
  name: string;
  username: string;
  handle: string;
  email: string;
  favoriteTeam: string;
  points: number;
  loggedIn: boolean;
};

export type DashboardSnapshot = {
  ticker: MatchTickerItem[];
  myTeams: TeamSummary[];
  trends: string[];
  liveMatch: MatchSnapshot;
  fixtures: FixtureSummary[];
  articles: Article[];
  threads: ForumThread[];
  leaderboard: LeaderboardEntry[];
  profile: UserProfile;
};

export type LiveApiResponse = {
  ticker: MatchTickerItem[];
  match: MatchSnapshot | null;
  meta: LiveMatchMeta;
};
