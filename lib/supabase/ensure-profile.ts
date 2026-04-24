import type { PostgrestError, SupabaseClient, User } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { buildFallbackUsername, normalizeUsername } from "@/lib/utils/username";

type EnsuredProfile = {
  id: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
};

type EnsureProfileResult = {
  error: PostgrestError | null;
  profile: EnsuredProfile | null;
  renamed: boolean;
};

function resolveAvailableUsername(
  requestedUsername: string,
  existingProfiles: Array<{ id: string; username: string }>,
  userId: string
) {
  const takenUsernames = new Set(
    existingProfiles
      .filter((profile) => profile.id !== userId)
      .map((profile) => profile.username)
  );

  if (!takenUsernames.has(requestedUsername)) {
    return requestedUsername;
  }

  let suffix = 2;

  while (takenUsernames.has(`${requestedUsername}-${suffix}`)) {
    suffix += 1;
  }

  return `${requestedUsername}-${suffix}`;
}

export async function ensureProfileForUser(
  supabase: SupabaseClient<Database>,
  user: User,
  preferredUsername?: string
): Promise<EnsureProfileResult> {
  const currentProfileResult = await supabase
    .from("profiles")
    .select("id, username, avatar_url, bio")
    .eq("id", user.id)
    .maybeSingle();

  if (currentProfileResult.error) {
    return {
      error: currentProfileResult.error,
      profile: null,
      renamed: false,
    };
  }

  const currentProfile = currentProfileResult.data;
  const normalizedPreferred = normalizeUsername(preferredUsername ?? "");
  const normalizedMetadata = normalizeUsername(
    typeof user.user_metadata.username === "string" ? user.user_metadata.username : ""
  );
  const requestedUsername =
    normalizedPreferred ||
    currentProfile?.username ||
    normalizedMetadata ||
    buildFallbackUsername(user.email, user.id);

  const matchingProfilesResult = await supabase
    .from("profiles")
    .select("id, username")
    .ilike("username", `${requestedUsername}%`);

  if (matchingProfilesResult.error) {
    return {
      error: matchingProfilesResult.error,
      profile: null,
      renamed: false,
    };
  }

  const finalUsername = resolveAvailableUsername(
    requestedUsername,
    matchingProfilesResult.data ?? [],
    user.id
  );
  const profilePayload = {
    id: user.id,
    username: finalUsername,
    avatar_url:
      typeof user.user_metadata.avatar_url === "string"
        ? user.user_metadata.avatar_url
        : currentProfile?.avatar_url ?? null,
    bio: currentProfile?.bio ?? null,
  };
  const upsertResult = await supabase
    .from("profiles")
    .upsert(profilePayload, {
      onConflict: "id",
    })
    .select("id, username, avatar_url, bio")
    .maybeSingle();

  return {
    error: upsertResult.error,
    profile: upsertResult.data,
    renamed: finalUsername !== requestedUsername,
  };
}
