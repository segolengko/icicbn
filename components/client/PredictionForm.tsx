"use client";

import { usePrediction } from "@/hooks/usePrediction";
import type { MatchSnapshot } from "@/lib/types";

type PredictionFormProps = {
  match: MatchSnapshot;
};

export function PredictionForm({ match }: PredictionFormProps) {
  const { homeScore, awayScore, setHomeScore, setAwayScore, status, submitPrediction } = usePrediction({
    favoriteTeam: match.homeTeam.name,
    matchId: match.id,
  });
  const totalShare = match.prediction.home + match.prediction.draw + match.prediction.away || 100;
  const homeWidth = `${(match.prediction.home / totalShare) * 100}%`;
  const drawWidth = `${(match.prediction.draw / totalShare) * 100}%`;
  const awayWidth = `${(match.prediction.away / totalShare) * 100}%`;

  return (
    <section className="panel live-widget">
      <div className="prediction-summary">
        <div className="summary-head">
          <span>Prediksi</span>
          <strong>{match.prediction.votes.toLocaleString("id-ID")} suara</strong>
        </div>
        <div className="prediction-bar" aria-hidden="true">
          <span className="prediction-home" style={{ width: homeWidth }}></span>
          <span className="prediction-draw" style={{ width: drawWidth }}></span>
          <span className="prediction-away" style={{ width: awayWidth }}></span>
        </div>
        <div className="prediction-labels">
          <span>{match.homeTeam.name} {match.prediction.home}%</span>
          <span>Imbang {match.prediction.draw}%</span>
          <span>{match.awayTeam.name} {match.prediction.away}%</span>
        </div>
        <div className="prediction-source">
          <span>Sumber</span>
          <strong>{match.prediction.sourceLabel}</strong>
          <p>{match.prediction.sourceNote}</p>
          {match.prediction.sourceUrl ? (
            <a className="text-link" href={match.prediction.sourceUrl} target="_blank" rel="noreferrer">
              Lihat sumber
            </a>
          ) : null}
        </div>
      </div>
      <form
        className="prediction-form"
        onSubmit={(event) => {
          event.preventDefault();
          void submitPrediction();
        }}
      >
        <div className="prediction-form-head">
          <span>Form Prediksi</span>
          <strong>{match.kickoffLabel}</strong>
        </div>
        <div className="prediction-inputs">
          <label className="score-input">
            <span>{match.homeTeam.shortName}</span>
            <input type="number" min="0" max="9" value={homeScore} onChange={(event) => setHomeScore(Number(event.target.value))} />
          </label>
          <label className="score-input">
            <span>{match.awayTeam.shortName}</span>
            <input type="number" min="0" max="9" value={awayScore} onChange={(event) => setAwayScore(Number(event.target.value))} />
          </label>
        </div>
        <button className="action-button" type="submit">
          Simpan Prediksi
        </button>
        <p className="prediction-message">{status}</p>
      </form>
    </section>
  );
}
