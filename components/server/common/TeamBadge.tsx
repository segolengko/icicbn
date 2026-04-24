import type { TeamSummary } from "@/lib/types";

type TeamBadgeProps = {
  team: TeamSummary;
  compact?: boolean;
};

export function TeamBadge({ team, compact = false }: TeamBadgeProps) {
  return (
    <span className={`team-badge team-badge-${team.variant} ${compact ? "is-compact" : ""}`}>
      {team.initials}
    </span>
  );
}
