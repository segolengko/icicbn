"use client";

import { useEffect, useState } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { LiveApiResponse, LiveMatchMeta, MatchSnapshot } from "@/lib/types";

type UseLiveMatchOptions = {
  matchId?: string;
  initialMatch?: MatchSnapshot | null;
  initialMeta?: LiveMatchMeta | null;
};

export function useLiveMatch({ matchId, initialMatch = null, initialMeta = null }: UseLiveMatchOptions) {
  const [match, setMatch] = useState<MatchSnapshot | null>(initialMatch);
  const [meta, setMeta] = useState<LiveMatchMeta | null>(initialMeta);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    let isMounted = true;

    const refreshMatch = async () => {
      const query = matchId ? `?matchId=${matchId}` : "";
      const response = await fetch(`/api/live${query}`, {
        cache: "no-store",
      });

      if (!response.ok || !isMounted) {
        return;
      }

      const payload = (await response.json()) as LiveApiResponse;

      if (payload.match) {
        setMatch(payload.match);
      }

      if (payload.meta) {
        setMeta(payload.meta);
      }
    };

    void refreshMatch();

    const interval = window.setInterval(() => {
      void refreshMatch();
    }, 30000);

    const channel =
      supabase?.channel(`live-match-${matchId ?? "home"}`).on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "matches",
          filter: matchId ? `id=eq.${matchId}` : undefined,
        },
        () => {
          void refreshMatch();
        }
      ) ?? null;

    if (channel) {
      void channel.subscribe();
    }

    return () => {
      isMounted = false;
      window.clearInterval(interval);
      if (channel && supabase) {
        void supabase.removeChannel(channel);
      }
    };
  }, [matchId]);

  return {
    match,
    meta,
  };
}
