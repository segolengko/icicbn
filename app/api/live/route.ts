import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getDashboardSnapshot, getLiveMatchMeta, getMatchById } from "@/lib/repositories/fan-hub";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const dashboard = await getDashboardSnapshot();
  const matchId = request.nextUrl.searchParams.get("matchId");
  const match = matchId ? await getMatchById(matchId) : dashboard.liveMatch;
  const meta = await getLiveMatchMeta(match?.id ?? dashboard.liveMatch.id);

  return NextResponse.json(
    {
      ticker: dashboard.ticker,
      match,
      meta,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=15, s-maxage=60, stale-while-revalidate=120",
      },
    }
  );
}
