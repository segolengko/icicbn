import type { MatchStatus } from "@/lib/types";

type MatchStatusPillProps = {
  status: MatchStatus;
};

export function MatchStatusPill({ status }: MatchStatusPillProps) {
  const className =
    status === "LIVE"
      ? "status-pill"
      : status === "FT"
        ? "status-pill status-pill-neutral"
        : "status-pill status-pill-upcoming";

  const label = status === "LIVE" ? "Langsung" : status === "FT" ? "Selesai" : "Mendatang";

  return <span className={className}>{label}</span>;
}
