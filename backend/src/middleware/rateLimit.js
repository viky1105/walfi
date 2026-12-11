const { rateLimit } = require("express-rate-limit");

const message = {
  message: "Too many requests. Try again in a minute.",
  error: "Too many requests. Try again in a minute.",
};

const authLimiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message,
});

const linkLimiter = rateLimit({
  windowMs: 60_000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message,
});

const apiLimiter = rateLimit({
  windowMs: 60_000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message,
  skip: (req) => req.originalUrl.startsWith("/api/webhooks"),
});

module.exports = {
  authLimiter,
  linkLimiter,
  apiLimiter,
};
