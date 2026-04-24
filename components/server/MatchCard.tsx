import Link from "next/link";

import { FavoriteButton } from "@/components/client/FavoriteButton";
import { MatchStatusPill } from "@/components/server/common/MatchStatusPill";
import { TeamBadge } from "@/components/server/common/TeamBadge";
import type { FixtureSummary } from "@/lib/types";

type MatchCardProps = {
  fixture: FixtureSummary;
};

export function MatchCard({ fixture }: MatchCardProps) {
  const isUpcoming = fixture.status === "UPCOMING";
  const scorelineClassName = isUpcoming ? "scoreline scoreline-upcoming" : "scoreline";
  const scorelineLabel = isUpcoming ? "VS" : `${fixture.homeScore} - ${fixture.awayScore}`;
  const scorelineMeta = isUpcoming ? `Kickoff ${fixture.dateLabel}` : fixture.dateLabel;

  return (
    <article className="panel match-card">
      <div className="panel-body">
        <div className="card-topline">
          <p className="kicker">{fixture.competition}</p>
          <MatchStatusPill status={fixture.status} />
        </div>
        <div className="match-card-teams">
          <div className="team-chip">
            <TeamBadge team={fixture.homeTeam} compact />
            <strong>{fixture.homeTeam.name}</strong>
          </div>
          <div className={scorelineClassName}>
            <span>{scorelineLabel}</span>
            <small>{scorelineMeta}</small>
          </div>
          <div className="team-chip team-chip-right">
            <strong>{fixture.awayTeam.name}</strong>
            <TeamBadge team={fixture.awayTeam} compact />
          </div>
        </div>
        <div className="meta-row">
          <span>{fixture.venue}</span>
          <FavoriteButton label={fixture.homeTeam.name} value={fixture.homeTeam.name} />
        </div>
        <Link className="text-link" href={`/matches/${fixture.routeId}`}>
          Lihat Statistik Laga
        </Link>
      </div>
    </article>
  );
}
