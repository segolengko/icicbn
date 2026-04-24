import type { LeaderboardEntry } from "@/lib/types";

type LeaderboardProps = {
  entries: LeaderboardEntry[];
};

export function Leaderboard({ entries }: LeaderboardProps) {
  if (!entries.length) {
    return (
      <section className="panel">
        <div className="panel-body empty-state">
          <p className="kicker">Ranking Prediksi</p>
          <h2>Belum ada papan peringkat</h2>
          <p>Poin akan muncul di sini setelah ada user yang mengunci prediksi dan laga selesai dihitung.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-body">
        <p className="kicker">Ranking Prediksi</p>
        <div className="list-stack">
          {entries.map((entry, index) => (
            <div key={entry.id} className="list-row">
              <div>
                <strong>
                  #{index + 1} {entry.name}
                </strong>
                <p>{entry.handle}</p>
              </div>
              <span>
                {entry.points} poin - {entry.streak}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
