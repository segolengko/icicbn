import { NextResponse } from "next/server";

import { ensureProfileForUser } from "@/lib/supabase/ensure-profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const serverClient = await createSupabaseServerClient();

  if (!serverClient) {
    return NextResponse.json(
      {
        ok: false,
        error: "Konfigurasi Supabase publik belum lengkap.",
      },
      {
        status: 503,
      }
    );
  }

  let body: { username?: string } = {};

  try {
    body = (await request.json()) as { username?: string };
  } catch {
    body = {};
  }

  const userResult = await serverClient.auth.getUser();
  const user = userResult.data.user;

  if (!user) {
    return NextResponse.json(
      {
        ok: false,
        error: "Sesi login tidak ditemukan.",
      },
      {
        status: 401,
      }
    );
  }

  const profileResult = await ensureProfileForUser(serverClient, user, body.username);

  if (profileResult.error || !profileResult.profile) {
    return NextResponse.json(
      {
        ok: false,
        error: profileResult.error?.message ?? "Profil gagal disinkronkan.",
      },
      {
        status: 400,
      }
    );
  }

  return NextResponse.json({
    ok: true,
    persisted: true,
    username: profileResult.profile.username,
    renamed: profileResult.renamed,
  });
}
