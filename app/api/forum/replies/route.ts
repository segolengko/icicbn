import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ensureProfileForUser } from "@/lib/supabase/ensure-profile";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    parentCommentId: string;
    body: string;
    articleId?: string;
    matchId?: string;
  };

  if (!body.articleId && !body.matchId) {
    return NextResponse.json(
      {
        ok: true,
        persisted: false,
        reason: "Balasan sekarang wajib menyertakan articleId atau matchId.",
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
        reason: "Anda harus login untuk membalas di diskusi.",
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
    parent_id: body.parentCommentId,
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
