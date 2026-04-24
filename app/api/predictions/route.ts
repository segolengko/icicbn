import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ensureProfileForUser } from "@/lib/supabase/ensure-profile";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    homeScore: number;
    awayScore: number;
    matchId?: string;
  };

  if (!body.matchId) {
    return NextResponse.json(
      {
        ok: true,
        persisted: false,
        reason: "matchId wajib ada untuk prediksi relasional.",
      },
      {
        status: 202,
      }
    );
  }

  const serverClient = await createSupabaseServerClient();

  if (!serverClient) {
    return NextResponse.json({
      ok: true,
      persisted: false,
    });
  }

  const userResult = await serverClient.auth.getUser();
  const user = userResult.data.user;

  if (!user) {
    return NextResponse.json(
      {
        ok: true,
        persisted: false,
        reason: "Anda harus login untuk menyimpan prediksi.",
      },
      {
        status: 202,
      }
    );
  }

  const profileResult = await ensureProfileForUser(serverClient, user);

  if (profileResult.error) {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        error: profileResult.error.message,
      },
      {
        status: 400,
      }
    );
  }

  const payload = {
    user_id: user.id,
    match_id: body.matchId,
    home_score: body.homeScore,
    away_score: body.awayScore,
  };

  const result = await serverClient.from("predictions").upsert(payload, {
    onConflict: "user_id,match_id",
  });

  if (result.error) {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        error: result.error.message,
      },
      {
        status: 400,
      }
    );
  }

  return NextResponse.json({
    ok: true,
    persisted: true,
  });
}
