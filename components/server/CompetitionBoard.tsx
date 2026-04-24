import type { CompetitionSnapshot } from "@/lib/types";

type CompetitionBoardProps = {
  competitions: CompetitionSnapshot[];
};

function isInterScorer(teamName: string) {
  return teamName.toLowerCase().includes("inter");
}

function getCompetitionRank(competition: CompetitionSnapshot) {
  if (competition.competitionCode === "SA") {
    return 0;
  }

  if (competition.competitionCode === "CI") {
    return 1;
  }

  if (competition.competitionType === "LEAGUE") {
    return 2;
  }

  return 3;
}

export function CompetitionBoard({ competitions }: CompetitionBoardProps) {
  if (!competitions.length) {
    return (
      <section className="panel">
        <div className="panel-body empty-state">
          <p className="kicker">Kompetisi</p>
          <h2>Belum ada snapshot kompetisi</h2>
          <p>Sinkronisasi klasemen belum mengisi cache Supabase untuk modul kompetisi.</p>
        </div>
      </section>
    );
  }

  const orderedCompetitions = [...competitions].sort((left, right) => {
    const rankDiff = getCompetitionRank(left) - getCompetitionRank(right);

    if (rankDiff !== 0) {
      return rankDiff;
    }

    return left.competitionName.localeCompare(right.competitionName, "id-ID");
  });

  return (
    <div className="competition-stack">
      {orderedCompetitions.map((competition) => (
        <section key={competition.id} className="panel competition-card">
          <div className="panel-body competition-card-body">
            <div className="competition-head">
              <div>
                <p className="kicker">
                  {competition.competitionType === "LEAGUE" ? "Klasemen Liga" : "Kompetisi Gugur"}
                </p>
                <h2>{competition.competitionName}</h2>
              </div>
              <div className="competition-chips">
                <span className="sidebar-chip">{competition.seasonLabel}</span>
                <span className="sidebar-chip">{competition.currentMatchday}</span>
              </div>
            </div>

            <div className="competition-meta">
              <span>{competition.areaName}</span>
              <span>{competition.stageLabel}</span>
              <span>{competition.sourceName}</span>
            </div>

            <p className="competition-summary">{competition.summary}</p>
            <p className="competition-note">{competition.note}</p>

            {competition.standings.length ? (
              <div className="competition-table">
                <div className="competition-table-head">
                  <span>#</span>
                  <span>Tim</span>
                  <span>M</span>
                  <span>W</span>
                  <span>D</span>
                  <span>L</span>
                  <span>SG</span>
                  <span>P</span>
                </div>
                {competition.standings.map((row) => (
                  <div
                    key={`${competition.id}-${row.position}-${row.teamName}`}
                    className={`competition-table-row${row.highlight === "club" ? " is-club" : ""}`}
                  >
                    <span>{row.position}</span>
                    <strong>{row.teamName}</strong>
                    <span>{row.played}</span>
                    <span>{row.won}</span>
                    <span>{row.draw}</span>
                    <span>{row.lost}</span>
                    <span>{row.goalDifference}</span>
                    <span>{row.points}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="competition-empty-inline">
                <strong>Tabel belum tersedia</strong>
                <p>
                  {competition.competitionType === "LEAGUE"
                    ? "Isi FOOTBALL_DATA_API_KEY agar klasemen resmi bisa tampil otomatis."
                    : "Kompetisi cup tidak memakai tabel klasemen poin seperti liga."}
                </p>
              </div>
            )}

            {competition.scorers.length ? (
              <div className="competition-scorers">
                <div className="competition-scorers-head">
                  <strong>Top Scorer</strong>
                  <span>{competition.competitionName}</span>
                </div>
                <div className="competition-scorers-list">
                  {competition.scorers.map((scorer, index) => {
                    const isClub = isInterScorer(scorer.teamName);

                    return (
                      <div
                        key={`${competition.id}-${scorer.playerName}-${index}`}
                        className={`competition-scorer-row${isClub ? " is-club" : ""}`}
                      >
                        <span>{index + 1}</span>
                        <div>
                          <div className="competition-scorer-topline">
                            <strong>{scorer.playerName}</strong>
                            {isClub ? <em className="competition-scorer-tag">Pemain Inter</em> : null}
                          </div>
                          <p>
                            {scorer.teamName}
                            {typeof scorer.assists === "number" ? ` - ${scorer.assists} assist` : ""}
                            {typeof scorer.penalties === "number" && scorer.penalties > 0
                              ? ` - ${scorer.penalties} penalti`
                              : ""}
                          </p>
                        </div>
                        <strong>{scorer.goals} gol</strong>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="competition-footer">
              <span>
                {competition.updatedAt
                  ? `Cache diperbarui ${new Date(competition.updatedAt).toLocaleString("id-ID", {
                      timeZone: "Asia/Jakarta",
                    })} WIB`
                  : "Menunggu sinkronisasi pertama"}
              </span>
              {competition.sourceUrl ? (
                <a className="text-link" href={competition.sourceUrl} target="_blank" rel="noreferrer">
                  Sumber resmi
                </a>
              ) : null}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
