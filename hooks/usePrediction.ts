"use client";

import { useState } from "react";

type UsePredictionOptions = {
  favoriteTeam: string;
  matchId: string;
};

export function usePrediction({ favoriteTeam, matchId }: UsePredictionOptions) {
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [status, setStatus] = useState("Siap mengunci prediksi.");

  const submitPrediction = async () => {
    setStatus("Menyimpan prediksi...");

    try {
      const response = await fetch("/api/predictions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          homeScore,
          awayScore,
          favoriteTeam,
          matchId,
        }),
      });

      const payload = (await response.json()) as { persisted?: boolean; reason?: string; error?: string };

      if (!response.ok || payload.persisted === false) {
        setStatus(payload.reason ?? payload.error ?? "Prediksi tidak bisa disimpan.");
        throw new Error("Prediction request failed.");
      }

      setStatus("Prediksi tersimpan.");
    } catch {
      setStatus((current) => (current === "Menyimpan prediksi..." ? "Prediksi tidak bisa disimpan." : current));
    }
  };

  return {
    homeScore,
    awayScore,
    setHomeScore,
    setAwayScore,
    status,
    submitPrediction,
  };
}
