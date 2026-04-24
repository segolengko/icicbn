"use client";

import { useEffect, useState } from "react";

type LiveUpdateBadgeProps = {
  timestamp: string | null;
};

function formatRelativeTime(timestamp: string, now: number) {
  const diffSeconds = Math.max(0, Math.floor((now - new Date(timestamp).getTime()) / 1000));

  if (diffSeconds < 10) {
    return "baru saja";
  }

  if (diffSeconds < 60) {
    return `${diffSeconds} detik lalu`;
  }

  if (diffSeconds < 3600) {
    return `${Math.floor(diffSeconds / 60)} menit lalu`;
  }

  if (diffSeconds < 86400) {
    return `${Math.floor(diffSeconds / 3600)} jam lalu`;
  }

  return `${Math.floor(diffSeconds / 86400)} hari lalu`;
}

export function LiveUpdateBadge({ timestamp }: LiveUpdateBadgeProps) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());

    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 5000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  const label = timestamp
    ? now === null
      ? "baru saja"
      : formatRelativeTime(timestamp, now)
    : "menunggu sinkronisasi";

  return (
    <span className={`live-update-badge${timestamp ? "" : " is-idle"}`} aria-live="polite">
      Update terakhir {label}
    </span>
  );
}
