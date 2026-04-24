import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const envPath = resolve(".env.local");

if (!existsSync(envPath)) {
  console.error("File .env.local tidak ditemukan.");
  process.exit(1);
}

const raw = readFileSync(envPath, "utf8");
const entries = new Map();

for (const line of raw.split(/\r?\n/)) {
  const trimmed = line.trim();

  if (!trimmed || trimmed.startsWith("#")) {
    continue;
  }

  const separatorIndex = trimmed.indexOf("=");

  if (separatorIndex === -1) {
    continue;
  }

  const key = trimmed.slice(0, separatorIndex).trim();
  const value = trimmed.slice(separatorIndex + 1).trim();
  entries.set(key, value);
}

const requiredVars = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "API_FOOTBALL_BASE_URL",
  "API_FOOTBALL_KEY",
  "CRON_SECRET",
];

const summary = requiredVars.map((name) => {
  const value = entries.get(name);
  const present = Boolean(value);

  return {
    name,
    present,
    masked: present ? `${value.slice(0, 6)}...` : "(kosong)",
  };
});

const hasPublicSupabaseEnv =
  Boolean(entries.get("NEXT_PUBLIC_SUPABASE_URL")) &&
  Boolean(entries.get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"));

const hasSupabaseServiceEnv =
  hasPublicSupabaseEnv && Boolean(entries.get("SUPABASE_SERVICE_ROLE_KEY"));

const hasApiFootballEnv =
  Boolean(entries.get("API_FOOTBALL_BASE_URL")) &&
  Boolean(entries.get("API_FOOTBALL_KEY"));

console.log("Status .env.local");

for (const item of summary) {
  console.log(`- ${item.name}: ${item.present ? "OK" : "MISSING"} ${item.masked}`);
}

console.log("");
console.log(`- hasPublicSupabaseEnv: ${hasPublicSupabaseEnv ? "true" : "false"}`);
console.log(`- hasSupabaseServiceEnv: ${hasSupabaseServiceEnv ? "true" : "false"}`);
console.log(`- hasApiFootballEnv: ${hasApiFootballEnv ? "true" : "false"}`);

const missing = summary.filter((item) => !item.present);

if (missing.length) {
  console.log("");
  console.log("Variabel yang masih perlu diisi:");

  for (const item of missing) {
    console.log(`- ${item.name}`);
  }

  process.exitCode = 1;
}
