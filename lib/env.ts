export const hasPublicSupabaseEnv = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);

export const hasSupabaseServiceEnv = Boolean(
  hasPublicSupabaseEnv && process.env.SUPABASE_SERVICE_ROLE_KEY
);

export const hasApiFootballEnv = Boolean(
  process.env.API_FOOTBALL_BASE_URL && process.env.API_FOOTBALL_KEY
);

export const hasFootballDataEnv = Boolean(process.env.FOOTBALL_DATA_API_KEY);

export function readEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}
