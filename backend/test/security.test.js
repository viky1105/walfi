const assert = require("node:assert/strict");
const test = require("node:test");

const { messageMatchesChallenge } = require("../src/utils/challenge");
const { isHeliusAuthorized } = require("../src/services/heliusAuth");
const { createRetryFetch, retarget } = require("../src/services/solanaRpc");

test("login messages must contain the current nonce on its own line", () => {
  const nonce = "a".repeat(64);
  const message = `Welcome to Walfi\n\nNonce:\n${nonce}\n`;

  assert.equal(messageMatchesChallenge(message, nonce), true);
  assert.equal(messageMatchesChallenge(`Nonce: ${nonce}`, nonce), false);
  assert.equal(messageMatchesChallenge("signed something else", nonce), false);
  assert.equal(messageMatchesChallenge(message, "b".repeat(64)), false);
});

test("Helius webhooks stay open only until a secret is configured", () => {
  const previous = process.env.HELIUS_WEBHOOK_SECRET;
  delete process.env.HELIUS_WEBHOOK_SECRET;
  assert.equal(isHeliusAuthorized(undefined), true);

  process.env.HELIUS_WEBHOOK_SECRET = "hook-secret";
  assert.equal(isHeliusAuthorized(undefined), false);
  assert.equal(isHeliusAuthorized("nope"), false);
  assert.equal(isHeliusAuthorized("hook-secret"), true);
  assert.equal(isHeliusAuthorized("Bearer hook-secret"), true);

  if (previous === undefined) delete process.env.HELIUS_WEBHOOK_SECRET;
  else process.env.HELIUS_WEBHOOK_SECRET = previous;
});

test("Solana RPC fetch fails over after a 429", async () => {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(String(url));

    if (String(url).includes("primary")) {
      return new Response("slow", { status: 429 });
    }

    return new Response("ok", { status: 200 });
  };

  const rpcFetch = createRetryFetch(
    ["https://primary.example/rpc", "https://fallback.example/rpc"],
    fetchImpl,
  );

  const response = await rpcFetch("https://primary.example/rpc", {});

  assert.equal(response.status, 200);
  assert.deepEqual(calls, [
    "https://primary.example/rpc",
    "https://fallback.example/rpc",
  ]);
});

test("RPC retarget keeps the request path when switching endpoints", () => {
  assert.equal(
    retarget(
      "https://primary.example/rpc?x=1",
      ["https://primary.example/rpc", "https://fallback.example/rpc"],
      "https://fallback.example/rpc",
    ),
    "https://fallback.example/rpc?x=1",
  );
});
