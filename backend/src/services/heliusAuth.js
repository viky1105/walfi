const crypto = require("crypto");

function safeEqual(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));

  if (a.length !== b.length) return false;

  return crypto.timingSafeEqual(a, b);
}

function isHeliusAuthorized(authorizationHeader) {
  return heliusAuthFailure(authorizationHeader) === null;
}

function heliusAuthFailure(authorizationHeader) {
  const secret = process.env.HELIUS_WEBHOOK_SECRET;

  if (!secret) return 503;
  if (!authorizationHeader) return 401;

  const authorized =
    safeEqual(authorizationHeader, secret) ||
    safeEqual(authorizationHeader, `Bearer ${secret}`);

  return authorized ? null : 401;
}

module.exports = {
  isHeliusAuthorized,
  heliusAuthFailure,
};
