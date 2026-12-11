const assert = require("node:assert/strict");
const test = require("node:test");

const { messageMatchesChallenge } = require("../src/utils/challenge");
const { heliusAuthFailure, isHeliusAuthorized } = require("../src/services/heliusAuth");
const { isAllowedOrigin } = require("../src/config/env");
const {
  assertCanTrackAnotherWallet,
  assertSlippageBps,
  capSlippageBps,
  MAX_SLIPPAGE_BPS,
  MAX_TRACKED_WALLETS,
} = require("../src/config/limits");
const { createRetryFetch, retarget } = require("../src/services/solanaRpc");

test("login messages must contain the current nonce on its own line", () => {
  const nonce = "a".repeat(64);
  const message = `Welcome to Walfi\n\nNonce:\n${nonce}\n`;

  assert.equal(messageMatchesChallenge(message, nonce), true);
  assert.equal(messageMatchesChallenge(`Nonce: ${nonce}`, nonce), false);
  assert.equal(messageMatchesChallenge("signed something else", nonce), false);
  assert.equal(messageMatchesChallenge(message, "b".repeat(64)), false);
});

test("Helius webhooks fail closed until a secret is configured", () => {
  const previous = process.env.HELIUS_WEBHOOK_SECRET;
  delete process.env.HELIUS_WEBHOOK_SECRET;
  assert.equal(heliusAuthFailure(undefined), 503);
  assert.equal(isHeliusAuthorized("anything"), false);

  process.env.HELIUS_WEBHOOK_SECRET = "hook-secret";
  assert.equal(heliusAuthFailure(undefined), 401);
  assert.equal(heliusAuthFailure("nope"), 401);
  assert.equal(heliusAuthFailure("hook-secret"), null);
  assert.equal(heliusAuthFailure("Bearer hook-secret"), null);
  assert.equal(isHeliusAuthorized("hook-secret"), true);

  if (previous === undefined) delete process.env.HELIUS_WEBHOOK_SECRET;
  else process.env.HELIUS_WEBHOOK_SECRET = previous;
});

test("CORS allows only exact configured origins", () => {
  const previous = process.env.CORS_ORIGINS;
  process.env.CORS_ORIGINS = "https://preview.example.com, http://localhost:5173";

  assert.equal(isAllowedOrigin("https://walfi.xyz"), true);
  assert.equal(isAllowedOrigin("https://www.walfi.xyz"), true);
  assert.equal(isAllowedOrigin("https://preview.example.com"), true);
  assert.equal(isAllowedOrigin("http://localhost:5173"), true);
  assert.equal(isAllowedOrigin("https://walfi.vercel.app"), false);
  assert.equal(isAllowedOrigin("https://walfi-git-main.vercel.app"), false);
  assert.equal(isAllowedOrigin("https://evil-walfi.vercel.app"), false);
  assert.equal(isAllowedOrigin("https://walfi.xyz.attacker.example"), false);
  assert.equal(isAllowedOrigin(undefined), true);

  if (previous === undefined) delete process.env.CORS_ORIGINS;
  else process.env.CORS_ORIGINS = previous;
});

test("slippage cannot exceed 15 percent", () => {
  assert.equal(assertSlippageBps(50), 50);
  assert.equal(assertSlippageBps(MAX_SLIPPAGE_BPS), MAX_SLIPPAGE_BPS);
  assert.throws(() => assertSlippageBps(1501), /1500/);
  assert.throws(() => assertSlippageBps(5000), /1500/);
  assert.equal(capSlippageBps(5000), MAX_SLIPPAGE_BPS);
  assert.equal(capSlippageBps(undefined), 50);
});

test("a user can track at most 25 wallets", () => {
  assert.doesNotThrow(() => assertCanTrackAnotherWallet(MAX_TRACKED_WALLETS - 1));
  assert.throws(() => assertCanTrackAnotherWallet(MAX_TRACKED_WALLETS), /25/);
  assert.throws(() => assertCanTrackAnotherWallet(40), /25/);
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
