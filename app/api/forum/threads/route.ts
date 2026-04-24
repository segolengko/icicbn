import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ensureProfileForUser } from "@/lib/supabase/ensure-profile";
import {
  getForumThreadByArticleId,
  getForumThreadByMatchId,
  getForumThreadByTeamId,
  getForumThreads,
} from "@/lib/repositories/fan-hub";

export async function GET(request: NextRequest) {
  const teamId = request.nextUrl.searchParams.get("teamId");
  const matchId = request.nextUrl.searchParams.get("matchId");
  const articleId = request.nextUrl.searchParams.get("articleId");

  if (matchId) {
    const thread = await getForumThreadByMatchId(matchId, teamId ?? undefined);
    return NextResponse.json({ thread });
  }

  if (articleId) {
    const thread = await getForumThreadByArticleId(articleId);
    return NextResponse.json({ thread });
  }

  if (teamId) {
    const thread = await getForumThreadByTeamId(teamId);
    return NextResponse.json({ thread });
  }

  const threads = await getForumThreads();
  return NextResponse.json({ threads });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    title: string;
    body: string;
    articleId?: string;
    matchId?: string;
  };

  if (!body.articleId && !body.matchId) {
    return NextResponse.json(
      {
        ok: true,
        persisted: false,
        reason: "Komentar sekarang wajib menyertakan articleId atau matchId.",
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
        reason: "Anda harus login untuk ikut berdiskusi.",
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

  const { error } = await serverClient.from("comments").insert({
    user_id: user.id,
    article_id: body.articleId ?? null,
    match_id: body.matchId ?? null,
    body: body.body,
  });

  if (error) {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        error: error.message,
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
