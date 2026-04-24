import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { syncFixturesCache } from "@/lib/api-football/sync";
import { authorizeCronRequest } from "@/lib/services/cron-auth";

export async function GET(request: NextRequest) {
  const unauthorized = authorizeCronRequest(request);

  if (unauthorized) {
    return unauthorized;
  }

  const result = await syncFixturesCache();
  return NextResponse.json(result);
}
