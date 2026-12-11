const DEFAULT_ORIGINS = ["https://walfi.xyz", "https://www.walfi.xyz"];

const REQUIRED_ENV = ["SUPABASE_URL", "SUPABASE_KEY", "JWT_SECRET"];

function splitList(value) {
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function allowedOrigins() {
  return new Set([...DEFAULT_ORIGINS, ...splitList(process.env.CORS_ORIGINS)]);
}

function isAllowedOrigin(origin) {
  if (!origin) return true;

  return allowedOrigins().has(origin);
}

function corsOrigin(origin, callback) {
  callback(null, isAllowedOrigin(origin));
}

function rpcUrls() {
  const primary = process.env.SOLANA_RPC?.trim();
  return [...new Set([primary, ...splitList(process.env.SOLANA_RPC_FALLBACKS)].filter(Boolean))];
}

function assertRequiredEnv() {
  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error(
      `Missing required environment variables: ${missing.join(", ")}`,
    );
    process.exit(1);
  }

  if (!process.env.HELIUS_WEBHOOK_SECRET) {
    console.warn(
      "HELIUS_WEBHOOK_SECRET is not set. Helius webhooks are rejected until it is configured.",
    );
  }

  if (!process.env.SOLANA_RPC) {
    console.warn(
      "SOLANA_RPC is not set. Balance checks and trade broadcast stay unavailable until it is configured.",
    );
  }
}

module.exports = {
  REQUIRED_ENV,
  allowedOrigins,
  isAllowedOrigin,
  corsOrigin,
  rpcUrls,
  assertRequiredEnv,
};
