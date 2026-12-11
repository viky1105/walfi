const crypto = require("crypto");

function safeEqual(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));

  if (a.length !== b.length) return false;

  return crypto.timingSafeEqual(a, b);
}

function isHeliusAuthorized(authorizationHeader) {
  const secret = process.env.HELIUS_WEBHOOK_SECRET;

  if (!secret) return true;
  if (!authorizationHeader) return false;

  return (
    safeEqual(authorizationHeader, secret) ||
    safeEqual(authorizationHeader, `Bearer ${secret}`)
  );
}

module.exports = {
  isHeliusAuthorized,
};
