import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { syncCompetitionSnapshots } from "@/lib/competitions/sync";
import { authorizeCronRequest } from "@/lib/services/cron-auth";

export async function GET(request: NextRequest) {
  const unauthorized = authorizeCronRequest(request);

  if (unauthorized) {
    return unauthorized;
  }

  const result = await syncCompetitionSnapshots();
  return NextResponse.json(result);
}
