const { badRequest } = require("../utils/httpError");

const MAX_SLIPPAGE_BPS = 1500;
const MAX_TRACKED_WALLETS = 25;
const DEFAULT_SLIPPAGE_BPS = 50;

function assertSlippageBps(value) {
  const slippageBps = Number(value);

  if (
    !Number.isInteger(slippageBps) ||
    slippageBps < 0 ||
    slippageBps > MAX_SLIPPAGE_BPS
  ) {
    throw badRequest(
      `slippage_bps must be between 0 and ${MAX_SLIPPAGE_BPS}`,
    );
  }

  return slippageBps;
}

function capSlippageBps(value) {
  const slippageBps = Number(value);

  if (!Number.isFinite(slippageBps) || slippageBps < 0) {
    return DEFAULT_SLIPPAGE_BPS;
  }

  return Math.min(MAX_SLIPPAGE_BPS, Math.floor(slippageBps));
}

function assertCanTrackAnotherWallet(currentCount) {
  if (currentCount >= MAX_TRACKED_WALLETS) {
    throw badRequest(
      `You can track up to ${MAX_TRACKED_WALLETS} wallets. Remove one before adding another.`,
    );
  }
}

module.exports = {
  MAX_SLIPPAGE_BPS,
  MAX_TRACKED_WALLETS,
  DEFAULT_SLIPPAGE_BPS,
  assertSlippageBps,
  capSlippageBps,
  assertCanTrackAnotherWallet,
};
