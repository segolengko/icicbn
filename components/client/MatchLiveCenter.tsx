"use client";

import { LiveUpdateBadge } from "@/components/client/LiveUpdateBadge";
import { MatchCountdown } from "@/components/client/MatchCountdown";
import { useLiveMatch } from "@/hooks/useLiveMatch";
import type { LiveMatchMeta, MatchSnapshot } from "@/lib/types";

type MatchLiveCenterProps = {
  initialMatch: MatchSnapshot;
  initialMeta?: LiveMatchMeta | null;
};

function getPanelTitle(status: MatchSnapshot["status"]) {
  if (status === "UPCOMING") {
    return "Match Center Pertandingan";
  }

  if (status === "FT") {
    return "Match Center Final";
  }

  return "Live Center Pertandingan";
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

function getHeadline(match: MatchSnapshot) {
  return `${match.homeTeam.name} vs ${match.awayTeam.name}`;
}

function getHeroNote(match: MatchSnapshot) {
  if (match.status === "UPCOMING") {
    return `Kickoff ${match.kickoffLabel}. Lineup resmi, statistik pertandingan, dan detail pemain akan muncul otomatis saat laga dimulai.`;
  }

  if (match.status === "FT") {
    return `Laga berakhir ${match.homeScore}-${match.awayScore}. Timeline, statistik, dan performa pemain tetap tersimpan rapi di cache pertandingan.`;
  }

  return `Laga sedang berjalan. Skor, insiden, dan statistik pemain akan disegarkan dari cache Supabase setiap menit.`;
}

function getTimelineEmptyCopy(match: MatchSnapshot) {
  if (match.status === "UPCOMING") {
    return "Belum ada insiden pertandingan. Timeline akan terisi otomatis saat laga berjalan.";
  }

  if (match.status === "FT") {
    return "Belum ada event detail yang tersimpan untuk laga ini.";
  }

  return "Event pertandingan sedang menunggu sinkronisasi menit berikutnya.";
}

function getStatsEmptyCopy(match: MatchSnapshot) {
  if (match.status === "UPCOMING") {
    return "Statistik laga akan muncul ketika pertandingan dimulai.";
  }

  if (match.status === "FT") {
    return "Statistik pertandingan belum masuk ke cache untuk laga ini.";
  }

  return "Statistik live sedang disegarkan dari cache Supabase.";
}

function getLineupsEmptyCopy(match: MatchSnapshot) {
  if (match.status === "UPCOMING") {
    return "Lineup resmi belum diumumkan. Susunan pemain akan masuk mendekati waktu kickoff.";
  }

  if (match.status === "FT") {
    return "Lineup pertandingan belum tersimpan di cache untuk laga ini.";
  }

  return "Lineup live sedang menunggu sinkronisasi menit berikutnya.";
}

function getPlayerStatsEmptyCopy(match: MatchSnapshot) {
  if (match.status === "UPCOMING") {
    return "Statistik pemain baru akan muncul setelah pertandingan berjalan.";
  }

  if (match.status === "FT") {
    return "Statistik pemain belum tersimpan untuk laga ini.";
  }

  return "Statistik pemain live sedang disegarkan dari cache Supabase.";
}

function isUpcomingMatch(match: MatchSnapshot) {
  return match.status === "UPCOMING";
}

function getScoreLabel(match: MatchSnapshot) {
  if (match.status === "UPCOMING") {
    return "Kickoff";
  }

  if (match.status === "FT") {
    return "Final";
  }

  return "Live";
}

function getScoreValue(match: MatchSnapshot) {
  if (isUpcomingMatch(match)) {
    return "VS";
  }

  return `${match.homeScore} - ${match.awayScore}`;
}

function getScoreSubcopy(match: MatchSnapshot) {
  if (isUpcomingMatch(match)) {
    return match.kickoffLabel;
  }

  return match.gameweek;
}

function getTeamContext(match: MatchSnapshot, teamName: string) {
  const normalizedTeamName = teamName.trim().toLowerCase();

  if (normalizedTeamName === match.homeTeam.name.trim().toLowerCase()) {
    return match.homeTeam;
  }

  if (normalizedTeamName === match.awayTeam.name.trim().toLowerCase()) {
    return match.awayTeam;
  }

  return {
    slug: teamName.toLowerCase().replace(/\s+/g, "-"),
    name: teamName,
    shortName: teamName,
    initials: teamName.slice(0, 2).toUpperCase(),
    variant: "neutral" as const,
  };
}

function sortByMatchSides<T extends { team: string }>(match: MatchSnapshot, items: T[]) {
  const order = [match.homeTeam.name.trim().toLowerCase(), match.awayTeam.name.trim().toLowerCase()];

  return [...items].sort((left, right) => {
    const leftIndex = order.indexOf(left.team.trim().toLowerCase());
    const rightIndex = order.indexOf(right.team.trim().toLowerCase());

    return (leftIndex === -1 ? 99 : leftIndex) - (rightIndex === -1 ? 99 : rightIndex);
  });
}

function buildPlayerGroups(match: MatchSnapshot) {
  const sorted = sortByMatchSides(match, match.playerStats);
  const groups = new Map<string, typeof match.playerStats>();

  sorted.forEach((player) => {
    const bucket = groups.get(player.team) ?? [];
    bucket.push(player);
    groups.set(player.team, bucket);
  });

  return Array.from(groups.entries()).map(([team, players]) => ({
    team,
    players,
  }));
}

export function MatchLiveCenter({
  initialMatch,
  initialMeta = null,
}: MatchLiveCenterProps) {
  const { match, meta } = useLiveMatch({
    matchId: initialMatch.id,
    initialMatch,
    initialMeta,
  });

  if (!match) {
    return null;
  }

  const lineups = sortByMatchSides(match, match.lineups);
  const playerGroups = buildPlayerGroups(match);
  const heroFacts = [
    {
      label: "Status",
      value: match.gameweek,
    },
    {
      label: "Kickoff",
      value: match.kickoffLabel,
    },
    {
      label: "Venue",
      value: match.venue,
    },
    {
      label: "Data",
      value: meta ? `${meta.sourceLabel} • Musim ${meta.seasonLabel}` : "Cache pertandingan",
    },
  ];

  return (
    <section className="match-live-center">
      <article className="panel match-live-hero">
        <div className="panel-body match-live-hero-body">
          <div className="match-live-hero-copy">
            <div className="match-live-hero-badges">
              <span className={getStatusClassName(match.status)}>{getStatusLabel(match.status)}</span>
              {match.status !== "FT" ? (
                <MatchCountdown kickoffAt={match.kickoffAt} status={match.status} />
              ) : null}
              {match.status === "LIVE" && match.elapsed ? (
                <span className="countdown-badge">{match.elapsed}'</span>
              ) : null}
              <LiveUpdateBadge timestamp={match.updatedAt} />
            </div>
            <p className="kicker">{getPanelTitle(match.status)}</p>
            <h1 className="match-live-hero-title">{getHeadline(match)}</h1>
            <p className="match-live-hero-note">{getHeroNote(match)}</p>
            <div className="meta-row match-live-meta-row">
              <span>{match.league}</span>
              <span>{match.venue}</span>
              {meta ? <span>Musim {meta.seasonLabel}</span> : null}
              {meta ? <span>{meta.sourceLabel}</span> : null}
            </div>
          </div>

          <div className="match-live-scorecard">
            <div className="match-live-scoreboard">
              <div className="match-live-team-block">
                <span className={`team-badge team-badge-${match.homeTeam.variant}`}>
                  {match.homeTeam.initials}
                </span>
                <div className="match-live-team-copy">
                  <strong>{match.homeTeam.name}</strong>
                  <span>{match.homeTeam.shortName}</span>
                </div>
              </div>

              <div className={`match-live-score-block${isUpcomingMatch(match) ? " is-upcoming" : ""}`}>
                <span>{getScoreLabel(match)}</span>
                <strong>{getScoreValue(match)}</strong>
                <small>{getScoreSubcopy(match)}</small>
              </div>

              <div className="match-live-team-block">
                <span className={`team-badge team-badge-${match.awayTeam.variant}`}>
                  {match.awayTeam.initials}
                </span>
                <div className="match-live-team-copy">
                  <strong>{match.awayTeam.name}</strong>
                  <span>{match.awayTeam.shortName}</span>
                </div>
              </div>
            </div>

            {match.aggregate ? (
              <div className="match-live-aggregate">
                <span>Agregat</span>
                <strong>{match.aggregate}</strong>
              </div>
            ) : null}
          </div>
        </div>
      </article>

      <section className="match-live-facts">
        {heroFacts.map((fact) => (
          <article key={fact.label} className="panel match-live-fact-card">
            <div className="panel-body">
              <span>{fact.label}</span>
              <strong>{fact.value}</strong>
            </div>
          </article>
        ))}
      </section>

      <section className="match-live-grid">
        <article className="panel match-live-panel match-live-panel-primary">
          <div className="panel-header">
            <span>Timeline pertandingan</span>
          </div>
          <div className="panel-body">
            {match.timeline.length ? (
              <div className="match-timeline-list">
                {match.timeline.map((event) => (
                  <article key={event.id} className="match-timeline-item">
                    <div className="match-timeline-minute">{event.minute}</div>
                    <div className="match-timeline-copy">
                      <div className="match-timeline-topline">
                        <span className="match-event-chip" data-kind={event.kind}>
                          {event.kind === "goal"
                            ? "Gol"
                            : event.kind === "card"
                              ? "Kartu"
                              : event.kind === "substitution"
                                ? "Pergantian"
                                : event.kind === "var"
                                  ? "VAR"
                                  : "Insiden"}
                        </span>
                        <span>{event.team}</span>
                      </div>
                      <strong>{event.player}</strong>
                      <p>{event.detail}</p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="match-live-empty">{getTimelineEmptyCopy(match)}</p>
            )}
          </div>
        </article>

        <article className="panel match-live-panel">
          <div className="panel-header">
            <span>Statistik laga</span>
          </div>
          <div className="panel-body">
            {match.stats.length ? (
              <div className="match-stats-list">
                {match.stats.map((stat) => (
                  <div key={stat.id} className="match-stat-row">
                    <strong>{stat.home}</strong>
                    <span>{stat.label}</span>
                    <strong>{stat.away}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="match-live-empty">{getStatsEmptyCopy(match)}</p>
            )}
          </div>
        </article>
      </section>

      <article className="panel match-live-panel">
        <div className="panel-header">
          <span>Lineup resmi</span>
        </div>
        <div className="panel-body">
          {lineups.length ? (
            <div className="match-lineup-grid">
              {lineups.map((lineup) => {
                const team = getTeamContext(match, lineup.team);

                return (
                  <article key={lineup.id} className="match-lineup-card">
                    <div className="match-lineup-head">
                      <div className="match-lineup-team">
                        <span className={`team-badge team-badge-${team.variant}`}>{team.initials}</span>
                        <div className="match-lineup-team-copy">
                          <strong>{lineup.team}</strong>
                          <span>{lineup.formation} • {lineup.coach}</span>
                        </div>
                      </div>
                    </div>

                    <div className="match-lineup-columns">
                      <div className="match-lineup-section">
                        <p className="match-lineup-label">Starting XI</p>
                        <div className="match-lineup-list">
                          {lineup.startXI.map((player) => (
                            <div key={player.id} className="match-lineup-player">
                              <span className="match-lineup-number">{player.number}</span>
                              <div className="match-lineup-player-copy">
                                <strong>{player.name}{player.captain ? " (C)" : ""}</strong>
                                <span>
                                  {player.position}
                                  {player.grid ? ` • ${player.grid}` : ""}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="match-lineup-section">
                        <p className="match-lineup-label">Pemain cadangan</p>
                        <div className="match-lineup-list">
                          {lineup.substitutes.map((player) => (
                            <div key={player.id} className="match-lineup-player">
                              <span className="match-lineup-number">{player.number}</span>
                              <div className="match-lineup-player-copy">
                                <strong>{player.name}</strong>
                                <span>{player.position}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="match-live-empty">{getLineupsEmptyCopy(match)}</p>
          )}
        </div>
      </article>

      <article className="panel match-live-panel">
        <div className="panel-header">
          <span>Statistik pemain</span>
        </div>
        <div className="panel-body">
          {playerGroups.length ? (
            <div className="match-player-groups">
              {playerGroups.map((group) => {
                const team = getTeamContext(match, group.team);

                return (
                  <section key={group.team} className="match-player-group">
                    <div className="match-player-group-head">
                      <div className="match-lineup-team">
                        <span className={`team-badge team-badge-${team.variant}`}>{team.initials}</span>
                        <div className="match-lineup-team-copy">
                          <strong>{group.team}</strong>
                          <span>{group.players.length} pemain terpantau</span>
                        </div>
                      </div>
                    </div>

                    <div className="match-player-list">
                      {group.players.map((player) => (
                        <article key={player.id} className="match-player-card">
                          <div className="match-player-card-top">
                            <div className="match-player-identity">
                              <span className="match-lineup-number">{player.number}</span>
                              <div className="match-lineup-player-copy">
                                <strong>{player.name}</strong>
                                <span>{player.position} • {player.minutes} menit</span>
                              </div>
                            </div>
                            <div className="match-player-rating">
                              <span>Rating</span>
                              <strong>{player.rating}</strong>
                            </div>
                          </div>

                          <div className="match-player-metrics">
                            <span>Gol {player.goals}</span>
                            <span>Assist {player.assists}</span>
                            <span>Pass {player.passes}</span>
                            <span>Tembakan {player.shots}</span>
                            <span>Kartu {player.cards}</span>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <p className="match-live-empty">{getPlayerStatsEmptyCopy(match)}</p>
          )}
        </div>
      </article>
    </section>
  );
}
