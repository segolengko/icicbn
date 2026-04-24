import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function authorizeCronRequest(request: NextRequest) {
  const authHeader = request.headers.get("authorization");

  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json(
      {
        error: "Unauthorized",
      },
      {
        status: 401,
      }
    );
  }

  return null;
}
