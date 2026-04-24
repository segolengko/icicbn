"use client";

import { useEffect, useMemo, useState } from "react";

type MatchCountdownProps = {
  kickoffAt: string;
  status: "LIVE" | "UPCOMING" | "FT";
};

function formatCountdown(distanceMs: number) {
  const totalMinutes = Math.max(0, Math.floor(distanceMs / 60000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days} hari ${hours} j ${minutes} mnt`;
  }

  return `${hours} j ${minutes} mnt`;
}

export function MatchCountdown({ kickoffAt, status }: MatchCountdownProps) {
  const kickoff = useMemo(() => new Date(kickoffAt).getTime(), [kickoffAt]);
  const [label, setLabel] = useState("");

  useEffect(() => {
    const render = () => {
      const now = Date.now();

      if (status === "FT") {
        setLabel("Selesai");
        return;
      }

      if (status === "LIVE") {
        const elapsed = Math.max(0, Math.floor((now - kickoff) / 60000));
        setLabel(`${elapsed}' langsung`);
        return;
      }

      setLabel(formatCountdown(kickoff - now));
    };

    render();
    const timer = window.setInterval(render, 1000);
    return () => window.clearInterval(timer);
  }, [kickoff, status]);

  return <span className="countdown-badge">{label}</span>;
}
