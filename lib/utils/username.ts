export function normalizeUsername(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
}

export function buildFallbackUsername(email?: string | null, userId?: string) {
  const emailSeed = email?.split("@")[0] ?? "";
  const normalizedEmailSeed = normalizeUsername(emailSeed);

  if (normalizedEmailSeed) {
    return normalizedEmailSeed;
  }

  return `inter-${(userId ?? "fan").slice(0, 8).toLowerCase()}`;
}
