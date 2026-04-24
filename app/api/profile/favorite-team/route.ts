import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ensureProfileForUser } from "@/lib/supabase/ensure-profile";

export async function POST(request: Request) {
  const body = (await request.json()) as { favoriteTeam: string };
  const serverClient = await createSupabaseServerClient();

  if (!serverClient) {
    return NextResponse.json({
      ok: true,
      persisted: false,
      favoriteTeam: body.favoriteTeam,
    });
  }

  const userResult = await serverClient.auth.getUser();
  const user = userResult.data.user;

  if (!user) {
    return NextResponse.json(
      {
        ok: true,
        persisted: false,
        favoriteTeam: body.favoriteTeam,
        reason: "Belum ada sesi pengguna Supabase yang terautentikasi.",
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

  const deleteResult = await serverClient.from("user_favorite_teams").delete().eq("user_id", user.id);

  if (deleteResult.error) {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        error: deleteResult.error.message,
      },
      {
        status: 400,
      }
    );
  }

  if (!body.favoriteTeam) {
    return NextResponse.json({
      ok: true,
      persisted: true,
      favoriteTeam: body.favoriteTeam,
    });
  }

  const teamResult = await serverClient.from("teams").select("id").eq("name", body.favoriteTeam).maybeSingle();

  if (teamResult.error || !teamResult.data) {
    return NextResponse.json(
      {
        ok: true,
        persisted: false,
        favoriteTeam: body.favoriteTeam,
        reason: "Tim ini belum tersinkron ke Supabase.",
      },
      {
        status: 202,
      }
    );
  }

  const favoriteResult = await serverClient.from("user_favorite_teams").insert({
    user_id: user.id,
    team_id: teamResult.data.id,
  });

  if (favoriteResult.error) {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        error: favoriteResult.error.message,
      },
      {
        status: 400,
      }
    );
  }

  return NextResponse.json({
    ok: true,
    persisted: true,
    favoriteTeam: body.favoriteTeam,
  });
}
