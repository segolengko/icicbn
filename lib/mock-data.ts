import type {
  Article,
  DashboardSnapshot,
  FixtureSummary,
  ForumThread,
  LeaderboardEntry,
  UserProfile,
} from "@/lib/types";
import {
  officialInterArticles,
  officialInterDashboard,
  officialInterFixtures,
  officialInterProfiles,
} from "@/lib/bootstrap/inter-data";

export const demoDashboard: DashboardSnapshot = officialInterDashboard;
export const demoArticles: Article[] = officialInterArticles;
export const demoForumThreads: ForumThread[] = [];
export const demoLeaderboard: LeaderboardEntry[] = officialInterDashboard.leaderboard;
export const demoFixtures: FixtureSummary[] = officialInterFixtures;
export const demoProfiles: UserProfile[] = officialInterProfiles;
