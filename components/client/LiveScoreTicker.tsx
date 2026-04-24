"use client";

import { MatchCountdown } from "@/components/client/MatchCountdown";
import { useLiveMatch } from "@/hooks/useLiveMatch";
import type { LiveMatchMeta, MatchSnapshot } from "@/lib/types";

type LiveScoreTickerProps = {
  initialMatch: MatchSnapshot;
  initialMeta?: LiveMatchMeta | null;
  className?: string;
};

function getPanelTitle(status: MatchSnapshot["status"]) {
  if (status === "UPCOMING") {
    return "Jadwal Pertandingan";
  }

  if (status === "FT") {
    return "Hasil Pertandingan";
  }

  return "Skor Matchday";
}

function getStatusLabel(status: MatchSnapshot["status"]) {
  if (status === "UPCOMING") {
    return "Mendatang";
  }

  if (status === "FT") {
    return "Selesai";
  }

  return "Langsung";
}

function getStatusClassName(status: MatchSnapshot["status"]) {
  if (status === "UPCOMING") {
    return "status-pill status-pill-upcoming";
  }

  if (status === "FT") {
    return "status-pill status-pill-neutral";
  }

  return "status-pill";
}

export function LiveScoreTicker({
  initialMatch,
  initialMeta = null,
  className = "",
}: LiveScoreTickerProps) {
  const { match, meta } = useLiveMatch({
    matchId: initialMatch.id,
    initialMatch,
    initialMeta,
  });

  if (!match) {
    return null;
  }

  const isUpcoming = match.status === "UPCOMING";
  const headline = isUpcoming
    ? `${match.homeTeam.name} vs ${match.awayTeam.name}`
    : `${match.homeTeam.name} ${match.homeScore} - ${match.awayScore} ${match.awayTeam.name}`;

  return (
    <section className={className ? `panel ${className}` : "panel"}>
      <div className="panel-body live-strip">
        <div className="live-strip-copy">
          <div className="live-strip-badges">
            <span className={getStatusClassName(match.status)}>{getStatusLabel(match.status)}</span>
            {match.status !== "FT" ? (
              <MatchCountdown kickoffAt={match.kickoffAt} status={match.status} />
            ) : null}
          </div>
          <p className="kicker">{getPanelTitle(match.status)}</p>
          <h3>{headline}</h3>
          {isUpcoming ? <p className="live-strip-note">Kickoff {match.kickoffLabel}</p> : null}
        </div>
        <div className="meta-row">
          <span>{match.league}</span>
          <span>{match.venue}</span>
          {meta ? <span>Musim {meta.seasonLabel}</span> : null}
          {meta ? <span>{meta.sourceLabel}</span> : null}
        </div>
      </div>
    </section>
  );
}
