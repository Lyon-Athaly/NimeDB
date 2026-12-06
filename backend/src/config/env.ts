import "dotenv/config";

type NodeEnvironment = "development" | "test" | "production";

function required(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Environment variable ${name} wajib diisi.`);
  }

  return value;
}

function positiveInteger(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();

  if (!raw) {
    return fallback;
  }

  const value = Number(raw);

  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`Environment variable ${name} harus berupa bilangan bulat positif.`);
  }

  return value;
}

function nodeEnvironment(): NodeEnvironment {
  const value = process.env["NODE_ENV"]?.trim() ?? "development";

  if (value !== "development" && value !== "test" && value !== "production") {
    throw new Error("NODE_ENV harus development, test, atau production.");
  }

  return value;
}

const databaseUrl = required("DATABASE_URL");

try {
  const parsed = new URL(databaseUrl);

  if (parsed.protocol !== "mysql:") {
    throw new Error("protocol bukan mysql");
  }
} catch {
  throw new Error("DATABASE_URL harus berupa URL MySQL yang valid.");
}

export const env = Object.freeze({
  nodeEnv: nodeEnvironment(),
  port: positiveInteger("PORT", 3000),
  databaseUrl,
  corsOrigins: (process.env["CORS_ORIGIN"] ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  kitsuApiUrl: (process.env["KITSU_API_URL"] ?? "https://kitsu.io/api/edge").replace(
    /\/$/,
    "",
  ),
  kitsuTimeoutMs: positiveInteger("KITSU_TIMEOUT_MS", 10_000),
  syncSecret: process.env["SYNC_SECRET"]?.trim(),
});
