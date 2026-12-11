const { Connection } = require("@solana/web3.js");

const { rpcUrls } = require("../config/env");

const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function retarget(original, urls, endpoint) {
  for (const known of urls) {
    if (original.startsWith(known)) {
      return endpoint + original.slice(known.length);
    }
  }

  return endpoint;
}

function createRetryFetch(urls, baseFetch = globalThis.fetch) {
  if (!urls.length) {
    throw new Error("At least one Solana RPC URL is required.");
  }

  let activeIndex = 0;

  return async function rpcFetch(input, init) {
    const original =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;

    let lastResponse = null;
    let lastError = null;
    const attempts = urls.length * 2;

    for (let attempt = 0; attempt < attempts; attempt += 1) {
      const index = (activeIndex + (attempt % urls.length)) % urls.length;
      const target = retarget(original, urls, urls[index]);

      try {
        const response = await baseFetch(target, init);

        if (!RETRYABLE_STATUS.has(response.status)) {
          activeIndex = index;
          return response;
        }

        lastResponse = response;
      } catch (err) {
        lastError = err;
      }

      if (attempt < attempts - 1) {
        await delay(Math.min(1600, 200 * 2 ** Math.min(attempt, 3)));
      }
    }

    if (lastResponse) return lastResponse;

    throw lastError || new Error("Solana RPC request failed.");
  };
}

let connection;

function getConnection() {
  const urls = rpcUrls();

  if (urls.length === 0) return null;

  if (!connection) {
    connection = new Connection(urls[0], {
      commitment: "confirmed",
      disableRetryOnRateLimit: true,
      fetch: createRetryFetch(urls),
    });
  }

  return connection;
}

function resetConnectionForTests() {
  connection = null;
}

async function confirmSignature(solana, signature, timeoutMs = 60_000) {
  const started = Date.now();

  while (Date.now() - started < timeoutMs) {
    const { value } = await solana.getSignatureStatuses([signature], {
      searchTransactionHistory: true,
    });
    const status = value?.[0];

    if (status?.err) {
      const error = new Error("The transaction was rejected on Solana.");
      error.statusCode = 400;
      throw error;
    }

    if (
      status &&
      (status.confirmationStatus === "confirmed" ||
        status.confirmationStatus === "finalized")
    ) {
      return status;
    }

    await delay(1500);
  }

  const pending = new Error(
    "Transaction was submitted and is still confirming.",
  );
  pending.code = "CONFIRM_TIMEOUT";
  pending.signature = signature;
  throw pending;
}

module.exports = {
  createRetryFetch,
  retarget,
  getConnection,
  resetConnectionForTests,
  confirmSignature,
};
