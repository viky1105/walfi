const axios = require("axios");

function jupiterHeaders(extra = {}) {
  const headers = { ...extra };

  if (process.env.JUPITER_API_KEY) {
    headers["x-api-key"] = process.env.JUPITER_API_KEY;
  }

  return headers;
}

async function requestWithRetry(config, retries = 3) {
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await axios({
        timeout: 12_000,
        ...config,
        headers: jupiterHeaders(config.headers),
      });
    } catch (err) {
      lastError = err;
      const status = err.response?.status;
      const retryable = !status || status === 429 || status >= 500;

      if (!retryable || attempt === retries) break;

      const retryAfter = Number(err.response?.headers?.["retry-after"]);
      const wait = Number.isFinite(retryAfter)
        ? retryAfter * 1000
        : 250 * 2 ** attempt;

      await new Promise((resolve) => setTimeout(resolve, Math.min(wait, 4_000)));
    }
  }

  const status = lastError?.response?.status;
  const detail = lastError?.response?.data || lastError?.message;
  console.error("Upstream request failed:", status || "network", detail);
  throw lastError;
}

module.exports = {
  requestWithRetry,
};
