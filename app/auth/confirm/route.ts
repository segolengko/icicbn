import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { ensureProfileForUser } from "@/lib/supabase/ensure-profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { appendQueryParam, resolvePostAuthPath, sanitizeNextPath } from "@/lib/utils/redirect";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type") as EmailOtpType | null;
  const nextPath = sanitizeNextPath(requestUrl.searchParams.get("next"));
  const supabase = await createSupabaseServerClient();

  if (!supabase || !tokenHash || !type) {
    return NextResponse.redirect(new URL("/login?auth=invalid-link", request.url));
  }

  const verifyResult = await supabase.auth.verifyOtp({
    type,
    token_hash: tokenHash,
  });

  if (verifyResult.error) {
    return NextResponse.redirect(new URL("/login?auth=invalid-link", request.url));
  }

  if (type === "recovery") {
    return NextResponse.redirect(new URL("/reset-password", request.url));
  }

  const userResult = await supabase.auth.getUser();
  const user = userResult.data.user;

  if (!user) {
    return NextResponse.redirect(new URL("/login?auth=missing-session", request.url));
  }

  const profileResult = await ensureProfileForUser(supabase, user);

  if (!profileResult.profile) {
    return NextResponse.redirect(new URL("/login?auth=profile-sync-failed", request.url));
  }

  const redirectPath =
    nextPath && !nextPath.startsWith("/profile/")
      ? nextPath
      : resolvePostAuthPath(profileResult.profile.username);

  return NextResponse.redirect(
    new URL(appendQueryParam(redirectPath, "confirmed", "1"), request.url)
  );
}
